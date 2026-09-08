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
type ColorEntry = {value: string; primitiveRef?: string; brandRef?: string; composed?: unknown}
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

/** The three action colours of a starting brand in the current theme (dark themes use the inverted values), for the picker's swatch bars. */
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

/** Which colour role a brand colour key belongs to, by its name. Splash checks run first ("splash-1" before "primary"). */
function roleOf(key: string): keyof BuilderState['colors'] | null {
    for (const n of [1, 2, 3, 4]) if (key.includes(`splash-${n}`)) return `accent${n}` as keyof BuilderState['colors']
    if (key.includes('primary')) return 'primary'
    if (key.includes('secondary')) return 'secondary'
    if (key.includes('tertiary')) return 'tertiary'
    return null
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
 * every colour that belongs to a role re-pointed at the chosen palette at the
 * same step, the typefaces swapped, and the corner preset applied. Nothing
 * here touches the real brand files.
 */
export function deriveBrand(state: BuilderState): BrandFile {
    const base = BASES[state.category]
    const brand = JSON.parse(JSON.stringify(base)) as BrandFile
    brand.name = state.name.trim() || 'Your Brand'
    for (const [key, entry] of Object.entries(brand.colors)) {
        if (!entry.primitiveRef) continue
        const role = roleOf(key)
        if (!role) continue
        const [, step] = entry.primitiveRef.split('.')
        const palette = state.colors[role]
        const value = PRIMITIVES[palette]?.[step!]
        if (!value) continue
        entry.primitiveRef = `${palette}.${step}`
        entry.value = value
    }
    // The stroke and themed shadow follow the primary (as in every real brand file).
    if (brand.colors.stroke) brand.colors.stroke.value = brand.colors.primary!.value
    if (brand.colors['stroke-inverted']) brand.colors['stroke-inverted']!.value = brand.colors['primary-inverted']!.value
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
