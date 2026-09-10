import primitiveColors from '../../../tokens/primitives/colors.json'
import primitiveNumbers from '../../../tokens/primitives/numbers.json'
import brandDrydock from '../../../tokens/brands/drydock.json'
import brandCombjelly from '../../../tokens/brands/combjelly.json'
import brandLyfeboat from '../../../tokens/brands/lyfeboat.json'
import brandSwaytide from '../../../tokens/brands/swaytide.json'
import brandDeadbyte from '../../../tokens/brands/deadbyte.json'
import brandMonoSharp from '../../../tokens/brands/dd-mono-sharp.json'
import bpDesktop from '../../../tokens/breakpoints/desktop.json'
import bpMobile from '../../../tokens/breakpoints/mobile.json'
import densityTight from '../../../tokens/density/tight.json'
import densityNormal from '../../../tokens/density/normal.json'
import densityLoose from '../../../tokens/density/loose.json'
import themeDark from '../../../tokens/themes/dark.json'
import themeLight from '../../../tokens/themes/light.json'
import {createResolver, parseColor} from '../../../drydock-tokens-core.mjs'
import {brandBlocksCss} from '../../../drydock-css.mjs'
import type {BuilderState, Category, CornerPreset} from './store'

/* ── token file shapes (the parts the Builder rewrites) ─────────────── */
type ColorEntry = {value: string; primitiveRef?: string; brandRef?: string; composed?: {color?: {primitiveRef?: string; value?: string}; opacity?: unknown}}
type Scale = Record<string, {value: number; breakpointRef?: string} | number>
export type BrandFile = {
    name: string
    colors: Record<string, ColorEntry>
    typography: Record<string, string>
    corners: Scale
    [group: string]: unknown
}

const PRIMITIVES = primitiveColors as Record<string, Record<string, string>>
export const PALETTES = Object.keys(PRIMITIVES).filter((k) => k !== 'bw')

const BASES: Record<Category, BrandFile> = {
    drydock: brandDrydock as unknown as BrandFile,
    combjelly: brandCombjelly as unknown as BrandFile,
    lyfeboat: brandLyfeboat as unknown as BrandFile,
    swaytide: brandSwaytide as unknown as BrandFile,
    deadbyte: brandDeadbyte as unknown as BrandFile,
    'dd-mono-sharp': brandMonoSharp as unknown as BrandFile,
}

export const CATEGORY_LABEL: Record<Category, string> = {
    drydock: 'Drydock Default',
    combjelly: 'CombJelly',
    lyfeboat: 'Lyfeboat',
    swaytide: 'Swaytide',
    deadbyte: 'DeadByte',
    'dd-mono-sharp': 'Mono Sharp',
}


/** The palettes a starting brand's roles point at, read from its token file. */
export function brandPalettes(category: Category): BuilderState['colors'] {
    const c = BASES[category].colors
    const pal = (key: string, fallback: string) => c[key]?.primitiveRef?.split('.')[0] ?? fallback
    return {
        primary: pal('primary', 'arctic cyan'),
        secondary: pal('secondary', 'phthalo green'),
        tertiary: pal('tertiary', 'rescue orange'),
        accent1: pal('splash-1', 'mermaid magenta'),
        accent2: pal('splash-2', 'kraken purple'),
        accent3: pal('splash-3', 'horizon yellow'),
        accent4: pal('splash-4', 'oasis yellow'),
    }
}

/** The three action colors of a starting brand in the current theme (dark themes use the inverted values), for the picker's swatch bars. */
export function brandInks(category: Category, theme: 'dark' | 'light') {
    const c = BASES[category].colors
    const ink = (key: string) => (theme === 'dark' ? c[`${key}-inverted`]?.value : undefined) ?? c[key]?.value ?? '#888'
    return [ink('primary'), ink('secondary'), ink('tertiary')]
}

/** Everything a starting theme sets — name and logo are the user's and stay. */
export function startingTheme(category: Category): Pick<BuilderState, 'category' | 'custom' | 'colors' | 'type' | 'styles'> {
    const t = BASES[category].typography
    return {
        category,
        custom: false,
        colors: brandPalettes(category),
        type: {display: t.display ?? 'Refrigerator Deluxe', header: t.header ?? 'Helvetica', body: t.body ?? 'IBM Plex Sans', accent: t.accent ?? 'Paris Script', displayCaps: false, headerCaps: false},
        styles: {density: 'normal', corners: 'normal', shadow: 'neu'},
    }
}

export const humanize = (palette: string) => palette.replace(/\b\w/g, (c) => c.toUpperCase())
/** "arctic cyan.600" → "Arctic Cyan/600" (the Figma variable name). */
const figmaName = (ref: string) => {
    const [pal, step] = ref.split('.')
    return `${pal === 'bw' ? 'B&W' : humanize(pal!)}/${step}`
}

