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
type ColorRef = {primitiveRef?: string; brandRef?: string; value?: string}
type ColorEntry = {value: string; primitiveRef?: string; brandRef?: string; composed?: {color?: ColorRef; opacity?: unknown}}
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


type ColorRole = keyof BuilderState['colors']
/** Each role's own ink in a brand file. */
const ROLE_INK: Record<ColorRole, string> = {primary: 'primary', secondary: 'secondary', tertiary: 'tertiary', accent1: 'splash-1', accent2: 'splash-2', accent3: 'splash-3', accent4: 'splash-4'}

/**
 * The palette a starting brand gives a role: its ink's primitive, or the first of the role's other colours that names
 * one. DeadByte's and Mono Sharp's primary ink is an alias of black / white (`brandRef`, no primitive), and their
 * primary-hover, -accent and -contrast are Abyssal Grey, so their primary reads as Abyssal Grey (it used to fall back
 * to Arctic Cyan, and an untouched DeadByte start came out with cyan hovers and accents).
 */
function startPalette(category: Category, role: ColorRole, fallback: string) {
    const c = BASES[category].colors
    const ink = ROLE_INK[role]
    for (const key of [ink, `${ink}-inverted`, ...Object.keys(c).filter((k) => roleOf(k) === role)]) {
        const palette = c[key]?.primitiveRef?.split('.')[0]
        if (palette && palette !== 'bw') return palette
    }
    return fallback
}

