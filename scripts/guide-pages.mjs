/**
 * The component usage guides as pages of drydock.design: /docs (the list) and /docs/<component> (one guide each), from
 * the same Markdown the package ships in docs/components/ (2026-12-19, the SEO audit; Tej's pick "Plain Pages"). Until
 * then a guide was readable only inside Storybook, which search engines read poorly, and as .md files for AI tools; a
 * search for "react slider component" had nothing to land on. Plain pages: no app, no hero graphic, outside the
 * component selector, in Drydock's own type and colors (the site's stylesheet), the visitor's saved brand and theme if
 * they have one. Their one script is the site's own header (src/site/guides/header.tsx, 2026-12-21), the Builder's, with
 * the guides and GitHub among its links: its markup is in the page for the first paint and for readers without scripts,
 * and the script takes it over. scripts/prerender-site.mjs writes them; scripts/build-site.mjs checks their Storybook
 * links once Storybook is built.
 */
import {readFileSync, readdirSync} from 'node:fs'
import path from 'node:path'
import {fromMarkdown} from 'mdast-util-from-markdown'
import {gfmFromMarkdown} from 'mdast-util-gfm'
import {gfm} from 'micromark-extension-gfm'

/** The brands the site's stylesheet carries (src/site/brands.ts), read from that file so the two can't drift. */
const SHIPPED_BRANDS = (() => {
    const source = readFileSync(new URL('../src/site/brands.ts', import.meta.url), 'utf8')
    const list = source.match(/export const BRANDS = \[([^\]]+)\] as const/)?.[1]
    const brands = list ? [...list.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]) : []
    if (!brands.includes('drydock')) throw new Error('guide-pages: could not read the brand list from src/site/brands.ts')
    return brands
})()

export const SITE = 'https://drydock.design'
const GITHUB = 'https://github.com/wtejeda3329/Drydock'
const NPM = 'https://www.npmjs.com/package/drydock-design-system'

/** IconButton → icon-button, CJLights → cj-lights, AlertDialogue → alert-dialogue. */
export const guideSlug = (name) => name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()

/**
 * Which page of the site shows each component, for a guide's "See it on drydock.design" link and the hub pages' list of
 * guides. A component on no page (Avatar and Empty State are Storybook only, Tej 2026-12-18) has none. A guide missing
 * here is fine; a name here with no guide is an error (prerender-site.mjs), so a rename can't leave a dead entry.
 */
export const GUIDE_HUB = {
    Button: 'buttons', IconButton: 'buttons',
    TopNav: 'navigation', SideNav: 'navigation', BottomNav: 'navigation', NavSideDrawer: 'navigation', SectionNav: 'navigation',
    Breadcrumbs: 'navigation', Pagination: 'navigation', IsoNav: 'navigation',
    PillTabBar: 'tabs-toolbars', PillTab: 'tabs-toolbars', ClassicTabBar: 'tabs-toolbars', ClassicTab: 'tabs-toolbars',
    SegmentedControl: 'tabs-toolbars', Toolbar: 'tabs-toolbars',
    Card: 'cards',
    Modal: 'modals', Drawer: 'modals', Sheet: 'modals', AlertDialogue: 'modals',
    TextField: 'forms', SearchBar: 'forms', DatePicker: 'forms', Slider: 'forms', TextLink: 'forms', VerificationCode: 'forms',
    Accordion: 'accordions',
    Menu: 'menus', MenuItem: 'menus', Dropdown: 'menus', Checkbox: 'menus', Toggle: 'menus',
    Chip: 'chips', FilterRow: 'chips', Badge: 'chips',
    Snackbar: 'notifications', AlertBanner: 'notifications',
    Loader: 'loading', LightLoader: 'loading', Skeleton: 'loading', ProgressBar: 'loading', CJLights: 'loading',
    Tooltip: 'tooltips', Popover: 'tooltips',
}

/** Storybook's id for a title: what its addresses (`?path=/docs/<id>--docs`) are made of. */
const storyId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/**
 * Each guide's own Storybook page, read from its .mdx (`<Meta of={XStories} />` → that stories file's title, or
 * `<Meta title="…" />`): { Button: 'components-universal-button-button--docs', … }. build-site.mjs checks every one
 * against Storybook's built index.
 */