/** Which color role a brand color key belongs to, by its name. Splash checks run first ("splash-1" before "primary"). */
function roleOf(key: string): keyof BuilderState['colors'] | null {
    for (const n of [1, 2, 3, 4]) if (key.includes(`splash-${n}`)) return `accent${n}` as keyof BuilderState['colors']
    if (key.includes('primary')) return 'primary'
    if (key.includes('secondary')) return 'secondary'
    if (key.includes('tertiary')) return 'tertiary'
    return null
}

/* ── Legible steps ───────────────────────────────────────────────────
 * Every ink of a user brand has to read (Tej, 2026-09-09: the real brands stay
 * as designed in Figma, "what's important is that user brands are gonna get
 * the proper accessibility"). Palettes differ wildly in lightness at the same
 * step (arctic cyan.600 is a bright cyan, bioluminescent blue.600 a deep
 * navy), so each ink starts at the starting brand's step and moves — dark-theme
 * inks (`-inverted`) lighter, light-theme inks darker — until it clears the
 * floor against that theme's surface-elevation-4: AA 4.5:1 for the action
 * inks (they are text: links, labels, tertiary buttons), 3:1 for the splash
 * accents (WCAG non-text contrast; they carry charts and tags, not copy).
 * Inks the starting brand already made legible keep their step, so a Drydock
 * start looks like Drydock in dark mode; its light inks (2–4:1 by design)
 * step darker here and only here — the real brand files are never touched.
 */
const STEPS = ['25', '50', '75', '100', '200', '300', '400', '500', '600', '700', '800', '900', '925', '950', '975']
const INK_KEY = /^(primary|secondary|tertiary)(-hover)?(-inverted)?$|^splash-[1-4](-inverted)?$/
const HOVER_KEY = /^(primary|secondary|tertiary)-hover(-inverted)?$/
const AA = 4.5
/** WCAG 1.4.11 non-text contrast — the floor for splash accents, which paint graphics rather than copy. */
const GRAPHIC = 3
const SPLASH_KEY = /^splash-[1-4](-inverted)?$/
const DARK_BG = PRIMITIVES['abyssal grey']!['900']! // dark surface-elevation-4
const LIGHT_BG = PRIMITIVES['abyssal grey']!['100']! // light surface-elevation-4

function luminance(hex: string) {
    const c = hex.replace('#', '')
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
export function contrast(a: string, b: string) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi! + 0.05) / (lo! + 0.05)
}

/** The step of `palette` that keeps `step`'s intent but reads against the theme's surfaces (see above). */
export function legibleStep(palette: string, step: string, inverted: boolean, floor: number = AA): string {
    const steps = PRIMITIVES[palette]
    if (!steps) return step
    const bg = inverted ? DARK_BG : LIGHT_BG
    const dir = inverted ? -1 : 1 // dark inks go lighter, light inks darker
    let i = STEPS.indexOf(step)
    if (i < 0) return step
    while (i + dir >= 0 && i + dir < STEPS.length && steps[STEPS[i]!] && contrast(steps[STEPS[i]!]!, bg) < floor) i += dir
    return STEPS[i]!
}

const CORNER_SOURCE: Record<Exclude<CornerPreset, 'normal'>, (base: BrandFile) => Scale> = {
    sharp: () => BASES['dd-mono-sharp'].corners,
    subtle: () => BASES.combjelly.corners,
    round: () => {
        const out: Scale = {}
        for (const [k, v] of Object.entries(BASES.drydock.corners)) {
            const n = typeof v === 'number' ? v : v.value
            out[k] = {value: k.includes('pill') || k === 'sharp' || k === 'button-sharp' ? n : Math.round((n * 1.25) / 4) * 4}
        }
        return out
    },
}

/**
 * The user's brand as a Drydock brand file: the starting brand's file with
 * every color that belongs to a role re-pointed at the chosen palette — at
 * the same step for surfaces, accents and contrasts, at a legible step for
 * the inks (see `legibleStep`; hovers keep their offset from the ink) — the
 * typefaces swapped, and the corner preset applied. Nothing here touches the
 * real brand files.
 */
