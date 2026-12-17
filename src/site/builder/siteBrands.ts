import {useSyncExternalStore} from 'react'
import {BRANDS} from '../brands'
import {brandSlug, normalizeState, type BuilderState} from './store'

/**
 * Which of Drydock's brands this browser shows in the site's brand switcher.
 * Local to this browser only (localStorage) — it never touches anyone else's
 * view or the brands themselves. At least one brand always stays.
 */
const KEY = 'drydock-site-brands'
type SiteBrand = (typeof BRANDS)[number]

function load(): SiteBrand[] {
    try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return [...BRANDS]
        const list = (JSON.parse(raw) as string[]).filter((b): b is SiteBrand => (BRANDS as readonly string[]).includes(b))
        return list.length ? BRANDS.filter((b) => list.includes(b)) : [...BRANDS]
    } catch {
        return [...BRANDS]
    }
}

let enabled: SiteBrand[] = load()
const listeners = new Set<() => void>()
const get = () => enabled

function set(next: SiteBrand[]) {
    enabled = BRANDS.filter((b) => next.includes(b))
    try {
        localStorage.setItem(KEY, JSON.stringify(enabled))
    } catch {
        /* private mode */
    }
    listeners.forEach((l) => l())
}

export function useSiteBrands() {
    return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), get, get)
}
export const removeSiteBrand = (b: SiteBrand) => set(enabled.filter((x) => x !== b))
export const restoreSiteBrands = () => set([...BRANDS])
export const getSiteBrands = get

/* ── Saved custom brands ─────────────────────────────────────────────────
 * "Save and Add Another" snapshots the Builder draft here so it keeps its place
 * in the switcher (under its own `data-brand`) while the Builder starts fresh.
 * Same rules: this browser only, removable, never the real brands.
 */
export type SavedBrand = {id: `saved-${string}`; name: string; state: BuilderState}
const SAVED_KEY = 'drydock-site-saved-brands'
/** What saveBrand() makes (`saved-` + a brandSlug): anything else in storage is dropped, since the id goes into a `[data-brand="…"]` selector. */
const SAVED_ID = /^saved-[a-z0-9-]+$/

function loadSaved(): SavedBrand[] {
    try {
        const raw = localStorage.getItem(SAVED_KEY)
        const list = raw ? (JSON.parse(raw) as SavedBrand[]) : []
        // Fill each snapshot out against the current defaults so an older or hand-edited entry can never break the site.
        return Array.isArray(list) ? list.filter((b) => typeof b?.id === 'string' && SAVED_ID.test(b.id) && b.state).map((b) => ({...b, name: String(b.name ?? 'Custom brand'), state: normalizeState(b.state)})) : []
    } catch {
        return []
    }
}

let saved: SavedBrand[] = loadSaved()
const savedListeners = new Set<() => void>()
const getSaved = () => saved

function setSaved(next: SavedBrand[]) {
    saved = next
    try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(saved))
    } catch {
        /* private mode */
    }
    savedListeners.forEach((l) => l())
}

export function useSavedBrands() {
    return useSyncExternalStore((l) => (savedListeners.add(l), () => savedListeners.delete(l)), getSaved, getSaved)
}
export const getSavedBrands = getSaved
export const isSavedBrand = (b: string): b is SavedBrand['id'] => SAVED_ID.test(b)

/** Snapshot the draft under a unique id; the name falls back to "Custom brand N". */
export function saveBrand(state: BuilderState): SavedBrand {
    const name = state.name.trim() || `Custom brand ${saved.length + 1}`
    const base = brandSlug(name) || 'brand'
    let id: SavedBrand['id'] = `saved-${base}`
    for (let n = 2; saved.some((b) => b.id === id); n++) id = `saved-${base}-${n}`
    const brand: SavedBrand = {id, name, state: {...state, name, addedToSite: false, welcomed: true}}
    setSaved([...saved, brand])
    return brand
}
export const removeSavedBrand = (id: string) => setSaved(saved.filter((b) => b.id !== id))
