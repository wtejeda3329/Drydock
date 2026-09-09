import manifest from './fonts/manifest.json'

/**
 * Filter tags. A face carries as many as fit (Bebas Neue is display + condensed + sans), so the filters never
 * pigeonhole anything (Tej, 2026-09-08). Offered as a multi-select dropdown whose rows explain each tag (TAG_INFO).
 */
export type TypefaceTag = 'sans' | 'serif' | 'slab' | 'script' | 'handwritten' | 'display' | 'condensed' | 'rounded' | 'geometric' | 'mono' | 'blackletter' | 'retro'
/**
 * `source`: `google` = Google Fonts, `github` = an OFL family hosted on GitHub (Chomsky) — both self-hosted here as latin
 * woff2. `license`: `commercial` faces ship with Drydock's own brands but need their own license in a paid product;
 * everything else is SIL OFL.
 */
export type Typeface = {name: string; tags: TypefaceTag[]; source: 'drydock' | 'google' | 'github'; license: 'open' | 'commercial'; /** SPDX id of an open face's license. */ licenseId?: 'OFL-1.1' | 'Apache-2.0'; copyright?: string; url?: string}

export const TAG_LABEL: Record<'all' | TypefaceTag, string> = {
    all: 'All',
    sans: 'Sans Serif',
    serif: 'Serif',
    slab: 'Slab Serif',
    script: 'Script',
    handwritten: 'Handwritten',
    display: 'Display',
    condensed: 'Condensed',
    rounded: 'Rounded',
    geometric: 'Geometric',
    mono: 'Monospace',
    blackletter: 'Blackletter',
    retro: 'Retro',
}

/** One line per tag, shown as a tooltip on its row in the filter dropdown. */
export const TAG_INFO: Record<TypefaceTag, string> = {
    sans: 'No serifs, clean strokes. The workhorse for interfaces and body text.',
    serif: 'Small feet on the letters. Editorial, classic, trustworthy.',
    slab: 'Heavy, squared-off serifs. Sturdy, with a little retro in it.',
    script: 'Flowing, connected letters like calligraphy. Best as an accent.',
    handwritten: 'Looks hand-lettered or marker-drawn. Casual and personal.',
    display: 'Drawn for big sizes: headlines and logos, not paragraphs.',
    condensed: 'Narrow letters that fit a lot into little width. Punchy headlines.',
    rounded: 'Softened stroke ends. Friendly and approachable.',
    geometric: 'Built from circles and straight lines. Modern and precise.',
    mono: 'Every character the same width, like code. Technical.',
    blackletter: 'Gothic, medieval letterforms. Bold statements only.',
    retro: 'Evokes a past era: pixels, neon, Art Deco, the sixties.',
}

/** The faces Drydock's own brands ship (@font-face in src/drydock.css, Helvetica from the system). */
const DRYDOCK: Typeface[] = [
    {name: 'Alice', tags: ['serif'], source: 'drydock', license: 'open'},
    {name: 'Charlotte', tags: ['script'], source: 'drydock', license: 'commercial'},
    {name: 'Futura', tags: ['sans', 'geometric'], source: 'drydock', license: 'commercial'},
    {name: 'Hamilton Script', tags: ['script'], source: 'drydock', license: 'commercial'},
    {name: 'Helvetica', tags: ['sans'], source: 'drydock', license: 'commercial'},
    {name: 'IBM 3270 Semi-Condensed', tags: ['mono', 'retro', 'condensed'], source: 'drydock', license: 'open'},
    {name: 'IBM Plex Sans', tags: ['sans'], source: 'drydock', license: 'open'},
    {name: 'Open Sans', tags: ['sans'], source: 'drydock', license: 'open'},
    {name: 'Oxanium', tags: ['sans', 'display'], source: 'drydock', license: 'open'},
    {name: 'Paris Script', tags: ['script'], source: 'drydock', license: 'commercial'},
    {name: 'Raleway', tags: ['sans'], source: 'drydock', license: 'open'},
    {name: 'Refrigerator Deluxe', tags: ['display', 'condensed', 'sans'], source: 'drydock', license: 'commercial'},
    {name: 'Snowbell', tags: ['script', 'handwritten'], source: 'drydock', license: 'commercial'},
    {name: 'Space Grotesk', tags: ['sans', 'geometric'], source: 'drydock', license: 'open'},
]

/** Shown beside every commercial face in the picker and under a field that has one picked. */
export const COMMERCIAL_NOTE = 'Commercial typeface — license it before using it in a paid product.'

/**
 * Plus the open-license library the Builder self-hosts (fonts.css, fonts/manifest.json): Google Fonts families under
 * the SIL OFL, cross-checked against Tej's own font library (2026-09-08: Roboto, Roboto Condensed, Josefin Sans, Oswald,
 * Anonymous Pro, Bebas Neue, Bitter, Zilla Slab and Raleway are open-license faces he also owns), plus Chomsky (OFL, GitHub).
 */
const OPEN: Typeface[] = Object.entries(manifest as Record<string, {tags: TypefaceTag[]; source?: 'github'; url?: string; license?: 'OFL-1.1' | 'Apache-2.0'; copyright?: string}>).map(([name, m]) => ({name, tags: m.tags, source: m.source ?? 'google', license: 'open' as const, licenseId: m.license, copyright: m.copyright, url: m.url}))

export const TYPEFACES: Typeface[] = [...DRYDOCK, ...OPEN].sort((a, b) => a.name.localeCompare(b.name))
export const typefaceOf = (name: string) => TYPEFACES.find((t) => t.name === name)

/** The self-hosted woff2 files of an open-license face (as fonts.css names them); empty for Drydock's own faces. */
export function typefaceFiles(name: string): {weight: string; file: string}[] {
    const m = (manifest as Record<string, {weights: string[]}>)[name]
    if (!m) return []
    const slug = name.replace(/[^A-Za-z0-9]/g, '')
    return m.weights.map((weight) => ({weight, file: `${slug}-${weight}.woff2`}))
}
