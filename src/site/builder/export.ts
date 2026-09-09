import figmaBase from '../../../figma-export/Drydock.tokens.json'
import tailwindTheme from '../../../generated/tailwind.theme.css?raw'
import {buildBrandCss, deriveBrand, figmaName, humanize, type BrandFile} from './derive'
import {brandSlug, type BuilderState} from './store'
import {typefaceFiles, typefaceOf} from './typefaces'
import {makeZip, type ZipEntry} from './zip'

/** Built URLs of the Builder's self-hosted woff2 files, so the export can bundle the open-license picks. */
const FONT_URLS = import.meta.glob('./fonts/*.woff2', {query: '?url', import: 'default', eager: true}) as Record<string, string>

/** The brand's typefaces, split by what the zip can ship: open-license faces (bundled) vs Drydock's commercial ones (not). */
function brandFonts(state: BuilderState) {
    const fonts = Array.from(new Set([state.type.display, state.type.header, state.type.body, state.type.accent]))
    const bundled = fonts.filter((f) => typefaceFiles(f).length > 0)
    const commercial = fonts.filter((f) => typefaceOf(f)?.license === 'commercial')
    const drydockOpen = fonts.filter((f) => !bundled.includes(f) && !commercial.includes(f))
    return {fonts, bundled, commercial, drydockOpen}
}

/** @font-face rules for the bundled faces, pointing at the zip's fonts/ folder. */
function fontsCss(state: BuilderState) {
    const {bundled} = brandFonts(state)
    const rules = bundled.flatMap((name) => typefaceFiles(name).map(({weight, file}) => `@font-face {\n    font-family: '${name}';\n    font-style: normal;\n    font-weight: ${weight};\n    font-display: swap;\n    src: url('./fonts/${file}') format('woff2');\n}`))
    return `/* ${state.name.trim() || 'Your Brand'} — typefaces. Open-license faces (SIL OFL), latin subset, self-hosted from ./fonts/. Import once, before or after Drydock's stylesheet. */\n\n${rules.join('\n')}\n`
}

type Leaf = {$type: string; $value: unknown; $extensions?: Record<string, unknown>}
type Node = Leaf | {[k: string]: Node}
const isLeaf = (v: unknown): v is Leaf => !!v && typeof v === 'object' && '$type' in (v as object)

/** "Primary-Hover" / "WhiteFoam" → "primary-hover" / "white-foam" (normalize.mjs's kebab). */
const kebab = (name: string) => name.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/\s+/g, '-').toLowerCase()

function hexToComponents(hex: string) {
    const h = hex.replace('#', '')
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}

/**
 * The brand as a Figma variables file: the Drydock export with every value
 * replaced, alias names re-pointed at the chosen palettes, and Figma's own ids
 * dropped so it imports as a new mode rather than colliding with Drydock's.
 */
function figmaVariables(brand: BrandFile, state: BuilderState) {
    const doc = JSON.parse(JSON.stringify(figmaBase)) as Record<string, Node>
    const walk = (node: Node, path: string[]) => {
        if (isLeaf(node)) {
            const name = path[path.length - 1]!
            const ext = (node.$extensions ?? {}) as Record<string, unknown>
            delete ext['com.figma.variableId']
            const alias = ext['com.figma.aliasData'] as Record<string, unknown> | undefined
            if (path[0] === 'Colors') {
                const entry = brand.colors[kebab(name)]
                if (entry && typeof node.$value === 'object' && node.$value) {
                    const v = node.$value as Record<string, unknown>
                    if (/^#/.test(entry.value)) {
                        v.hex = entry.value
                        v.components = hexToComponents(entry.value)
                    }
                    if (entry.primitiveRef && alias) alias.targetVariableName = figmaName(entry.primitiveRef)
                }
            } else if (path[0] === 'Size' && path[1] === 'Typography' && path[2] === 'Typefaces') {
                node.$value = brand.typography[name.toLowerCase()] ?? node.$value
            } else if (path[0] === 'Size' && path[1] === 'Corners') {
                const c = brand.corners[name]
                if (c !== undefined) {
                    node.$value = typeof c === 'number' ? c : c.value
                    if (state.styles.corners !== 'normal') delete ext['com.figma.aliasData']
                }
            }
            if (Object.keys(ext).length) node.$extensions = ext
            else delete node.$extensions
            return
        }
        // Only descend into objects — a string field at group level would otherwise recurse on its own characters.
        for (const [k, v] of Object.entries(node)) if (v && typeof v === 'object' && !Array.isArray(v)) walk(v as Node, [...path, k])
    }
    for (const [k, v] of Object.entries(doc)) if (v && typeof v === 'object') walk(v, [k])
    return doc
}