export function storybookDocsIds(root) {
    const ids = {}
    const walk = (dir) => {
        for (const entry of readdirSync(dir, {withFileTypes: true})) {
            const p = path.join(dir, entry.name)
            if (entry.isDirectory()) walk(p)
            else if (entry.name.endsWith('.mdx')) {
                const mdx = readFileSync(p, 'utf8')
                const own = mdx.match(/<Meta\s+title=["']([^"']+)["']/)?.[1]
                let title = own
                const of = mdx.match(/<Meta\s+of=\{(\w+)\}/)?.[1]
                if (!title && of) {
                    const from = mdx.match(new RegExp(String.raw`import\s+\*\s+as\s+${of}\s+from\s+['"]([^'"]+)['"]`))?.[1]
                    if (from) {
                        const file = [from, `${from}.tsx`, `${from}.ts`].map((f) => path.resolve(path.dirname(p), f)).find((f) => { try { return readFileSync(f) } catch { return false } })
                        // The stories file's meta (`const meta = {title: …}` or `export default {title: …}`), not the
                        // first `title:` in it: SectionNav's stories have data with titles above the meta.
                        const stories = file && readFileSync(file, 'utf8')
                        title = stories && (stories.match(/(?:const\s+meta\b[^=]*=|export\s+default)\s*(?:\{|\()[\s\S]*?\btitle:\s*['"]([^'"]+)['"]/)?.[1]
                            ?? stories.match(/\btitle:\s*['"]((?:Components|Foundations|Anchors)\/[^'"]+)['"]/)?.[1])
                    }
                }
                if (title) ids[entry.name.replace(/\.mdx$/, '')] = `${storyId(title)}--docs`
            }
        }
    }
    walk(path.join(root, 'src/Components'))
    return ids
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * The guide's Markdown as HTML: headings, prose, lists, tables, code, quotes, links. Raw HTML in the Markdown is shown as
 * text, never run. `link(href)` rewrites a link (a Storybook guide that has a page here points to the page instead).
 */
export function markdownToHtml(md, {link = (h) => h} = {}) {
    const tree = fromMarkdown(md, {extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()]})
    const kids = (n) => (n.children ?? []).map(node).join('')
    const align = (a) => (a ? ` style="text-align:${a}"` : '')
    function node(n) {
        switch (n.type) {
            case 'root': return kids(n)
            case 'heading': return `<h${n.depth}>${kids(n)}</h${n.depth}>\n`
            case 'paragraph': return `<p>${kids(n)}</p>\n`
            case 'text': return esc(n.value)
            case 'emphasis': return `<em>${kids(n)}</em>`
            case 'strong': return `<strong>${kids(n)}</strong>`
            case 'delete': return `<del>${kids(n)}</del>`
            case 'inlineCode': return `<code>${esc(n.value)}</code>`
            case 'break': return '<br>'
            case 'code': return `<pre><code${n.lang ? ` class="language-${esc(n.lang)}"` : ''}>${esc(n.value)}</code></pre>\n`
            case 'blockquote': return `<blockquote>${kids(n)}</blockquote>\n`
            case 'thematicBreak': return '<hr>\n'
            case 'list': {
                const tag = n.ordered ? 'ol' : 'ul'
                return `<${tag}${n.ordered && n.start > 1 ? ` start="${n.start}"` : ''}>${n.children.map((li) => `<li>${li.checked == null ? '' : `<input type="checkbox" disabled${li.checked ? ' checked' : ''}> `}${(li.spread ? kids(li) : li.children.map((c) => (c.type === 'paragraph' ? kids(c) : node(c))).join('')).trim()}</li>`).join('')}</${tag}>\n`
            }
            case 'table': {
                const [head, ...body] = n.children
                const row = (r, cell) => `<tr>${r.children.map((c, i) => `<${cell}${align(n.align?.[i])}>${kids(c)}</${cell}>`).join('')}</tr>`
                return `<div class="g-table"><table><thead>${row(head, 'th')}</thead><tbody>${body.map((r) => row(r, 'td')).join('')}</tbody></table></div>\n`
            }
            case 'link': {
                const href = link(n.url)
                const outside = /^https?:/.test(href) && !href.startsWith(SITE + '/') && !href.startsWith('/')
                return `<a href="${esc(href)}"${outside ? ' rel="noopener"' : ''}>${kids(n)}</a>`
            }
            case 'image': return `<img src="${esc(n.url)}" alt="${esc(n.alt ?? '')}">`
            case 'html': return `<p>${esc(n.value)}</p>`
            default: return n.children ? kids(n) : esc(n.value ?? '')
        }
    }
    return node(tree)
}

/** Everything a guide page and the list page share: the head, the bar, the foot. `body` is the page's own HTML; `image`
    its link-preview picture's absolute address (scripts/og-images.mjs). */
function shell({title, description, canonical, jsonLd, stylesheet, header, body, image}) {
    if (!image?.startsWith(`${SITE}/`)) throw new Error(`a guide page's picture must be a ${SITE}/ address, not ${image}`)
    if (!header?.script?.startsWith('/assets/')) throw new Error(`a guide page needs the header's script (/assets/…), not ${header?.script}`)
    // The header's script and the chunks it imports, asked for at once rather than one after another.
    const headerScripts = [...header.preloads.map((f) => `<link rel="modulepreload" crossorigin href="${esc(f)}" />`), `<script type="module" crossorigin src="${esc(header.script)}"></script>`].join('\n    ')
    // The visitor's saved brand and theme (the site's own setting, src/site/components/SiteControls.tsx), before the first
    // paint; Drydock in dark when there is none, as on the site. Only a brand the site's stylesheet carries: a Builder
    // brand added to the site (`custom`, `saved-…`) has its colours made by the app, which these pages don't load, so
    // here it would have no colours at all (Tej, 2026-12-21: black on black). Those pages show Drydock instead.
    const prefs = `(function(){try{var p=JSON.parse(localStorage.getItem('drydock-site-prefs')||'{}'),h=document.documentElement;if(${JSON.stringify(SHIPPED_BRANDS)}.indexOf(p.brand)>-1)h.dataset.brand=p.brand;if(p.theme==='light'||p.theme==='dark')h.dataset.theme=p.theme;if(/^(tight|normal|loose)$/.test(p.density||''))h.dataset.density=p.density}catch(e){}})()`
    return `<!doctype html>
<html lang="en" data-brand="drydock" data-theme="dark" data-density="normal">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script>${prefs}</script>
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="theme-color" content="#081B20" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Drydock" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${image}" />
    <link rel="stylesheet" href="${stylesheet}" />
    <style>${CSS}</style>
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
    ${headerScripts}
  </head>
  <body>
    <a class="g-skip" href="#guide">Skip to the Guide</a>
    <div id="site-header">${header.markup}</div>
    <main id="guide" class="g-main">
${body}
    </main>
    <footer class="g-foot">
      <p>Drydock Design System, MIT licensed. <a href="${NPM}">npm</a> · <a href="${GITHUB}">GitHub</a> · <a href="/llms.txt">llms.txt</a></p>
    </footer>
  </body>
</html>
`
}

/**
 * The pages' look: a reading column in the site's type and colors, from the tokens the site's stylesheet defines for the
 * brand and theme on <html>. Generic, as Drydock's own rule has it for a text-heavy page: no decorative shadows, colour
 * left to the content. Every link has a hover and a focus ring.
 *
 * Each rule stays inside the page's own parts (.g-*): this sheet isn't in a cascade layer, so it beats every utility of
 * the site's stylesheet, and a rule for every `a` restyled the header's links. The header (#site-header) is fixed and 76
 * tall, as on the Builder (SITE_HEADER_HEIGHT in src/site/components/SiteHeader.tsx): the page starts under it. Its
 * markup is the dark theme's with the theme button written twice, one per theme (data-static-theme, prerender-site.mjs),
 * so the first paint shows the saved theme's before the script replaces it.
 */
const CSS = `
html { background: var(--dd-surface-primary-elevation-1); color: var(--dd-text-primary); scroll-padding-top: 92px; }
body { margin: 0; padding-top: 76px; -webkit-text-size-adjust: 100%; }
html[data-theme="light"] [data-static-theme="dark"], html:not([data-theme="light"]) [data-static-theme="light"] { display: none !important; }
.g-skip, .g-main, .g-foot { font-family: var(--dd-font-body); font-size: 16px; line-height: 1.6; }
.g-skip, .g-main a, .g-foot a { color: var(--dd-primary-ink); text-underline-offset: 3px; text-decoration-thickness: 1px; transition: color 150ms, text-decoration-color 150ms; }
.g-skip:hover, .g-main a:hover, .g-foot a:hover { color: var(--dd-primary-ink-hover, var(--dd-text-primary)); text-decoration-thickness: 2px; }
.g-skip:focus-visible, .g-main a:focus-visible, .g-foot a:focus-visible { outline: 2px solid var(--dd-primary-ink); outline-offset: 2px; border-radius: 2px; }
.g-skip { position: absolute; left: -9999px; }
.g-skip:focus { left: 16px; top: 12px; z-index: 50; padding: 8px 12px; background: var(--dd-surface-primary-elevation-2); }
.g-main { max-width: 820px; margin: 0 auto; padding: 32px clamp(16px, 4vw, 40px) 64px; }
.g-crumbs { font-size: 14px; color: var(--dd-text-secondary); margin: 0 0 8px; }
.g-crumbs a { color: var(--dd-text-secondary); }
.g-crumbs a:hover { color: var(--dd-text-primary); }
.g-main .g-see { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 32px; padding: 12px 16px; font-size: 14px; border-radius: var(--dd-corner-md, 8px); background: var(--dd-surface-transparent-neutral-10); }
.g-main h1, .g-main h2, .g-main h3, .g-main h4 { font-family: var(--dd-font-header); line-height: 1.2; margin: 1.6em 0 0.5em; }
.g-main h1 { font-size: clamp(32px, 5vw, 44px); margin-top: 0.2em; }
.g-main h2 { font-size: 26px; }
.g-main h3 { font-size: 20px; }
.g-main h4 { font-size: 17px; }
.g-main p, .g-main li { color: var(--dd-text-primary); }
.g-main p, .g-main pre, .g-main blockquote, .g-main ul, .g-main ol { margin: 0 0 1em; }
.g-main ul { list-style: disc; padding-left: 1.4em; }
.g-main ol { list-style: decimal; padding-left: 1.6em; }
.g-main li { margin: 0 0 0.35em; }
.g-main li > ul, .g-main li > ol { margin: 0.35em 0 0; }
.g-main strong { font-weight: 600; }
.g-main em { font-style: italic; }
.g-main code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.88em; padding: 0.1em 0.35em; border-radius: 4px; background: var(--dd-surface-transparent-neutral-10); }
.g-main pre { overflow-x: auto; padding: 16px; border-radius: var(--dd-corner-md, 8px); background: var(--dd-surface-primary-elevation-2); border: 1px solid var(--dd-stroke-subtle); }
.g-main pre code { padding: 0; background: none; font-size: 13px; line-height: 1.55; }
.g-table { overflow-x: auto; margin: 1em 0; }
.g-main table { border-collapse: collapse; width: 100%; font-size: 14px; }
.g-main th, .g-main td { text-align: left; vertical-align: top; padding: 8px 12px; border-bottom: 1px solid var(--dd-stroke-subtle); }
.g-main th { font-family: var(--dd-font-header); color: var(--dd-text-secondary); font-weight: 600; }
.g-main blockquote { margin: 1em 0; padding: 4px 16px; border-left: 3px solid var(--dd-primary-ink); color: var(--dd-text-secondary); }
.g-main hr { border: 0; border-top: 1px solid var(--dd-stroke-subtle); margin: 2.5em 0; }
.g-main .g-list { columns: 2 240px; column-gap: 32px; list-style: none; padding-left: 0; }
.g-list li { break-inside: avoid; margin: 0 0 6px; }
.g-foot { max-width: 820px; margin: 0 auto; padding: 24px clamp(16px, 4vw, 40px) 48px; font-size: 14px; color: var(--dd-text-secondary); border-top: 1px solid var(--dd-stroke-subtle); }
.g-foot a { color: var(--dd-text-secondary); }
.g-foot a:hover { color: var(--dd-text-primary); }
@media (prefers-reduced-motion: reduce) { .g-skip, .g-main a, .g-foot a { transition: none; } }
`

/** The title a search result shows: "Button: React Component Usage Guide · Drydock Design System". */
export const guideTitle = (heading) => `${heading}: React Component Usage Guide · Drydock Design System`

/**
 * One guide's page. `guide` = {name, slug, heading, description, md}; `hub` = {path, label} of the site page that shows
 * it, if any; `docsId` = its Storybook page; `others` = every guide's {name, slug}, to point a link to another
 * component's Storybook guide at that component's page here.
 */
export function guidePage({guide, hub, docsId, stylesheet, header, slugByDocsId, image}) {
    const canonical = `${SITE}/docs/${guide.slug}`
    const link = (href) => {
        // A link to another component's guide in Storybook goes to its page here (a link to one story stays Storybook's).
        const id = /^(?:https:\/\/drydock\.design)?\/storybook\/\?path=\/docs\/([a-z0-9-]+--docs)$/.exec(href)?.[1]
        if (id && slugByDocsId.has(id)) return `/docs/${slugByDocsId.get(id)}`
        return href.replace(/^https:\/\/drydock\.design(?=\/)/, '')
    }
    const see = [
        hub && `<a href="${hub.path}">See it on the ${esc(hub.label)} page</a>`,
        docsId && `<a href="/storybook/?path=/docs/${docsId}">Open it in Storybook</a>`,
        `<a href="/docs/components/${encodeURIComponent(guide.name)}.md">This guide as Markdown</a>`,
    ].filter(Boolean).join('\n        ')
    const body = `      <p class="g-crumbs"><a href="/">Drydock</a> › <a href="/docs">Usage Guides</a> › ${esc(guide.heading)}</p>
      <article>
${markdownToHtml(guide.md, {link}).replace(/<\/h1>\n/, () => `</h1>\n<p class="g-see">\n        ${see}\n      </p>\n`)}
      </article>`
    const jsonLd = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'TechArticle', headline: `${guide.heading}: Usage Guide`, description: guide.description, url: canonical, inLanguage: 'en',
            isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': `${SITE}/#software`}, author: {'@type': 'Person', name: 'Will Tejeda'}},
        {'@type': 'BreadcrumbList', itemListElement: [
            {'@type': 'ListItem', position: 1, name: 'Drydock', item: `${SITE}/`},
            {'@type': 'ListItem', position: 2, name: 'Usage Guides', item: `${SITE}/docs`},
            {'@type': 'ListItem', position: 3, name: guide.heading, item: canonical},
        ]},
    ]}
    return shell({title: guideTitle(guide.heading), description: guide.description, canonical, jsonLd, stylesheet, header, body, image})
}

/** /docs: every guide, grouped by the site page that shows it. `groups` = [{label, path, guides: [{slug, heading, lede}]}]. */
export function guidesIndexPage({groups, stylesheet, header, description, image}) {
    const canonical = `${SITE}/docs`
    const body = `      <p class="g-crumbs"><a href="/">Drydock</a> › Usage Guides</p>
      <h1>Component Usage Guides</h1>
      <p>${esc(description)}</p>
${groups.map((g) => `      <h2>${g.path ? `<a href="${g.path}">${esc(g.label)}</a>` : esc(g.label)}</h2>
      <ul class="g-list">${g.guides.map((x) => `<li><a href="/docs/${x.slug}">${esc(x.heading)}</a></li>`).join('')}</ul>`).join('\n')}`
    const jsonLd = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', name: 'Drydock Component Usage Guides', description, url: canonical, isPartOf: {'@id': `${SITE}/#website`}, about: {'@id': `${SITE}/#software`}},
    ]}
    return shell({title: 'Component Usage Guides · Drydock Design System', description, canonical, jsonLd, stylesheet, header, body, image})
}
