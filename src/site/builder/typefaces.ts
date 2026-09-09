import manifest from './fonts/manifest.json'

export type TypefaceCategory = 'sans' | 'serif' | 'slab' | 'script' | 'other'
/** `google` = Google Fonts; `github` = an OFL family hosted on GitHub (Chomsky); both self-hosted here as latin woff2. */
export type Typeface = {name: string; category: TypefaceCategory; source: 'drydock' | 'google' | 'github'; url?: string}

export const CATEGORY_LABEL: Record<'all' | TypefaceCategory, string> = {all: 'All', sans: 'Sans Serif', serif: 'Serif', slab: 'Slab Serif', script: 'Script', other: 'Other'}

/** The faces Drydock's own brands ship (@font-face in src/drydock.css, Helvetica from the system). */
const DRYDOCK: Typeface[] = [
    {name: 'Alice', category: 'serif', source: 'drydock'},
    {name: 'Charlotte', category: 'script', source: 'drydock'},
    {name: 'Futura', category: 'sans', source: 'drydock'},
    {name: 'Hamilton Script', category: 'script', source: 'drydock'},
    {name: 'Helvetica', category: 'sans', source: 'drydock'},
    {name: 'IBM 3270 Semi-Condensed', category: 'other', source: 'drydock'},
    {name: 'IBM Plex Sans', category: 'sans', source: 'drydock'},
    {name: 'Open Sans', category: 'sans', source: 'drydock'},
    {name: 'Oxanium', category: 'other', source: 'drydock'},
    {name: 'Paris Script', category: 'script', source: 'drydock'},
    {name: 'Raleway', category: 'sans', source: 'drydock'},
    {name: 'Refrigerator Deluxe', category: 'other', source: 'drydock'},
    {name: 'Snowbell', category: 'other', source: 'drydock'},
    {name: 'Space Grotesk', category: 'sans', source: 'drydock'},
]

/**
 * Plus the open-license library the Builder self-hosts (fonts.css, fonts/manifest.json): Google Fonts families under
 * the SIL OFL, cross-checked against Tej's own font library (2026-09-08: Roboto, Roboto Condensed, Josefin Sans, Oswald,
 * Anonymous Pro, Bebas Neue, Bitter, Zilla Slab and Raleway are open-license faces he also owns), plus Chomsky (OFL, GitHub).
 */
const OPEN: Typeface[] = Object.entries(manifest as Record<string, {category: TypefaceCategory; source?: 'github'; url?: string}>).map(([name, m]) => ({name, category: m.category, source: m.source ?? 'google', url: m.url}))

export const TYPEFACES: Typeface[] = [...DRYDOCK, ...OPEN].sort((a, b) => a.name.localeCompare(b.name))
export const typefaceOf = (name: string) => TYPEFACES.find((t) => t.name === name)
