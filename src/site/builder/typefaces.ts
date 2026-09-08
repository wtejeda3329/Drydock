import manifest from './fonts/manifest.json'

export type TypefaceCategory = 'sans' | 'serif' | 'slab' | 'script' | 'other'
export type Typeface = {name: string; category: TypefaceCategory; source: 'drydock' | 'google'}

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

/** Plus the open-license library the Builder self-hosts (fonts.css, fonts/manifest.json). */
const GOOGLE: Typeface[] = Object.entries(manifest as Record<string, {category: TypefaceCategory}>).map(([name, m]) => ({name, category: m.category, source: 'google'}))

export const TYPEFACES: Typeface[] = [...DRYDOCK, ...GOOGLE].sort((a, b) => a.name.localeCompare(b.name))
export const typefaceOf = (name: string) => TYPEFACES.find((t) => t.name === name)
