import manifest from './fonts/manifest.json'

/**
 * Filter tags. A face carries as many as fit (Bebas Neue is display + condensed + sans), so the quick filters never
 * pigeonhole anything (Tej, 2026-09-08). The set mirrors Tej's own font library folders plus the shape words designers
 * reach for; the rarest two (rounded, blackletter) were dropped to keep the chip row readable — blackletter reads as display.
 */
export type TypefaceTag = 'sans' | 'serif' | 'slab' | 'script' | 'handwritten' | 'display' | 'condensed' | 'geometric' | 'mono' | 'retro'
/**
 * `source`: `google` = Google Fonts, `github` = an OFL family hosted on GitHub (Chomsky) — both self-hosted here as latin
 * woff2. `license`: `commercial` faces ship with Drydock's own brands but need their own license in a paid product;
 * everything else is SIL OFL.
 */
export type Typeface = {name: string; tags: TypefaceTag[]; source: 'drydock' | 'google' | 'github'; license: 'open' | 'commercial'; url?: string}

export const TAG_LABEL: Record<'all' | TypefaceTag, string> = {
    all: 'All',
    sans: 'Sans Serif',
    serif: 'Serif',
    slab: 'Slab Serif',
    script: 'Script',
    handwritten: 'Handwritten',
    display: 'Display',
    condensed: 'Condensed',
    geometric: 'Geometric',
    mono: 'Monospace',
    retro: 'Retro',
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
const OPEN: Typeface[] = Object.entries(manifest as Record<string, {tags: TypefaceTag[]; source?: 'github'; url?: string}>).map(([name, m]) => ({name, tags: m.tags, source: m.source ?? 'google', license: 'open' as const, url: m.url}))

export const TYPEFACES: Typeface[] = [...DRYDOCK, ...OPEN].sort((a, b) => a.name.localeCompare(b.name))
export const typefaceOf = (name: string) => TYPEFACES.find((t) => t.name === name)