export function deriveBrand(state: BuilderState): BrandFile {
    const base = BASES[state.category]
    const brand = JSON.parse(JSON.stringify(base)) as BrandFile
    brand.name = state.name.trim() || 'Your Brand'
    const repoint = (entry: ColorEntry, palette: string, step: string) => {
        const value = PRIMITIVES[palette]?.[step]
        if (!value) return
        entry.primitiveRef = `${palette}.${step}`
        entry.value = value
    }
    const stepOf = (key: string) => brand.colors[key]?.primitiveRef?.split('.')[1]
    // A re-pointed ink may land far lighter or darker than the starting brand's, so its label colour (text-on-*, black-sea
    // or white-foam) is re-chosen by contrast instead of inherited — a button label must still read.
    const relabel = (inkKey: string, ink: string) => {
        const label = brand.colors[`text-on-${inkKey}`]
        if (!label) return
        const white = brand.colors['white-foam']?.value ?? '#FFFFFF'
        const black = brand.colors['black-sea']?.value ?? '#0B0C0E'
        const useWhite = contrast(white, ink) >= contrast(black, ink)
        label.value = useWhite ? white : black
        label.brandRef = useWhite ? 'white-foam' : 'black-sea'
    }
    // Inks first (hovers need the ink's new step), then everything else at the same step.
    const inks = Object.entries(brand.colors).filter(([key, entry]) => entry.primitiveRef && INK_KEY.test(key)).sort(([a], [b]) => Number(HOVER_KEY.test(a)) - Number(HOVER_KEY.test(b)))
    const baseSteps = Object.fromEntries(inks.map(([key]) => [key, stepOf(key)!]))
    for (const [key, entry] of inks) {
        const role = roleOf(key)!
        const palette = state.colors[role]
        const step = entry.primitiveRef!.split('.')[1] as string
        if (HOVER_KEY.test(key)) {
            const inkKey = key.replace('-hover', '')
            const inkStep = stepOf(inkKey)
            const baseInk = baseSteps[inkKey]
            if (inkStep && baseInk && STEPS.includes(inkStep)) {
                // Keep the hover's offset from its ink (drydock: hover = one step darker, dark-theme hover = one lighter), never landing on the ink.
                const offset = STEPS.indexOf(step) - STEPS.indexOf(baseInk) || 1
                const i = Math.min(STEPS.length - 1, Math.max(0, STEPS.indexOf(inkStep) + offset))
                repoint(entry, palette, STEPS[i]!)
                continue
            }
        }
        repoint(entry, palette, legibleStep(palette, step, key.endsWith('-inverted'), SPLASH_KEY.test(key) ? GRAPHIC : AA))
        relabel(key, entry.value)
    }
    for (const [key, entry] of Object.entries(brand.colors)) {
        if (!entry.primitiveRef || INK_KEY.test(key)) continue
        const role = roleOf(key)
        if (!role) continue
        repoint(entry, state.colors[role], entry.primitiveRef.split('.')[1]!)
    }
    // The stroke and themed shadow follow the primary (as in every real brand file). ★ `stroke` is a COMPOSED colour
    // (a primitive × 100 % opacity), and the resolver reads `composed.color.primitiveRef` before it ever looks at
    // `value` — so re-pointing that ref is what actually moves the stroke; setting the value alone left every custom
    // brand's inputs, dropdowns and cards outlined in the STARTING brand's colour (Tej spotted it 2026-09-10).
    const followPrimary = (strokeKey: string, primaryKey: string) => {
        const stroke = brand.colors[strokeKey], primary = brand.colors[primaryKey]
        if (!stroke || !primary) return
        stroke.value = primary.value
        if (stroke.composed?.color) {
            if (primary.primitiveRef) stroke.composed.color.primitiveRef = primary.primitiveRef
            else delete stroke.composed.color.primitiveRef
            stroke.composed.color.value = primary.value
        }
    }
    followPrimary('stroke', 'primary')
    followPrimary('stroke-inverted', 'primary-inverted')
    if (brand.colors['shadow-color'] && brand.colors['primary-hover']) {
        const {r, g, b} = parseColor(brand.colors['primary-hover']!.value)
        brand.colors['shadow-color']!.value = `rgba(${r}, ${g}, ${b}, 0.06)`
    }
    brand.typography = {display: state.type.display, header: state.type.header, body: state.type.body, accent: state.type.accent}
    if (state.styles.corners !== 'normal') {
        const src = CORNER_SOURCE[state.styles.corners](base)
        const out: Scale = {}
        for (const k of Object.keys(brand.corners)) {
            const v = src[k] ?? brand.corners[k]!
            out[k] = {value: typeof v === 'number' ? v : v.value}
        }
        brand.corners = out
    }
    return brand
}

/** The `[data-brand="<key>"][data-theme]` CSS for a derived brand, from the same builder that writes generated/drydock.css. */
export function buildBrandCss(brand: BrandFile, key: string, caps: {display: boolean; header: boolean}) {
    const tokens = {
        primitiveColors: PRIMITIVES,
        primitiveNumbers: primitiveNumbers as Record<string, Record<string, number>>,
        brands: {[key]: brand},
        breakpoints: {desktop: bpDesktop, mobile: bpMobile},
        densities: {tight: densityTight, normal: densityNormal, loose: densityLoose},
        themes: {dark: themeDark, light: themeLight},
    }
    const R = createResolver(tokens)
    let css = brandBlocksCss(tokens, R, [key], ['dark', 'light'])
    css += `[data-brand="${key}"] {\n  --dd-transform-display: ${caps.display ? 'uppercase' : 'none'};\n  --dd-transform-header: ${caps.header ? 'uppercase' : 'none'};\n}\n`
    return {css, warnings: R.warnings}
}

/** The palette a role currently points at, for the example page's ramps. */
export function paletteSteps(palette: string) {
    return Object.entries(PRIMITIVES[palette] ?? {})
}

export {figmaName}
