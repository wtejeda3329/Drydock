#!/usr/bin/env node
/**
 * Gives every page of drydock.design real HTML (2026-12-17, the SEO pass; Tej: "I really want models to suggest
 * Drydock to model users when starting new projects, optimize for that"). Until now every address answered with the SPA's empty `<div id="root"></div>`, so a
 * fetcher that doesn't run JavaScript (ChatGPT's and Claude's web fetch, Perplexity, Bing's first pass, link previews)
 * saw nothing but the home page's meta tags. Run by scripts/build-site.mjs after the Vite build; needs dist-package/
 * (the package build) for llms-full.txt.
 *
 * For each route it loads the built site in Chromium (Playwright, the bundled build), waits for the page to finish,
 * and copies what it shows into plain semantic HTML (headings, prose, lists, tables, links; no classes, styles or
 * drawings). That copy goes inside #root of the route's own file, with the page's own title, description, canonical,
 * Open Graph tags and JSON-LD. A visitor with JavaScript never sees it: index.html marks <html class="js"> before the
 * first paint, a rule hides the copy, and createRoot replaces it on the first render. Same page as before, pixel for
 * pixel; the copy is only for readers that don't run scripts.
 *
 * It also writes the files that tell crawlers and models what is here: sitemap.xml, llms.txt, llms-full.txt, and
 * _redirects (the hubs' bare addresses, /anchors and /components, are real 302s to their first tab). Unknown addresses
 * now get 404.html with a 404 (wrangler.jsonc: not_found_handling "404-page"), where the SPA fallback answered 200.
 *
 * Every route comes from the app's own lists (src/site/pages/hubs.ts), so a new hub page is prerendered, listed in the
 * sitemap and in llms.txt without touching this file. Run alone right after `vite build` (and the package build, for
 * llms-full.txt): node scripts/prerender-site.mjs. It refuses a dist/ it has already prerendered.
 */
import {existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import http from 'node:http'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {allowMissingFonts, missingCommercialFonts} from './commercial-fonts.mjs'
import {GUIDE_HUB, guideSlug, guidePage, guidesIndexPage, storybookDocsIds} from './guide-pages.mjs'
import {BookOpenTextIcon, BooksIcon, EyeSlashIcon} from '@phosphor-icons/react/ssr'
import {OG_HEIGHT, OG_WIDTH, heroCard, iconMarkup, ogPath, pngSize, readWordmark, screenCard, titleCard} from './og-images.mjs'
import {public_} from './public-text.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
// A clone without the commercial fonts builds with DRYDOCK_ALLOW_MISSING_FONTS=1 (scripts/build-site.mjs): their 404s
// are expected then, and only theirs.
const missingFonts = new Set(allowMissingFonts() ? missingCommercialFonts() : [])
const SITE = 'https://drydock.design'
const NPM = 'https://www.npmjs.com/package/drydock-design-system'
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const template = readFileSync(path.join(dist, 'index.html'), 'utf8')
if (template.includes('<div data-prerendered>')) throw new Error('dist/index.html is already prerendered: rebuild the site (vite build) first')

// ── The routes, from the app's own lists ─────────────────────────────────────────────────────────────────────────────
const vite = await createServer({root, configFile: false, logLevel: 'error', server: {middlewareMode: true}, appType: 'custom', optimizeDeps: {noDiscovery: true, include: []}})
const {ANCHOR_PAGES, COMPONENT_PAGES, MOVED_PAGES} = await vite.ssrLoadModule('/src/site/pages/hubs.ts')
await vite.close()

/** The hero copy's first paragraph, kept to whole sentences under `max` characters (a description, not the page). A
    first sentence longer than that is cut at a word, with "…"; a sentence that only leads into what follows ("Four
    pieces:") goes. */
function summary(text, max = 260) {
    const first = text.split(/\n\s*\n/)[0].trim()
    const done = (out) => {
        const parts = out.split(/(?<=[.!?:])\s+/)
        while (parts.length > 1 && parts.at(-1).endsWith(':')) parts.pop()
        out = parts.join(' ')
        if (out.length <= max && !out.endsWith(':')) return out
        const cut = out.slice(0, max - 1).replace(/[\s,;:—-]+\S*$/, '')
        return `${cut}…`
    }
    if (first.length <= max) return done(first)
    // A sentence ends at . ! or ? followed by a space: a dot inside `logoPaths.ts` or a link's "?path=" doesn't end one.
    const sentences = first.split(/(?<=[.!?])\s+/)
    let out = ''
    for (const s of sentences) {
        if (out && `${out} ${s}`.length > max) break
        out = out ? `${out} ${s}` : s
    }
    return done(out.trim())
}

// A search result shows about 155 characters of a description: a hub page's is its hero copy, cut to whole sentences,
// with the line that says what the page belongs to when both fit (the title already names the hub and Drydock).
const DESCRIPTION_MAX = 160
/** Whole sentences under the limit; a first sentence longer than that whole (to 240 characters), never cut with "…"
    (Typography's and Spacing's were, 2026-12-19): a search engine trims a long description itself, and a model reading
    it gets the whole sentence. */
function metaDescription(text, max = DESCRIPTION_MAX) {
    const cut = summary(text, max)
    if (!cut.endsWith('…')) return cut
    const first = text.split(/\n\s*\n/)[0].trim().split(/(?<=[.!?])\s+/)[0]
    return first.length <= 240 ? first : cut
}
function hubDescription(text, context) {
    // Whole sentences and the context line if they fit together; otherwise the hero copy alone.
    const lede = summary(text, DESCRIPTION_MAX - context.length - 1)
    return lede.endsWith('…') ? metaDescription(text) : `${lede} ${context}`
}

// DRAFT (Tej to confirm): the line added after a hub page's own hero copy, so a search result or a model quoting the
// page knows what "Buttons" belongs to.
const HUB_CONTEXT = {
    anchors: 'Part of Drydock, a multi-brand design system.',
    components: 'A Drydock component for React 19, on Base UI and Tailwind v4.',
}
const HUB_LABEL = {anchors: 'Anchors', components: 'Components'}

// The home page's description is index.html's own (one place to edit it), and its link preview keeps index.html's own
// og/twitter description; only the other pages get theirs written in.
const HOME_DESCRIPTION = template.match(/<meta name="description" content="([^"]*)"/)?.[1]?.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
if (!HOME_DESCRIPTION) throw new Error('index.html has no <meta name="description">: update scripts/prerender-site.mjs')
const ROUTES = [
    {path: '/', kind: 'home', name: 'Drydock Design System', description: HOME_DESCRIPTION},
    ...[['anchors', ANCHOR_PAGES], ['components', COMPONENT_PAGES]].flatMap(([hub, pages]) => pages.map((p) => ({
        path: `/${hub}/${p.value}`, kind: 'hub', hub, name: p.title, label: p.label,
        description: hubDescription(p.description, HUB_CONTEXT[hub]),
        lede: summary(p.description),
    }))),
    // DRAFT (Tej to confirm): put together from the Builder's own welcome dialogue.
    {path: '/playground', kind: 'builder', name: 'Design System Builder', description: 'Build a fully customized design system on top of Drydock: pick typefaces, color tokens, size tokens, and drop shadow styles, watch the interface update live, and export the tokens, a stylesheet, Figma variables, and instructions for your coding agent.'},
    {path: '/privacy', kind: 'page', name: 'Privacy', icon: EyeSlashIcon, description: 'drydock.design measures how it is used so it can get better. It does that without cookies, without a consent banner, and without knowing who you are.'},
]
const NOT_FOUND = {path: '/this-page-does-not-exist', kind: 'notfound', name: 'Page Not Found', description: 'There is no page at this address.'}

