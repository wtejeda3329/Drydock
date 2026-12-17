import {useSyncExternalStore} from 'react'
import {CATEGORY_LABEL, PALETTES, brandPalettes} from './derive'
import {recheckLogo} from './logo'
import {typefaceOf} from './typefaces'

/** The Builder's state — what a user picked. Persisted in localStorage; never touches the real brands. */
export type Role = 'primary' | 'secondary' | 'tertiary'
export type Accent = 'accent1' | 'accent2' | 'accent3' | 'accent4'
export type CornerPreset = 'sharp' | 'subtle' | 'normal' | 'round'
export type ShadowPreset = 'soft' | 'paper' | 'mist' | 'neu'
export type Density = 'tight' | 'normal' | 'loose'
export type Category = 'drydock' | 'combjelly' | 'lyfeboat' | 'swaytide' | 'deadbyte' | 'dd-mono-sharp'

export type BuilderState = {
    name: string
    /** The brand the draft started from (its type, corners and spacing base). */
    category: Category
    /** True once any color / type / style pick differs from the starting theme — the picker then reads "Custom". */
    custom: boolean
    /** Uploaded brand mark as a data URL (SVG only). */
    logo: string | null
    colors: Record<Role | Accent, string>
    type: {display: string; header: string; body: string; accent: string; displayCaps: boolean; headerCaps: boolean}
    styles: {density: Density; corners: CornerPreset; shadow: ShadowPreset}
    /** "Add Brand to Site": the custom brand is offered in the site's brand switcher. */
    addedToSite: boolean
    welcomed: boolean
}

export const DEFAULT_STATE: BuilderState = {
    name: '',
    category: 'drydock',
    custom: false,
    logo: null,
    colors: {primary: 'arctic cyan', secondary: 'phthalo green', tertiary: 'rescue orange', accent1: 'mermaid magenta', accent2: 'kraken purple', accent3: 'horizon yellow', accent4: 'oasis yellow'},
    type: {display: 'Refrigerator Deluxe', header: 'Helvetica', body: 'IBM Plex Sans', accent: 'Paris Script', displayCaps: false, headerCaps: false},
    styles: {density: 'normal', corners: 'normal', shadow: 'neu'},
    addedToSite: false,
    welcomed: false,
}

const KEY = 'drydock-builder'

const OPTIONS = {
    density: ['tight', 'normal', 'loose'],
    corners: ['sharp', 'subtle', 'normal', 'round'],
    shadow: ['soft', 'paper', 'mist', 'neu'],
} as const

/** Each stored value kept only if it's one the Builder offers, else the default. */
function picked<T extends Record<string, unknown>>(stored: unknown, fallback: T, ok: (key: keyof T, value: unknown) => boolean): T {
    const from = stored && typeof stored === 'object' ? (stored as Record<string, unknown>) : {}
    return Object.fromEntries(Object.entries(fallback).map(([k, d]) => [k, ok(k, from[k]) ? from[k] : d])) as T
}

/**
 * A stored draft (any age, any shape) filled out to a complete state: a missing field, or one that isn't a choice the
 * Builder offers, falls back to the default. Typefaces and palettes go into the CSS this site injects and the export
 * ships, so only the names on the Builder's lists get there (the security review, 2026-12-17).
 */
export function normalizeState(p: Partial<BuilderState> | null | undefined): BuilderState {
    const q = p && typeof p === 'object' ? p : {}
    const flag = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
    const s: BuilderState = {
        name: typeof q.name === 'string' ? q.name : DEFAULT_STATE.name,
        category: typeof q.category === 'string' && Object.hasOwn(CATEGORY_LABEL, q.category) ? q.category : DEFAULT_STATE.category,
        custom: flag(q.custom, DEFAULT_STATE.custom),
        colors: picked(q.colors, DEFAULT_STATE.colors, (_, v) => typeof v === 'string' && PALETTES.includes(v)),
        type: picked(q.type, DEFAULT_STATE.type, (k, v) => (k === 'displayCaps' || k === 'headerCaps' ? typeof v === 'boolean' : typeof v === 'string' && !!typefaceOf(v))),
        styles: picked(q.styles, DEFAULT_STATE.styles, (k, v) => (OPTIONS[k] as readonly unknown[]).includes(v)),
        addedToSite: flag(q.addedToSite, DEFAULT_STATE.addedToSite),
        welcomed: flag(q.welcomed, DEFAULT_STATE.welcomed),
        // Stored marks are cleaned again on the way in: one saved before the 2026-12-17 sanitizer (or written into
        // localStorage by hand) would otherwise be rendered as it is.
        logo: recheckLogo(q.logo),
    }
    // An untouched draft's primary is its starting brand's. Before 2026-12-11 a DeadByte or Mono Sharp start was stored
    // with Arctic Cyan there (their black / white primary was misread), which would now re-point the whole primary to cyan.
    if (!s.custom && s.category in CATEGORY_LABEL) s.colors.primary = brandPalettes(s.category).primary
    return s
}

function load(): BuilderState {
    try {
        const raw = localStorage.getItem(KEY)
        return raw ? normalizeState(JSON.parse(raw) as Partial<BuilderState>) : DEFAULT_STATE
    } catch {
        return DEFAULT_STATE
    }
}

let state: BuilderState = load()
const listeners = new Set<() => void>()

export function getBuilderState() {
    return state
}

export function setBuilderState(patch: Partial<BuilderState> | ((s: BuilderState) => BuilderState)) {
    state = typeof patch === 'function' ? patch(state) : {...state, ...patch}
    try {
        localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
        /* private mode — the draft just doesn't persist */
    }
    listeners.forEach((l) => l())
}

export function subscribeBuilder(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
}

/** Read + write the Builder draft from anywhere (the page, the site header). */
export function useBuilder() {
    const s = useSyncExternalStore(subscribeBuilder, getBuilderState, getBuilderState)
    return [s, setBuilderState] as const
}

/** `slug` for file names and the data-brand key of an exported brand. */
export function brandSlug(name: string) {
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    return slug || 'my-brand'
}