/** The palettes a starting brand's roles point at, read from its token file. */
export function brandPalettes(category: Category): BuilderState['colors'] {
    return {
        primary: startPalette(category, 'primary', 'arctic cyan'),
        secondary: startPalette(category, 'secondary', 'phthalo green'),
        tertiary: startPalette(category, 'tertiary', 'rescue orange'),
        accent1: startPalette(category, 'accent1', 'mermaid magenta'),
        accent2: startPalette(category, 'accent2', 'kraken purple'),
        accent3: startPalette(category, 'accent3', 'horizon yellow'),
        accent4: startPalette(category, 'accent4', 'oasis yellow'),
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
/** "arctic cyan.600" → "Arctic Cyan/600", "bw.white" → "B&W/White" (the Figma variable name). */
const figmaName = (ref: string) => {
    const [pal, step] = ref.split('.')
    return pal === 'bw' ? `B&W/${humanize(step!)}` : `${humanize(pal!)}/${step}`
}

/** Which color role a brand color key belongs to, by its name. Splash checks run first ("splash-1" before "primary"). */
function roleOf(key: string): ColorRole | null {
    for (const n of [1, 2, 3, 4]) if (key.includes(`splash-${n}`)) return `accent${n}` as ColorRole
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
        delete entry.brandRef
        entry.value = value
    }
    const stepOf = (key: string) => brand.colors[key]?.primitiveRef?.split('.')[1]
    // DeadByte's and Mono Sharp's primary ink is black / white (an alias, no primitive). While that role keeps the start's
    // palette, every one of its colours stays exactly as the brand file has it; once it moves to another palette, its
    // inks start from Drydock's steps (they have none of their own) and step to a legible one like every other ink.
    const start = brandPalettes(state.category)
    const aliased = (role: ColorRole) => !base.colors[ROLE_INK[role]]?.primitiveRef
    const keep = (role: ColorRole) => aliased(role) && state.colors[role] === start[role]
    const startStep = (key: string) => {
        const role = roleOf(key)
        return (role && aliased(role) ? BASES.drydock : base).colors[key]?.primitiveRef?.split('.')[1]
    }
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
    const inks = Object.entries(brand.colors).filter(([key]) => INK_KEY.test(key) && !keep(roleOf(key)!) && startStep(key)).sort(([a], [b]) => Number(HOVER_KEY.test(a)) - Number(HOVER_KEY.test(b)))
    const baseSteps = Object.fromEntries(inks.map(([key]) => [key, startStep(key)!]))
    for (const [key, entry] of inks) {
        const role = roleOf(key)!
        const palette = state.colors[role]
        const step = baseSteps[key]!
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
        if (!role || keep(role)) continue
        repoint(entry, state.colors[role], entry.primitiveRef.split('.')[1]!)
    }
    // The stroke and themed shadow follow the primary (as in every real brand file). ★ The resolver reads a colour's
    // REFERENCE before its value (`primitiveRef` on a plain colour, `composed.color.*Ref` on a composed one), so the
    // stroke takes the primary's reference, not just its value: setting the value alone left every custom brand's
    // inputs, dropdowns and cards outlined in the STARTING brand's colour (Tej spotted it 2026-09-10 on a Drydock start,
    // whose stroke is composed; CombJelly's, Lyfeboat's and Swaytide's are plain, and kept it until 2026-12-11).
    const followPrimary = (strokeKey: string, primaryKey: string) => {
        const stroke = brand.colors[strokeKey], primary = brand.colors[primaryKey]
        if (!stroke || !primary) return
        const ref: ColorRef = primary.primitiveRef ? {primitiveRef: primary.primitiveRef} : primary.brandRef ? {brandRef: primary.brandRef} : {value: primary.value}
        stroke.value = primary.value
        if (stroke.composed) {
            stroke.composed.color = ref
        } else {
            delete stroke.primitiveRef
            delete stroke.brandRef
            if (ref.primitiveRef) stroke.primitiveRef = ref.primitiveRef
            if (ref.brandRef) stroke.brandRef = ref.brandRef
        }
    }
    if (!keep('primary')) {
        followPrimary('stroke', 'primary')
        followPrimary('stroke-inverted', 'primary-inverted')
        if (brand.colors['shadow-color'] && brand.colors['primary-hover']) {
            const {r, g, b} = parseColor(brand.colors['primary-hover']!.value)
            brand.colors['shadow-color']!.value = `rgba(${r}, ${g}, ${b}, 0.06)`
        }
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

/**
 * ★ The stroke trap (see `followPrimary`), checked: for every starting brand, untouched and with its primary moved to
 * every other palette, the derived `stroke-primary`, `stroke-subtle` and `invisistroke` must be the colour of
 * `primary-action` in both themes; and a start whose primary ink is black / white (DeadByte, Mono Sharp) must, left
 * untouched, keep every primary colour as its brand file has it. Returns what is wrong, as sentences; the site's dev
 * build logs them to the console (CustomBrandStyle), where the Playwright sweeps fail on them.
 */
export function checkDerivedBrands(): string[] {
    const problems: string[] = []
    const themes = {light: themeLight, dark: themeDark} as unknown as Record<'light' | 'dark', Record<string, Record<string, unknown>>>
    const rgb = (css: string | null) => {
        if (!css) return 'none'
        const {r, g, b} = parseColor(css)
        return `${r},${g},${b}`
    }
    for (const category of Object.keys(BASES) as Category[]) {
        const start = startingTheme(category)
        if (start.colors.primary === 'arctic cyan' && category !== 'drydock') problems.push(`${CATEGORY_LABEL[category]} starts on Arctic Cyan: its primary palette was not read from its brand file`)
        for (const primary of PALETTES) {
            const state: BuilderState = {name: 'Check', logo: null, addedToSite: false, welcomed: true, ...start, custom: primary !== start.colors.primary, colors: {...start.colors, primary}}
            const brand = deriveBrand(state)
            const tokens = {primitiveColors: PRIMITIVES, primitiveNumbers: primitiveNumbers as Record<string, Record<string, number>>, brands: {check: brand}, breakpoints: {desktop: bpDesktop, mobile: bpMobile}, densities: {tight: densityTight, normal: densityNormal, loose: densityLoose}, themes}
            const R = createResolver(tokens)
            for (const [themeName, theme] of Object.entries(themes)) {
                const token = (section: string, key: string) => R.resolveSemanticToken(theme[section]![key], section, key, brand, theme)
                const action = rgb(token('themed', 'primary-action'))
                for (const key of ['stroke-primary', 'stroke-subtle', 'invisistroke']) {
                    const stroke = rgb(token('stroke', key))
                    if (stroke !== action) problems.push(`${CATEGORY_LABEL[category]} + ${humanize(primary)}, ${themeName}: ${key} is rgb(${stroke}), primary-action is rgb(${action})`)
                }
            }
            if (!state.custom && !BASES[category].colors.primary?.primitiveRef) {
                for (const [key, entry] of Object.entries(BASES[category].colors)) {
                    if (roleOf(key) !== 'primary' && !key.startsWith('stroke') && !key.startsWith('shadow-color')) continue
                    if (JSON.stringify(brand.colors[key]) !== JSON.stringify(entry)) problems.push(`${CATEGORY_LABEL[category]} untouched: ${key} is ${JSON.stringify(brand.colors[key])}, its brand file says ${JSON.stringify(entry)}`)
                }
            }
        }
    }
    return problems
}

/** The palette a role currently points at, for the example page's ramps. */
export function paletteSteps(palette: string) {
    return Object.entries(PRIMITIVES[palette] ?? {})
}

export {figmaName}