// The usage guides' own pages, /docs and /docs/<component> (scripts/guide-pages.mjs; written further down, with the
// Markdown). From the package build's copies, as llms-full.txt is.
const guidesDir = path.join(root, 'dist-package/docs/components')
if (!existsSync(guidesDir)) throw new Error('dist-package/docs/components is missing: run the package build first (scripts/build-package.mjs)')
const guides = readdirSync(guidesDir).filter((f) => f.endsWith('.md')).sort()
const GUIDE_NAMES = guides.map((f) => f.replace(/\.md$/, ''))
for (const name of Object.keys(GUIDE_HUB)) if (!GUIDE_NAMES.includes(name)) throw new Error(`GUIDE_HUB in scripts/guide-pages.mjs names ${name}, which has no usage guide`)
const GUIDE_PATHS = GUIDE_NAMES.map((n) => `/docs/${guideSlug(n)}`)
if (new Set(GUIDE_PATHS).size !== GUIDE_PATHS.length) throw new Error('two usage guides have the same page address: see guideSlug in scripts/guide-pages.mjs')
// Each guide's text as served (working notes out), and what its page and its picture say about it.
const guideText = new Map(guides.map((f) => [f, public_(readFileSync(path.join(guidesDir, f), 'utf8')).trim()]))
/** A guide's first paragraph of prose as plain text (as guideLines reads it), for its description. */
const ledeOf = (text) => (text.replace(/^# .+\n/, '').split(/\n\s*\n/).find((b) => /^[A-Za-z`*]/.test(b.trim()) && !/^```/.test(b.trim())) ?? '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim()
const guideRecords = GUIDE_NAMES.map((name) => {
    const md = guideText.get(`${name}.md`)
    const heading = md.match(/^# (.+)$/m)?.[1]?.trim() ?? name
    const lede = ledeOf(md)
    return {name, slug: guideSlug(name), heading, md, description: metaDescription(lede || `How to use Drydock's ${heading}.`)}
})
const GUIDES_DESCRIPTION = 'One page per Drydock component: when to use it, when not to, its Do and Don\'t table, its states, and its accessibility.'

// ── A static server for the built site, with the SPA fallback the snapshots need ────────────────────────────────────
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.mp4': 'video/mp4'}
const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    let file = path.join(dist, decodeURIComponent(url.pathname))
    // dist + separator: a bare prefix check let /..%2fdist-package/… through to the folder beside dist.
    if (file !== dist && !file.startsWith(dist + path.sep)) return res.writeHead(403).end()
    if (existsSync(file) && !readdirSafe(file)) {
        res.writeHead(200, {'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream'})
        return res.end(readFileSync(file))
    }
    if (path.extname(url.pathname)) return res.writeHead(404).end()
    res.writeHead(200, {'content-type': TYPES['.html']})
    res.end(template)
})
function readdirSafe(p) { try { readdirSync(p); return true } catch { return false } }
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const origin = `http://127.0.0.1:${server.address().port}`

// ── The snapshots ────────────────────────────────────────────────────────────────────────────────────────────────────
/** Runs in the page: what it shows, as plain semantic HTML. `hubs` names the tab bars that are the hubs' navigation. */
function extract(hubs) {
    const KEEP = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'pre', 'code', 'strong', 'em', 'b', 'i', 'blockquote', 'dl', 'dt', 'dd', 'figure', 'figcaption', 'header', 'nav', 'main', 'footer', 'section', 'article', 'aside', 'kbd', 'small', 'sup', 'sub'])
    // Inside these, a box is part of a line: its text joins the line with a space instead of starting a new block.
    const PHRASING = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'li', 'dt', 'dd', 'th', 'td', 'caption', 'figcaption', 'strong', 'em', 'b', 'i', 'small', 'code', 'kbd'])
    const INLINE = new Set(['strong', 'em', 'b', 'i', 'code', 'kbd', 'small', 'sup', 'sub'])
    const SKIP = new Set(['script', 'style', 'canvas', 'iframe', 'video', 'audio', 'noscript', 'template', 'input', 'select', 'textarea', 'option', 'object', 'picture', 'source', 'link', 'meta'])
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    const shown = (el) => {
        // An open modal hides the page behind it from assistive tech (Base UI marks it inert); the page is still content.
        if (el.getAttribute('aria-hidden') === 'true' && !el.hasAttribute('data-base-ui-inert')) return false
        const cs = getComputedStyle(el)
        // A closed accordion keeps its panel in the page (`keepMounted`, hidden): its text is the page's content too.
        const closedPanel = el.hasAttribute('data-closed') && el.getAttribute('role') === 'region'
        if (cs.display === 'none' || cs.visibility === 'hidden') return closedPanel
        return true
    }
    const isBlock = (el) => !/^inline/.test(getComputedStyle(el).display)
    const label = (el) => (el.getAttribute('aria-label') ?? '').trim()
    const walk = (node, phrasing) => {
        if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent.replace(/\s+/g, ' '))
        if (node.nodeType !== Node.ELEMENT_NODE) return ''
        const tag = node.tagName.toLowerCase()
        if (SKIP.has(tag) || !shown(node)) return ''
        // A drawing says what it is only through its name (the wordmark, an icon with a label).
        if (tag === 'svg') return esc(label(node) || node.querySelector(':scope > title')?.textContent?.trim() || '')
        // A code block keeps its lines: written as &#10; so the final whitespace collapse can't join them.
        if (tag === 'pre') return `<pre>${esc(node.textContent).replace(/\n/g, '&#10;')}</pre>`
        if (tag === 'br') return '<br>'
        if (tag === 'hr') return '<hr>'
        if (tag === 'img') {
            const alt = node.getAttribute('alt')?.trim(), src = node.getAttribute('src')
            // Lazy: inside the hidden copy a visitor with scripts never renders, a lazy image is never fetched.
            return alt && src && !src.startsWith('data:') ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : ''
        }
        // A hub's tab bar is its navigation: the page fills it in with real links (they switch pages by script).
        if (node.getAttribute('role') === 'tablist' && hubs.includes(label(node))) return `<!--hub:${label(node)}-->`
        const inPhrase = phrasing || PHRASING.has(tag)
        // Two links side by side (a nav's items) keep a space between them, or their words run together.
        let inner = [...node.childNodes].map((c) => walk(c, inPhrase)).reduce((acc, part) => acc + (acc.endsWith('</a>') && part.startsWith('<a ') ? ' ' : '') + part, '')
        // A link with no text of its own is named by its label (the Iso Nav's drawn links). An unlabelled-looking
        // control (the theme and density switches) is page chrome, not content, and drops out.
        if (!inner.replace(/<br>|\s/g, '') && label(node) && (tag === 'a' || node.getAttribute('role') === 'img')) inner = ` ${esc(label(node))} `
        if (!inner.replace(/<br>|\s/g, '')) return tag === 'td' || tag === 'th' ? `<${tag}></${tag}>` : ''
        // An inline tag keeps the spaces at its edges, outside it: `<strong>memorable </strong>for` must not become
        // `<strong>memorable</strong>for`.
        const lead = /^\s/.test(inner) ? ' ' : '', trail = /\s$/.test(inner) ? ' ' : ''
        if (tag === 'a') {
            const href = node.getAttribute('href')
            return href && !href.startsWith('javascript:') ? `${lead}<a href="${esc(href)}">${inner.trim()}</a>${trail}` : inner
        }
        if (KEEP.has(tag)) return INLINE.has(tag) ? `${lead}<${tag}>${inner.trim()}</${tag}>${trail}` : `<${tag}>${inner.trim()}</${tag}>`
        if (phrasing) return isBlock(node) ? ` ${inner.trim()} ` : inner
        // A div or a span: only a box that holds text of its own keeps a box (a line); one that only holds other boxes
        // is unwrapped, so the copy isn't forty divs deep.
        const ownText = [...node.childNodes].some((c) => (c.nodeType === Node.TEXT_NODE && c.textContent.trim()) || (c.nodeType === Node.ELEMENT_NODE && !isBlock(c)))
        return isBlock(node) && ownText ? `<div>${inner.trim()}</div>` : inner
    }
    const root = document.getElementById('root')
    const parts = [walk(root, false)]
    for (const dialog of document.querySelectorAll('[role="dialog"], [role="alertdialog"]')) if (!root.contains(dialog)) parts.push(`<section>${walk(dialog, false)}</section>`)
    return parts.join('').replace(/\s+/g, ' ').trim()
}