function readme(state: BuilderState, slug: string) {
    const c = state.colors
    return `# ${state.name || 'Your Brand'} — a Drydock brand

Built with the Drydock Design System Builder. Everything in this folder describes one brand on top of Drydock: the
components, spacing, type scale and behavior stay Drydock's; the colors, typefaces and corners are yours.

## What's inside

- \`LLM-INSTRUCTIONS.md\` — paste this to your coding agent to install Drydock with this brand in a project, or to import the brand into Figma.
- \`tokens/brand.json\` — the brand in Drydock's token format. Drop it into \`tokens/brands/\` of a Drydock checkout and run \`node build.mjs\`.
- \`tokens/figma-variables.json\` — the same brand as a Figma variables file (W3C design-tokens format), for import into the Drydock Figma library as a new brand mode.
- \`drydock-${slug}.css\` — the generated \`[data-brand="${slug}"][data-theme]\` blocks, ready to load after Drydock's own stylesheet.
- \`tailwind.theme.css\` — Drydock's Tailwind v4 \`@theme\` map (brand-agnostic; included for projects that don't have it yet).
${brandFonts(state).bundled.length ? `- \`fonts.css\` + \`fonts/\` — the open-license typefaces this brand uses (${brandFonts(state).bundled.join(', ')}; SIL Open Font License, latin subset), ready to self-host.\n` : ''}${brandFonts(state).commercial.length ? `- Not included: ${brandFonts(state).commercial.join(', ')} — commercial typefaces. License and self-host them yourself, or swap in an open face, before shipping a paid product.\n` : ''}${state.logo ? '- `logo.svg` — the brand mark you uploaded.\n' : ''}
## The picks

| Role | Palette |
|---|---|
| Primary | ${humanize(c.primary)} |
| Secondary | ${humanize(c.secondary)} |
| Tertiary | ${humanize(c.tertiary)} |
| Splash 1–4 | ${[c.accent1, c.accent2, c.accent3, c.accent4].map(humanize).join(' · ')} |

| Type role | Typeface |
|---|---|
| Display | ${state.type.display}${state.type.displayCaps ? ' (all caps)' : ''} |
| Header | ${state.type.header}${state.type.headerCaps ? ' (all caps)' : ''} |
| Body | ${state.type.body} |
| Accent | ${state.type.accent} |

Starting theme: ${state.custom ? `${state.category} (customized)` : state.category}. Corners: ${state.styles.corners}. Default density: ${state.styles.density}. Preferred shadow style: ${state.styles.shadow}.

Colors derive from Drydock's nautical primitive palettes at the same steps every Drydock brand uses (primary = palette 600, inverted = 300, hover = 700, accent = 100, contrast = 800, themed surfaces 25–200 / 800–975), so hover, contrast, surfaces and transparents all follow automatically.
`
}

function llmInstructions(state: BuilderState, slug: string) {
    const {fonts, bundled, commercial: commercialFaces, drydockOpen} = brandFonts(state)
    return `# Install Drydock with the "${state.name || 'Your Brand'}" brand

You are setting up the Drydock Design System for this project with a custom brand. Follow these steps exactly; ask before deviating.

## 1. Install Drydock

1. Add the Drydock package or vendored copy to the project (React 19, Tailwind v4, Base UI). If the project already uses Drydock, skip to step 2.
2. Make sure the app imports Drydock's stylesheet (\`src/drydock.css\` → it imports \`generated/drydock.css\` and \`generated/tailwind.theme.css\`). If the project is on Tailwind v4 and has no theme map, add \`tailwind.theme.css\` from this folder after Drydock's CSS.

## 2. Add the brand

