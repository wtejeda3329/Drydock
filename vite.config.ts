/// <reference types="vitest/config" />
import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readFileSync, readdirSync} from 'node:fs';
import {storybookTest} from '@storybook/addon-vitest/vitest-plugin';
import {playwright} from '@vitest/browser-playwright';

const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

/**
 * The usage guide pages' header (src/site/guides/header.tsx): the site's header on pages that have no app, built with the
 * site as a second entry, so it shares the app's chunks (React, the components) and their cache. prerender-site.mjs puts
 * it, and the chunks it imports, on each guide page.
 */
const GUIDE_HEADER = path.join(dirname, 'src/site/guides/header.tsx')

// The Drydock commit a Builder export was generated from (stamped into the bundle's manifest.json).
let drydockCommit = 'unknown'
try {
    drydockCommit = execSync('git rev-parse --short HEAD', {cwd: dirname, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim()
} catch {
    /* not a git checkout */
}

const drydockVersion = (JSON.parse(readFileSync(path.join(dirname, 'package.json'), 'utf8')) as {version: string}).version

/**
 * Cloudflare Web Analytics: the cookieless beacon, only when its site token is set (VITE_CF_BEACON_TOKEN in .env or the
 * environment), and only for a visitor with neither Do Not Track nor Global Privacy Control on (Tej's pick "Skip It
 * Under DNT/GPC", 2026-12-11), the same test as PostHog's in src/site/analytics.ts: a small inline script adds it. Also
 * like PostHog, only on the live site's own addresses: a local build counted its visits too (the security review).
 */
const cloudflareBeacon = () => {
    let token: string | undefined
    return {
        name: 'drydock-cloudflare-beacon',
        configResolved(config: {mode: string; root: string}) {
            token = process.env.VITE_CF_BEACON_TOKEN || loadEnv(config.mode, config.root, 'VITE_').VITE_CF_BEACON_TOKEN
        },
        transformIndexHtml(html: string, ctx: {filename: string}) {
            // the site's index.html only — Storybook's iframe goes through this Vite config too, and its page views are PostHog's
            if (!token || path.resolve(ctx.filename) !== path.join(dirname, 'index.html')) return html
            const add = [
                `var n=navigator,d=n.doNotTrack||n.msDoNotTrack||window.doNotTrack;`,
                `if(/^(www\\.)?drydock\\.design$/.test(location.hostname)&&!(d==='1'||d==='yes'||n.globalPrivacyControl===true)){`,
                `var s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';`,
                `s.setAttribute('data-cf-beacon',${JSON.stringify(JSON.stringify({token}))});document.head.appendChild(s)}`,
            ].join('')
            return html.replace('</head>', `    <script>(function(){${add}})()</script>\n  </head>`)
        },
    }
}

/**
 * `virtual:usage-guides`: each component page's usage guides, for its links to them (src/site/components/
 * UsageGuideLinks.tsx). Which page shows which component is GUIDE_HUB's (scripts/guide-pages.mjs), in its order; a
 * guide's title is its heading, as /docs and the guide's own page show it.
 */
const usageGuides = () => {
    const id = 'virtual:usage-guides'
    return {
        name: 'drydock-usage-guides',
        resolveId: (source: string) => (source === id ? `\0${id}` : undefined),
        async load(resolved: string) {
            if (resolved !== `\0${id}`) return undefined
            const script = pathToFileURL(path.join(dirname, 'scripts/guide-pages.mjs')).href
            const {GUIDE_HUB, guideSlug} = (await import(script)) as {GUIDE_HUB: Record<string, string>; guideSlug: (name: string) => string}
            const components = path.join(dirname, 'src/Components')
            const mdx = new Map(readdirSync(components, {recursive: true, encoding: 'utf8'}).filter((f) => f.endsWith('.mdx')).map((f) => [path.basename(f, '.mdx'), path.join(components, f)]))
            const pages: Record<string, {slug: string; title: string}[]> = {}
            for (const [name, page] of Object.entries(GUIDE_HUB)) {
                const file = mdx.get(name)
                if (!file) throw new Error(`virtual:usage-guides: GUIDE_HUB names ${name}, which has no usage guide`)
                const title = readFileSync(file, 'utf8').match(/^# (.+)$/m)?.[1]?.trim() ?? name
                ;(pages[page] ??= []).push({slug: guideSlug(name), title})
            }
            return `export default ${JSON.stringify(pages)}`
        },
    }
}

/**
 * `virtual:hub-tabs`: each hub's first tab, where the header's Anchors and Components link (src/site/siteNav.ts), read
 * from the lists in src/site/pages/hubs.ts without their code: the usage guide pages' header would otherwise load every
 * tab's icon and copy, 18 KB of its 160. The build stops if a list no longer starts the way this reads it.
 */
const hubTabs = () => {
    const id = 'virtual:hub-tabs'
    const file = path.join(dirname, 'src/site/pages/hubs.ts')
    return {
        name: 'drydock-hub-tabs',
        resolveId: (source: string) => (source === id ? `\0${id}` : undefined),
        load(resolved: string) {
            if (resolved !== `\0${id}`) return undefined
            const source = readFileSync(file, 'utf8')
            const first = (list: string) => {
                const value = source.match(new RegExp(`export const ${list}\\b[^=]*=\\s*\\[\\s*\\{\\s*value:\\s*["']([a-z0-9-]+)["']`))?.[1]
                if (!value) throw new Error(`virtual:hub-tabs: couldn't read ${list}'s first tab in src/site/pages/hubs.ts; update vite.config.ts`)
                return value
            }
            ;(this as unknown as {addWatchFile?: (f: string) => void}).addWatchFile?.(file)
            return `export const FIRST_ANCHOR = ${JSON.stringify(first('ANCHOR_PAGES'))}\nexport const FIRST_COMPONENT = ${JSON.stringify(first('COMPONENT_PAGES'))}\n`
        },
    }
}

/**
 * Each page's own code, asked for while the site's first script downloads (the audit, 2026-12-19). The home page, the
 * hubs, each hub page's sections and hero, the Builder and the Iso Nav are chunks of their own (src/site/pages/
 * lazyPages.ts), which the app would only ask for once that script had run: one round trip after another on a phone.
 * A small inline script in index.html (and so in every prerendered page) reads the address and adds a
 * `<link rel="modulepreload">` for that page's chunks, and for the Iso Nav's on a screen wide enough to show it. The
 * routes come from the app's own loaders (src/site/content/index.ts, src/site/graphics/index.tsx), and the build
 * stops if one of them no longer names a chunk.
 */
const routePreload = () => ({
    name: 'drydock-route-preload',
    apply: 'build' as const,
    transformIndexHtml: {
        order: 'post' as const,
        handler(html: string, ctx: {filename: string; bundle?: Record<string, {type: string; fileName: string; isEntry?: boolean; facadeModuleId?: string | null; imports?: string[]; moduleIds?: string[]}>}) {
            const bundle = ctx.bundle
            if (!bundle || path.resolve(ctx.filename) !== path.join(dirname, 'index.html')) return html
            const chunks = Object.values(bundle).filter((c) => c.type === 'chunk')
            // The app's entry: the build's other one is the usage guide pages' header (GUIDE_HEADER).
            const entries = chunks.filter((c) => c.isEntry && c.facadeModuleId !== GUIDE_HEADER)
            const entry = entries[0]
            if (!entry || entries.length > 1) throw new Error(`routePreload: expected the app's one entry chunk, found ${entries.length}; update vite.config.ts`)
            // A lazy module is its chunk's facade, or (when Rollup merges it with code other chunks share, as HubPage's)
            // one module of a shared chunk.
            const byModule = new Map(chunks.flatMap((c) => (c.moduleIds ?? []).map((m) => [m, c] as const)))
            for (const c of chunks) if (c.facadeModuleId) byModule.set(c.facadeModuleId, c)
            const chunkOf = (file: string) => {
                for (const ext of ['', '.tsx', '.ts']) { const c = byModule.get(file + ext); if (c) return c }
                throw new Error(`routePreload: no chunk for ${path.relative(dirname, file)}; update vite.config.ts. `)
            }
            // What the entry already brings (its own static imports have Vite's modulepreload links).
            const loaded = new Set<string>()
            const walk = (file: string, into: Set<string>) => {
                if (into.has(file) || loaded.has(file)) return
                into.add(file)
                for (const dep of bundle[file]?.imports ?? []) walk(dep, into)
            }
            walk(entry.fileName, loaded)
            const needs = (modules: string[], after: string[] = []) => {
                const files = new Set<string>()
                for (const m of modules) walk(chunkOf(m).fileName, files)
                return [...files].filter((f) => !after.includes(f))
            }
            const site = path.join(dirname, 'src/site')
            const loaders = (file: string) => Object.fromEntries([...readFileSync(path.join(site, file), 'utf8').matchAll(/'([a-z]+\/[a-z-]+)':\s*\(\)\s*=>\s*import\('([^']+)'\)/g)]
                .map(([, key, spec]) => [key!, path.resolve(path.dirname(path.join(site, file)), spec!)]))
            const content = loaders('content/index.ts')
            const graphics = loaders('graphics/index.tsx')
            if (Object.keys(content).length < 10) throw new Error('routePreload: found too few page loaders in src/site/content/index.ts; update vite.config.ts')
            // What a page's text needs: its chunk and its sections. Its hero is preloaded too on a screen from `lg` up;
            // on a phone it comes once the page is up, so the words aren't kept waiting for a drawing on a slow
            // connection (a low fetch priority made no difference in Chrome).
            const routes: Record<string, string[]> = {
                '/': needs([path.join(site, 'pages/HomePage')]),
                '/playground': needs([path.join(site, 'builder/BuilderPage')]),
            }
            const heroes: Record<string, string[]> = {}
            for (const key of Object.keys(content)) {
                routes[`/${key}`] = needs([path.join(site, 'pages/HubPage'), content[key]!])
                if (graphics[key]) heroes[`/${key}`] = needs([graphics[key]!], routes[`/${key}`])
            }
            // The home page's layered D shows from `lg` up only (src/site/pages/lazyPages.ts), like the heroes.
            heroes['/'] = needs([path.join(dirname, 'src/Components/DDWebsiteComponents/DrydockLayeredD')], routes['/'])
            const wide = needs([path.join(dirname, 'src/Components/DDWebsiteComponents/IsoNavItems')])
            // The header's brand, theme and density switchers, shown from `md` up (a phone has them in its nav drawer).
            const controls = needs([path.join(site, 'components/SiteControls')])
            // The Builder's default display face in bold (its title's), for /playground from `md` up, where the face's
            // arrival moved the page (src/site/pages/lazyPages.ts: displayFace).
            const display = readFileSync(path.join(site, 'builder/store.ts'), 'utf8').match(/DEFAULT_STATE[\s\S]*?display: '([^']+)'/)?.[1]
            const css = Object.values(bundle).find((a) => a.type === 'asset' && a.fileName.startsWith('assets/index-') && a.fileName.endsWith('.css')) as {source?: string | Uint8Array} | undefined
            const faceCss = typeof css?.source === 'string' ? css.source : css?.source ? new TextDecoder().decode(css.source) : ''
            const faces = display ? ['700'].map((weight) => [...faceCss.matchAll(/@font-face\{([^}]*)\}/g)].map((m) => m[1]!).find((f) => f.includes(`font-family:${display};`) || f.includes(`font-family:"${display}";`) ? f.includes(`font-weight:${weight};`) || f.includes(`font-weight:${weight}}`) : false)?.match(/url\(\/?([^)"]+)\)/)?.[1]) : []
            if (faces.length !== 1 || faces.some((f) => !f)) throw new Error(`routePreload: couldn't find the Builder's default display face (${display}) in the built CSS; update vite.config.ts`)
            const files = [...new Set([...Object.values(routes).flat(), ...Object.values(heroes).flat(), ...wide, ...controls])]
            const ix = (list: string[]) => list.map((f) => files.indexOf(f))
            const table = (t: Record<string, string[]>) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, ix(v)]))
            const data = JSON.stringify({f: files, r: table(routes), h: table(heroes), w: ix(wide), c: ix(controls), b: faces})
            const code = `(function(){var d=${data},p=location.pathname.replace(/\\/+$/,'')||'/',m=function(q){return window.matchMedia&&matchMedia(q).matches},w=m('(min-width: 64rem)');function a(l){for(var i=0;l&&i<l.length;i++){var e=document.createElement('link');e.rel='modulepreload';e.crossOrigin='';e.href='/'+d.f[l[i]];document.head.appendChild(e)}}a(d.r[p]);if(m('(min-width: 48rem)')){a(d.c);if(p==='/playground')for(var j=0;j<d.b.length;j++){var o=document.createElement('link');o.rel='preload';o.as='font';o.crossOrigin='';o.href='/'+d.b[j];document.head.appendChild(o)}}if(w){a(d.h[p]);if(p!=='/playground')a(d.w)}})()`
            // Right after the viewport tag: before it a phone still measures 980 px wide (and took the header's
            // switchers for a desktop's), and a script after the stylesheet would wait for it to arrive.
            const viewport = html.match(/<meta name="viewport"[^>]*>/)
            if (!viewport) throw new Error('routePreload: index.html has no viewport <meta>; update vite.config.ts')
            return html.replace(viewport[0], () => `${viewport[0]}\n    <script>${code}</script>`)
        },
    },
})

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
    plugins: [react(), tailwindcss(), cloudflareBeacon(), routePreload(), usageGuides(), hubTabs()],
    build: {rollupOptions: {input: {index: path.join(dirname, 'index.html'), 'guide-header': GUIDE_HEADER}}},
    define: {__DRYDOCK_COMMIT__: JSON.stringify(drydockCommit), __DRYDOCK_VERSION__: JSON.stringify(drydockVersion)},
    test: {
        projects: [{
            extends: true,
            plugins: [
                // The plugin will run tests for the FoundationStories defined in your Storybook config
                // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
                storybookTest({
                    configDir: path.join(dirname, '.storybook')
                })],
            test: {
                name: 'storybook',
                browser: {
                    enabled: true,
                    headless: true,
                    provider: playwright({}),
                    instances: [{
                        browser: 'chromium'
                    }]
                },
                setupFiles: ['.storybook/vitest.setup.ts']
            }
        }]
    }
});