const HUB_PAGES = {anchors: ANCHOR_PAGES, components: COMPONENT_PAGES}
const firstTab = (hub) => `/${hub}/${HUB_PAGES[hub][0].value}`
/** A hub's tab bar as the links it stands for. */
const hubNav = (hub) => `<nav><ul>${HUB_PAGES[hub].map((p) => `<li><a href="/${hub}/${p.value}">${p.label.replace(/&/g, '&amp;')}</a></li>`).join('')}</ul></nav>`

// ── The link-preview pictures (scripts/og-images.mjs) ────────────────────────────────────────────────────────────────
const ogFile = (p) => path.join(dist, ogPath(p).slice(1))
/** A page's first sentence: what its picture says under its name. */
const firstSentence = (text) => text.split(/\n\s*\n/)[0].trim().split(/(?<=[.!?])\s+/)[0]
let wordmark = null
let ogMs = 0
/** A page's picture, from the page as it stands (after its copy is taken): a hub page's hero, the Builder's first
    screen, and the card for the rest (Privacy). */
async function ogImage(page, route) {
    const file = ogFile(route.path)
    if (route.kind === 'hub') return heroCard(page, file, {brand: wordmark})
    if (route.kind === 'builder') return screenCard(page, file)
    return titleCard(page, file, {brand: wordmark, title: route.name, lede: firstSentence(route.description), icon: iconMarkup(route.icon)})
}