1. Copy \`drydock-${slug}.css\` into the project and import it AFTER Drydock's stylesheet. It only declares \`[data-brand="${slug}"][data-theme="dark"]\` and \`[data-brand="${slug}"][data-theme="light"]\` blocks (plus the mobile overrides and two text-transform variables); it never overrides another brand.
2. Set the attributes on the root element: \`data-brand="${slug}"\`, \`data-theme="dark"\` or \`"light"\`, and \`data-density="${state.styles.density}"\` (the brand's default; \`tight\` / \`normal\` / \`loose\` are valid). Put \`data-density\` on the same element as \`data-brand\` or below it.
3. Load the typefaces the brand uses: ${fonts.join(', ')}.${bundled.length ? ` Included: copy \`fonts.css\` and the \`fonts/\` folder into the project and import \`fonts.css\` once (it self-hosts ${bundled.join(', ')} — SIL Open Font License, latin subset; add other subsets from fonts.google.com if the product needs them).` : ''}${drydockOpen.length ? ` Drydock's own stylesheet (\`src/drydock.css\`) already declares ${drydockOpen.join(', ')}.` : ''}${commercialFaces.length ? ` COMMERCIAL: ${commercialFaces.join(', ')} — not open-license and not included; the project must buy a license and self-host the files (or swap in an open face) before shipping a paid product.` : ''}
${state.logo ? '4. Use `logo.svg` as the brand mark where Drydock shows a wordmark (TopNav `brand`, NavSideDrawer `brand`, SideNav footer).\n' : ''}
## 3. Use the tokens, never raw values

- Colors, spacing, corners and type come from the \`--dd-*\` custom properties via Tailwind utilities (\`bg-primary-action\`, \`text-text-primary\`, \`px-md\`, \`py-density-md\`, \`rounded-lg\`) or the composite text styles (\`header-lg-semibold\`, \`body-xl\`). Do not hardcode hex, pixel or font values.
- Y-axis padding and gaps use \`density-*\` tokens; X-axis padding uses plain spacing tokens.
- Every interactive element needs a hover state; Drydock components already have them.
- Preferred shadow style for this brand: **${state.styles.shadow}** (\`${state.styles.shadow === 'soft' ? 'primary-shadow-*' : state.styles.shadow === 'paper' ? 'paper-shadow-*' : state.styles.shadow === 'mist' ? 'mist-shadow-*' : 'neu-shadow-*'}\` utilities) — use it for cards and floating surfaces unless a component defines its own.

## 4. Keep the brand in the Drydock pipeline (optional)

If the project vendors the Drydock repo: copy \`tokens/brand.json\` to \`tokens/brands/${slug}.json\`, run \`node build.mjs\`, and \`generated/drydock.css\` will include this brand next to the others. Then \`drydock-${slug}.css\` is no longer needed.

## 5. Figma

To design with this brand in the Drydock Figma library: import \`tokens/figma-variables.json\` with a variables import plugin that reads the W3C design-tokens format, into the brand collection as a new mode named "${state.name || 'Your Brand'}". Color variables alias the NautyPrimColors primitives by name (e.g. "${humanize(state.colors.primary)}/600"), so keep the primitives collection in place. Typefaces and corner values import as plain values.
`
}

/** The whole bundle as a zip Blob plus its file name. Async because the open-license font files are fetched from the site's own assets. */
export async function buildExport(state: BuilderState) {
    const brand = deriveBrand(state)
    const slug = brandSlug(state.name)
    const {css} = buildBrandCss(brand, slug, {display: state.type.displayCaps, header: state.type.headerCaps})
    const entries: ZipEntry[] = [
        {name: 'README.md', data: readme(state, slug)},
        {name: 'LLM-INSTRUCTIONS.md', data: llmInstructions(state, slug)},
        {name: 'tokens/brand.json', data: JSON.stringify(brand, null, 2) + '\n'},
        {name: 'tokens/figma-variables.json', data: JSON.stringify(figmaVariables(brand, state), null, 2) + '\n'},
        {name: `drydock-${slug}.css`, data: `/* ${brand.name} — a Drydock brand. Load after generated/drydock.css. Generated by the Drydock Builder. */\n\n${css}`},
        {name: 'tailwind.theme.css', data: tailwindTheme},
    ]
    if (state.logo) {
        const svg = decodeURIComponent(state.logo.replace(/^data:image\/svg\+xml[^,]*,/, ''))
        entries.push({name: 'logo.svg', data: svg})
    }
    const {bundled} = brandFonts(state)
    if (bundled.length) {
        entries.push({name: 'fonts.css', data: fontsCss(state)})
        for (const name of bundled) {
            for (const {file} of typefaceFiles(name)) {
                const url = FONT_URLS[`./fonts/${file}`]
                if (!url) continue
                const res = await fetch(url)
                if (!res.ok) throw new Error(`Could not read ${file} (${res.status})`)
                entries.push({name: `fonts/${file}`, data: new Uint8Array(await res.arrayBuffer())})
            }
        }
    }
    return {blob: makeZip(entries), fileName: `${slug}-drydock.zip`}
}

export async function downloadExport(state: BuilderState) {
    const {blob, fileName} = await buildExport(state)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