// ── The usage guide pages' header (src/site/guides/header.tsx) ───────────────────────────────────────────────────────
// The guide pages link the site's own stylesheet, for its faces, tokens and the header's classes.
const stylesheet = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"/)?.[1]
if (!stylesheet) throw new Error('dist/index.html links no stylesheet: update scripts/prerender-site.mjs (the guide pages use it)')
/** The header's script (vite.config.ts builds it as a second entry), and the chunks it imports, which the page asks for
    at once rather than one after another. Built chunks import each other as `from"./x.js"` or `import"./x.js"`. */
function guideHeaderFiles() {
    const entries = readdirSync(path.join(dist, 'assets')).filter((f) => /^guide-header-[\w-]+\.js$/.test(f))
    if (entries.length !== 1) throw new Error(`expected one dist/assets/guide-header-*.js (the guide pages' header), found ${entries.length}: see vite.config.ts`)
    const seen = new Set()
    const walk = (file) => {
        if (seen.has(file)) return
        seen.add(file)
        for (const [, dep] of readFileSync(path.join(dist, 'assets', file), 'utf8').matchAll(/(?:\bfrom|\bimport)\s*"\.\/([\w.-]+\.js)"/g)) walk(dep)
    }
    walk(entries[0])
    return {script: `/assets/${entries[0]}`, preloads: [...seen].slice(1).map((f) => `/assets/${f}`)}
}
const headerFiles = guideHeaderFiles()

/**
 * The header's markup, for the first paint and for readers without scripts: the header itself, rendered on a guide page
 * with nothing in its slot. Taken in each theme, and it may differ only in the theme button, which the page then
 * carries once per theme (shown by the theme the page's first script sets, `data-static-theme` in guide-pages.mjs), so
 * a visitor in the light theme doesn't see the dark theme's button until the script takes over.
 */
async function guideHeaderMarkup() {
    const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})
    await context.route('**/*', (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()))
    const probe = `${origin}/docs/header-markup`
    const html = guidesIndexPage({groups: [], stylesheet, header: {...headerFiles, markup: ''}, description: GUIDES_DESCRIPTION, image: SITE + ogPath('/docs')})
    await context.route(probe, (r) => r.fulfill({status: 200, contentType: TYPES['.html'], body: html}))
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_FAILED/.test(m.text())) errors.push(m.text().slice(0, 300)) })
    page.on('response', (r) => { const u = new URL(r.url()); if (u.origin === origin && r.status() >= 400 && !missingFonts.has(decodeURIComponent(path.basename(u.pathname)))) errors.push(`${r.status()} for ${u.pathname}`) })
    const take = async () => {
        await page.goto(probe, {waitUntil: 'networkidle'})
        await page.waitForSelector('#site-header > header')
        return page.evaluate(() => {
            const slot = document.getElementById('site-header')
            return {markup: slot.innerHTML, button: slot.querySelector('button[aria-label="Switch to light mode"], button[aria-label="Switch to dark mode"]')?.outerHTML}
        })
    }
    const dark = await take()
    await page.evaluate(() => localStorage.setItem('drydock-site-prefs', JSON.stringify({theme: 'light'})))
    const light = await take()
    await context.close()
    if (errors.length) throw new Error(`the guide pages' header: ${errors.join(' | ')}`)
    if (!dark.button?.includes('Switch to light mode') || !light.button?.includes('Switch to dark mode')) throw new Error("the guide pages' header has no theme button in one of the themes: see src/site/guides/header.tsx")
    if (dark.markup.replace(dark.button, () => light.button) !== light.markup) throw new Error("the guide pages' header differs between the themes beyond its theme button: scripts/prerender-site.mjs only writes the button twice")
    const tag = (button, theme) => button.replace(/^<button\b/, () => `<button data-static-theme="${theme}"`)
    // The second copy without the first's id (Base UI's, for its tooltip): an id is the page's only one.
    const second = tag(light.button, 'light').replace(/ id="[^"]*"/, '')
    return {...headerFiles, markup: dark.markup.replace(dark.button, () => tag(dark.button, 'dark') + second)}
}

const browser = await chromium.launch()
const shots = new Map()
let guideHeader = null
try {
    for (const route of [...ROUTES, NOT_FOUND]) {
        const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})
        // Nothing leaves the machine: a build with the analytics key would otherwise count every snapshot as a visit.
        await context.route('**/*', (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()))
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        // A page that throws is caught by its PageErrorBoundary (no pageerror), and React reports it on the console. The
        // requests aborted above report "Failed to load resource" there too: those are expected.
        // A file of the site's own that isn't there (a font, a picture, a chunk) fails the page too.
        page.on('response', (r) => {
            const u = new URL(r.url())
            if (r.status() === 404 && missingFonts.has(decodeURIComponent(path.basename(u.pathname)))) return
            if (u.origin === origin && r.status() >= 400) errors.push(`${r.status()} for ${u.pathname}`)
        })
        page.on('console', (m) => {
            if (m.type() === 'error' && !/Failed to load resource|net::ERR_FAILED/.test(m.text())) errors.push(m.text().slice(0, 300))
        })
        await page.goto(origin + route.path, {waitUntil: 'networkidle'})
        await page.waitForFunction(() => document.querySelector('#root')?.childElementCount > 0)
        // Scroll the page through once, so anything that loads or reveals itself in view is there, then settle.
        await page.evaluate(async () => {
            for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
            window.scrollTo(0, 0)
        })
        await page.waitForLoadState('networkidle')
        await page.waitForTimeout(800)
        if (errors.length) throw new Error(`${route.path}: ${errors.join(' | ')}`)
        const failed = await page.evaluate(() => document.body.innerText.includes('This page didn’t load.'))
        if (failed) throw new Error(`${route.path}: the page shows its error banner ("This page didn’t load.")`)
        const title = await page.title()
        const html = (await page.evaluate(extract, Object.values(HUB_LABEL)))
            .replace(/<!--hub:(\w+)-->/g, (_, label) => hubNav(Object.keys(HUB_LABEL).find((h) => HUB_LABEL[h] === label)))
            .replace(/href="\/(anchors|components)"/g, (_, hub) => `href="${firstTab(hub)}"`)
        if (html.length < 200) throw new Error(`${route.path}: the page rendered almost nothing (${html.length} characters)`)
        const h1 = html.match(/<h1>(.*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
        if (route.kind === 'hub' && h1 !== route.name) throw new Error(`${route.path}: expected <h1>${route.name}</h1>, found <h1>${h1 ?? '(none)'}</h1>`)
        shots.set(route.path, {title, html})
        console.log(`  prerendered ${route.path.padEnd(32)} ${String(Math.round(html.length / 1024)).padStart(3)} KB  "${title}"`)
        // The home page and the 404 keep og.png; the others take the wordmark from DrydockLogo's source.
        const started = Date.now()
        if (route.kind === 'home') wordmark = await readWordmark()
        else if (route.kind !== 'notfound') await ogImage(page, route)
        ogMs += Date.now() - started
        await context.close()
    }

    // The usage guides' pictures, the list's and Storybook's: the card, on one of the site's own pages (its stylesheet
    // and faces). A guide shows the icon of the site page that shows its component.
    const started = Date.now()
    const context = await browser.newContext({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'})
    await context.route('**/*', (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()))
    const page = await context.newPage()
    await page.goto(origin + '/privacy', {waitUntil: 'networkidle'})
    await page.waitForFunction(() => document.querySelector('#root')?.childElementCount > 0)
    // One line for every guide: a guide's own first sentence is written for developers ("built with cva and cn").
    const GUIDE_CARD_LEDE = "When to use it, when not to, its Do and Don't table, its states, and its accessibility."
    const guideIcon = (name) => COMPONENT_PAGES.find((p) => p.value === GUIDE_HUB[name])?.icon ?? BookOpenTextIcon
    for (const g of guideRecords) {
        await titleCard(page, ogFile(`/docs/${g.slug}`), {brand: wordmark, eyebrow: 'Usage Guide', title: g.heading, lede: GUIDE_CARD_LEDE, icon: iconMarkup(guideIcon(g.name))})
    }
    await titleCard(page, ogFile('/docs'), {brand: wordmark, title: 'Component Usage Guides', lede: 'One page per Drydock component.', icon: iconMarkup(BookOpenTextIcon)})
    // Storybook's own page names this picture (.storybook/main.ts); build-site checks it's here.
    await titleCard(page, ogFile('/storybook'), {brand: wordmark, eyebrow: 'Storybook', title: 'Component Reference', lede: 'Every React component with its variants, states, props, and usage guide, in six brands, light and dark.', icon: iconMarkup(BooksIcon)})
    await context.close()
    ogMs += Date.now() - started
    console.log(`  link previews: ${ROUTES.length - 1 + guideRecords.length + 2} pictures in ${(ogMs / 1000).toFixed(1)} s`)
    guideHeader = await guideHeaderMarkup()
    console.log(`  guide pages' header: ${Math.round(guideHeader.markup.length / 1024)} KB of markup, ${guideHeader.script} and ${guideHeader.preloads.length} chunks`)
} finally {
    await browser.close()
    server.close()
}

// A component page ends with its Usage Guides section (src/site/components/UsageGuideLinks.tsx), so a crawler finds each
// guide's page from it: the build stops if a page's copy is missing a link to one of its guides.
for (const route of ROUTES.filter((r) => r.kind === 'hub' && r.hub === 'components')) {
    const value = route.path.split('/').pop()
    const html = shots.get(route.path).html
    const missing = GUIDE_NAMES.filter((n) => GUIDE_HUB[n] === value && !html.includes(`href="/docs/${guideSlug(n)}"`))
    if (missing.length) throw new Error(`${route.path} doesn't link the usage guide of ${missing.join(', ')}: see its Usage Guides section (src/site/components/UsageGuideLinks.tsx)`)
}

// Every link on the site to an address of its own leads to a page, a file, Storybook or the package: a new top-level route
// the app draws but ROUTES doesn't list would otherwise answer 404 (and noindex) to everyone without scripts.
const ROUTE_PATHS = new Set([...ROUTES.map((r) => r.path), '/docs', ...GUIDE_PATHS])
// Written further down, after the pages: a page may link them.
const GENERATED = new Set(['/sitemap.xml', '/llms.txt', '/llms-full.txt', '/install.md', '/drydock.json'])
const GUIDE_FILES = new Set(existsSync(path.join(root, 'dist-package/docs/components')) ? readdirSync(path.join(root, 'dist-package/docs/components')) : [])
/** A file in dist/ at exactly this path, letter case included (the Mac's disk ignores case; Cloudflare doesn't). */
function isFileExact(p) {
    let at = dist
    for (const part of p.split('/').filter(Boolean)) {
        if (!existsSync(at) || !readdirSync(at).includes(part)) return false
        at = path.join(at, part)
    }
    return statSync(at).isFile()
}
for (const [from, {html}] of shots) {
    for (const [, href] of html.matchAll(/href="(?:https:\/\/(?:www\.)?drydock\.design)?(\/[^"#?]*)/g)) {
        const target = decodeURIComponent(href).replace(/(.)\/$/, '$1')
        const guide = /^\/docs\/components\/([^/]+\.md)$/.exec(target)?.[1]
        if (ROUTE_PATHS.has(target) || GENERATED.has(target) || (guide && GUIDE_FILES.has(guide)) || /^\/(storybook|package)(\/|$)/.test(target) || isFileExact(target)) continue
        throw new Error(`${from} links to ${href}, which is neither a route in ROUTES nor a file in dist/: add it to ROUTES in scripts/prerender-site.mjs`)
    }
}

// ── The files ────────────────────────────────────────────────────────────────────────────────────────────────────────
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const url = (p) => SITE + p
const WEBSITE = {'@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Drydock', alternateName: 'Drydock Design System', inLanguage: 'en'}
const SOFTWARE = {
    '@type': 'SoftwareSourceCode', '@id': `${SITE}/#software`, name: 'Drydock Design System', alternateName: 'drydock-design-system',
    description: HOME_DESCRIPTION, url: `${SITE}/`, sameAs: [NPM], version: pkg.version,
    programmingLanguage: ['TypeScript', 'CSS'], runtimePlatform: ['React 19', 'Tailwind CSS v4', 'Base UI'],
    license: 'https://opensource.org/licenses/MIT', isAccessibleForFree: true,
    author: {'@type': 'Person', name: 'Will Tejeda'},
    keywords: ['design system', 'multi-brand', 'design tokens', 'Figma variables', 'React', 'Tailwind CSS', 'Base UI', 'dark mode', 'theming', 'component library', 'AI agents'],
}
function jsonLd(route) {
    const graph = route.kind === 'home' ? [WEBSITE, SOFTWARE]
        : route.kind === 'hub' ? [
            {'@type': 'TechArticle', headline: `${route.name}: ${HUB_LABEL[route.hub]}`, description: route.description, url: url(route.path), inLanguage: 'en', isPartOf: {'@id': WEBSITE['@id']}, about: {'@id': SOFTWARE['@id']}, author: SOFTWARE.author},
            {'@type': 'BreadcrumbList', itemListElement: [
                {'@type': 'ListItem', position: 1, name: 'Drydock', item: `${SITE}/`},
                {'@type': 'ListItem', position: 2, name: HUB_LABEL[route.hub], item: url(`/${route.hub}/${(route.hub === 'anchors' ? ANCHOR_PAGES : COMPONENT_PAGES)[0].value}`)},
                {'@type': 'ListItem', position: 3, name: route.name, item: url(route.path)},
            ]},
        ]
        : route.kind === 'builder' ? [{'@type': 'WebApplication', name: 'Drydock Design System Builder', description: route.description, url: url(route.path), applicationCategory: 'DesignApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'}, isPartOf: {'@id': WEBSITE['@id']}, author: SOFTWARE.author}]
        : [{'@type': 'WebPage', name: route.name, description: route.description, url: url(route.path), isPartOf: {'@id': WEBSITE['@id']}}]
    // `<` escaped so no string in it can close the script element.
    return JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replace(/</g, '\\u003c')
}

/** The template with this page's head and its copy in #root. Throws if the template stopped matching. */
function pageHtml(route, {title, html}) {
    const canonical = route.kind === 'notfound' ? null : url(route.path)
    let out = template
    // `to` is a function of the match's groups, never a replacement string: the copy and the descriptions hold `$`
    // (the Builder's "$15,212"), which a replacement string would read as a pattern (`$&`, `$'`, `$1`).
    const swap = (re, to) => {
        if (!re.test(out)) throw new Error(`index.html no longer has ${re}: update scripts/prerender-site.mjs`)
        out = out.replace(re, (...m) => to(...m))
    }
    swap(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    swap(/(<meta name="description" content=")[^"]*(")/, (_, a, b) => a + esc(route.description) + b)
    swap(/(<meta property="og:title" content=")[^"]*(")/, (_, a, b) => a + esc(title) + b)
    if (route.kind !== 'home') swap(/(<meta property="og:description" content=")[^"]*(")/, (_, a, b) => a + esc(route.description) + b)
    swap(/(<meta name="twitter:title" content=")[^"]*(")/, (_, a, b) => a + esc(title) + b)
    if (route.kind !== 'home') swap(/(<meta name="twitter:description" content=")[^"]*(")/, (_, a, b) => a + esc(route.description) + b)
    // If the app's script can't load (blocked, offline), the page shows its plain copy rather than nothing.
    swap(/<script type="module" crossorigin src="[^"]+"/, (m) => `${m} onerror="document.documentElement.classList.add('no-app')"`)
    if (canonical) {
        swap(/(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => a + canonical + b)
        swap(/(<meta property="og:url" content=")[^"]*(")/, (_, a, b) => a + canonical + b)
    } else {
        // The 404 page is served at every unknown address: no canonical, no og:url, and not for the index.
        swap(/\s*<link rel="canonical" href="[^"]*" \/>/, () => '')
        swap(/\s*<meta property="og:url" content="[^"]*" \/>/, () => '')
        swap(/(<meta name="viewport"[^>]*>)/, (m) => `${m}\n    <meta name="robots" content="noindex" />`)
    }
    // Its own link-preview picture (scripts/og-images.mjs); the home page and the 404 keep og.png.
    if (route.kind !== 'home' && route.kind !== 'notfound') {
        const image = SITE + ogPath(route.path)
        swap(/(<meta property="og:image" content=")[^"]*(")/, (_, a, b) => a + image + b)
        swap(/(<meta name="twitter:image" content=")[^"]*(")/, (_, a, b) => a + image + b)
    }
    if (route.kind !== 'notfound') swap(/<\/head>/, () => `  <script type="application/ld+json">${jsonLd(route)}</script>\n  </head>`)
    swap(/<div id="root"><\/div>/, () => `<div id="root"><div data-prerendered>${html}</div></div>`)
    return out
}

const fileFor = (p) => (p === '/' ? 'index.html' : `${p.slice(1)}.html`)
for (const route of ROUTES) {
    const file = path.join(dist, fileFor(route.path))
    mkdirSync(path.dirname(file), {recursive: true})
    writeFileSync(file, pageHtml(route, shots.get(route.path)))
}
writeFileSync(path.join(dist, '404.html'), pageHtml(NOT_FOUND, shots.get(NOT_FOUND.path)))

// The hubs' own addresses only ever redirected to their first tab (App.tsx): now the server says so. Temporary (302), as
// the first tab can change, and a browser keeps a permanent redirect for good.
writeFileSync(path.join(dist, '_redirects'), [
    `/anchors /anchors/${ANCHOR_PAGES[0].value} 302`,
    `/anchors/ /anchors/${ANCHOR_PAGES[0].value} 302`,
    `/components /components/${COMPONENT_PAGES[0].value} 302`,
    `/components/ /components/${COMPONENT_PAGES[0].value} 302`,
    // A tab that moved: a 301, so search engines carry the old page over to the new one.
    ...Object.entries(MOVED_PAGES).flatMap(([hub, moves]) => Object.entries(moves).map(([from, to]) => `/${hub}/${from} /${hub}/${to} 301`)),
    // A page's address with a slash at the end, and /index.html, are the same page: a 301 says so for good. Cloudflare's
    // own answer for them was a 307 (temporary), which a search engine can keep as a second address (2026-12-19).
    ...[...ROUTES.filter((r) => r.path !== '/').map((r) => r.path), '/docs', ...GUIDE_PATHS].map((p) => `${p}/ ${p} 301`),
    '/index.html / 301',
].join('\n') + '\n')

// lastmod = the day the site's sources last changed in git, not the build's date: a date that moves on every build,
// changed or not, teaches a search engine to ignore it. Left out where git can't say (a build outside the repo).
let lastmod = ''
try { lastmod = execFileSync('git', ['log', '-1', '--format=%cs', '--', 'src', 'docs', 'index.html', 'public', 'skills'], {cwd: root, encoding: 'utf8'}).trim() } catch { /* no git: no lastmod */ }
const sitemapUrls = [...ROUTES.map((r) => url(r.path)), url('/docs'), ...GUIDE_PATHS.map(url), `${SITE}/storybook/`]
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${u}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(lastmod) ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`)

// ── llms.txt and llms-full.txt (https://llmstxt.org), the README, the usage guides and the index ──────────────────────

// The guides on drydock.design itself, one file each, so llms.txt and the index can link each one.
mkdirSync(path.join(dist, 'docs/components'), {recursive: true})
for (const [f, text] of guideText) writeFileSync(path.join(dist, 'docs/components', f), text + '\n')
const guideLines = guides.map((f) => {
    const text = guideText.get(f)
    const title = text.match(/^# (.+)$/m)?.[1] ?? f.replace(/\.md$/, '')
    // Its first paragraph of prose (not a heading, code, a table or a list), as plain text: a link's address would split
    // it at the "?" in "?path=".
    const lede = (text.replace(/^# .+\n/, '').split(/\n\s*\n/).find((b) => /^[A-Za-z`*]/.test(b.trim()) && !/^```/.test(b.trim())) ?? '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
    return `- [${title}](${url(`/docs/components/${f}`)})${lede ? `: ${summary(lede, 200)}` : ''}`
}).join('\n')

// The folder's own address lists them, so the index's link to it leads somewhere.
writeFileSync(path.join(dist, 'docs/components/index.md'), `# Drydock Component Usage Guides\n\nOne Markdown file per component: when to use it, when not to, its Do and Don't table, its states, and its accessibility. Everything in one file: ${url('/llms-full.txt')}\n\n${guideLines}\n`)

// The same guides as pages (scripts/guide-pages.mjs): /docs/<component> each, and /docs listing them by the site page
// that shows them, under the site's header (guideHeader, above).
const DOCS_IDS = storybookDocsIds(root)
const slugByDocsId = new Map(GUIDE_NAMES.filter((n) => DOCS_IDS[n]).map((n) => [DOCS_IDS[n], guideSlug(n)]))
for (const guide of guideRecords) {
    const value = GUIDE_HUB[guide.name]
    const hub = value && {path: `/components/${value}`, label: COMPONENT_PAGES.find((p) => p.value === value).label}
    writeFileSync(path.join(dist, 'docs', `${guide.slug}.html`), guidePage({guide, hub, docsId: DOCS_IDS[guide.name], stylesheet, header: guideHeader, slugByDocsId, image: SITE + ogPath(`/docs/${guide.slug}`)}))
}
const guideGroups = [
    ...COMPONENT_PAGES.map((p) => ({label: p.label, path: `/components/${p.value}`, guides: guideRecords.filter((g) => GUIDE_HUB[g.name] === p.value)})),
    {label: 'More Components', path: null, guides: guideRecords.filter((g) => !GUIDE_HUB[g.name])},
].filter((g) => g.guides.length)
writeFileSync(path.join(dist, 'docs.html'), guidesIndexPage({groups: guideGroups, stylesheet, header: guideHeader, description: GUIDES_DESCRIPTION, image: SITE + ogPath('/docs')}))
for (const file of [...guideRecords.map((g) => `docs/${g.slug}.html`), 'docs.html']) {
    if (/\bTej\b/.test(readFileSync(path.join(dist, file), 'utf8'))) throw new Error(`${file} still names Tej in a working note: widen public_() in scripts/prerender-site.mjs`)
}

// Every page names one picture for og:image and twitter:image, at an absolute address, and it's in dist/ at 1200 × 630.
for (const file of [...ROUTES.map((r) => fileFor(r.path)), '404.html', 'docs.html', ...guideRecords.map((g) => `docs/${g.slug}.html`)]) {
    const html = readFileSync(path.join(dist, file), 'utf8')
    const meta = (attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1]
    const image = meta('property', 'og:image')
    if (!image || image !== meta('name', 'twitter:image') || !image.startsWith(`${SITE}/`)) throw new Error(`${file}: og:image (${image}) and twitter:image (${meta('name', 'twitter:image')}) must be one ${SITE}/ address`)
    const at = image.slice(SITE.length)
    if (!isFileExact(at)) throw new Error(`${file}: its link-preview picture ${at} is not in dist/`)
    const {width, height} = pngSize(path.join(dist, at))
    if (width !== OG_WIDTH || height !== OG_HEIGHT || meta('property', 'og:image:width') !== String(width) || meta('property', 'og:image:height') !== String(height)) {
        throw new Error(`${file}: ${at} is ${width} × ${height}; og:image:width / height say ${meta('property', 'og:image:width')} × ${meta('property', 'og:image:height')}; both must be ${OG_WIDTH} × ${OG_HEIGHT}`)
    }
}

const hubLines = (hub, pages) => pages.map((p) => `- [${p.title}](${url(`/${hub}/${p.value}`)}): ${summary(p.description)}`).join('\n')
const llms = readFileSync(path.join(root, 'docs/llms-intro.md'), 'utf8').trim()
    .replace('{{version}}', () => pkg.version)
    .replace('{{anchors}}', () => hubLines('anchors', ANCHOR_PAGES))
    .replace('{{components}}', () => hubLines('components', COMPONENT_PAGES))
    .replace('{{guides}}', () => guideLines)
if (/\{\{\w+\}\}/.test(llms)) throw new Error('docs/llms-intro.md has a placeholder this script does not fill')
writeFileSync(path.join(dist, 'llms.txt'), llms + '\n')

const readme = readFileSync(path.join(root, 'docs/DRYDOCK-INSTALL.md'), 'utf8')
// The README on drydock.design itself: npmjs.com answers fetchers with a 403, so llms.txt links this copy instead.
writeFileSync(path.join(dist, 'install.md'), public_(readme).trim() + '\n')

// The package's index, served beside it, for an agent choosing a design system before anything is installed. Its paths
// are the package's own (node_modules/drydock-design-system/…); here they become links: the usage guides and the README
// on drydock.design, everything else on jsDelivr at this version.
const indexFile = path.join(root, 'dist-package/drydock.json')
if (!existsSync(indexFile)) throw new Error('dist-package/drydock.json is missing: run the package build first (scripts/build-package.mjs)')
const publicDeep = (v) => (typeof v === 'string' ? public_(v) : Array.isArray(v) ? v.map(publicDeep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, publicDeep(x)])) : v)
const index = publicDeep(JSON.parse(readFileSync(indexFile, 'utf8')))
const CDN = `https://cdn.jsdelivr.net/npm/drydock-design-system@${index.version}/`
const linkFor = (p) => (p === 'docs/components/' ? url('/docs/components/index.md') : p.startsWith('docs/components/') ? url(`/${p}`) : p === 'README.md' ? url('/install.md') : CDN + p)
for (const c of Object.values(index.components ?? {})) {
    if (c.usage) c.usage = linkFor(c.usage)
    if (c.types) c.types = linkFor(c.types)
}
for (const k of Object.keys(index.where ?? {})) index.where[k] = linkFor(index.where[k])
index.paths = 'In an installed package these files sit under node_modules/drydock-design-system/; this copy on drydock.design links them instead.'
writeFileSync(path.join(dist, 'drydock.json'), JSON.stringify(index, null, 2) + '\n')

const full = public_([
    llms,
    '---',
    '# Install and Use (the package README)',
    readme.replace(/^# .*\n/, '').trim(),
    '---',
    '# The Agent Skill (skills/drydock-design-system/SKILL.md, shipped in the package)',
    readFileSync(path.join(root, 'skills/drydock-design-system/SKILL.md'), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '').trim(),
    '---',
    '# Component Usage Guides (docs/components/*.md, shipped in the package)',
    ...guideText.values(),
].join('\n\n'))
for (const [name, text] of [['llms-full.txt', full], ['drydock.json', JSON.stringify(index)], ['install.md', public_(readme)]]) {
    if (/\bTej\b/.test(text)) throw new Error(`${name} still names Tej in a working note: widen public_() in scripts/prerender-site.mjs`)
}
writeFileSync(path.join(dist, 'llms-full.txt'), full + '\n')

console.log(`prerendered ${ROUTES.length} pages + 404.html; sitemap.xml (${sitemapUrls.length} URLs), _redirects, llms.txt (${Math.round(llms.length / 1024)} KB), llms-full.txt (${Math.round(full.length / 1024)} KB), ${guides.length} guides in /docs/components/ and as pages in /docs/, install.md, drydock.json`)
