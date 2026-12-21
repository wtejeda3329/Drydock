import {useCallback, useEffect, useState} from 'react'
import {getBuilderState} from '../builder/store'
import {getSavedBrands, getSiteBrands, isSavedBrand, type SavedBrand} from '../builder/siteBrands'
import {BRANDS} from '../brands'
export {BRANDS}
export const DENSITIES = ['tight', 'normal', 'loose'] as const
/** `custom` is the Builder's live draft, offered while it is added to the site; `saved-…` ids are brands saved from it. */
export type Brand = (typeof BRANDS)[number] | 'custom' | SavedBrand['id']
export type Theme = 'light' | 'dark'
export type Density = (typeof DENSITIES)[number]
export type SitePrefs = {brand: Brand; theme: Theme; density: Density}


const DEFAULTS: SitePrefs = {brand: 'drydock', theme: 'dark', density: 'normal'}
const STORAGE_KEY = 'drydock-site-prefs'

function readPrefs(): SitePrefs {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return DEFAULTS
        const p = JSON.parse(raw) as Partial<SitePrefs>
        return {
            brand: getSiteBrands().includes(p.brand as (typeof BRANDS)[number]) || (p.brand === 'custom' && getBuilderState().addedToSite) || (typeof p.brand === 'string' && isSavedBrand(p.brand) && getSavedBrands().some((b) => b.id === p.brand)) ? (p.brand as Brand) : getSiteBrands()[0] ?? DEFAULTS.brand,
            theme: p.theme === 'light' || p.theme === 'dark' ? p.theme : DEFAULTS.theme,
            density: DENSITIES.includes(p.density as Density) ? (p.density as Density) : DEFAULTS.density,
        }
    } catch {
        return DEFAULTS
    }
}

/** Brand / theme / density for the site, mirrored onto `<html>` and remembered per browser. */
/**
 * The shell owns the preferences, so anywhere else that needs to change one asks through here — the Builder selecting
 * the brand a moment after it was added to the site (Tej 2026-09-14).
 */
const prefListeners = new Set<(patch: Partial<SitePrefs>) => void>()
export function requestSitePrefs(patch: Partial<SitePrefs>) {
    for (const listen of prefListeners) listen(patch)
}

export function useSitePrefs() {
    const [prefs, setPrefs] = useState<SitePrefs>(readPrefs)
    useEffect(() => {
        document.documentElement.setAttribute('data-brand', prefs.brand)
        document.documentElement.setAttribute('data-theme', prefs.theme)
        document.documentElement.setAttribute('data-density', prefs.density)
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
        } catch {
            /* private mode — the choice just doesn't persist */
        }
    }, [prefs])
    const update = useCallback((patch: Partial<SitePrefs>) => {
        // Density and brand re-lay-out the whole page; snap it (see `data-no-transitions` in drydock.css) instead of
        // letting hundreds of elements ease their padding on their own clocks. Theme keeps its colour transition.
        if (patch.density !== undefined || patch.brand !== undefined) {
            const root = document.documentElement
            root.setAttribute('data-no-transitions', '')
            requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-no-transitions')))
        }
        // Safari does not repaint what sits behind a backdrop filter when only custom properties change, so the header
        // could stay in the old theme until the next unrelated paint (`data-repaint` in base.css, Tej 2026-09-14).
        if (patch.theme !== undefined) {
            const root = document.documentElement
            root.setAttribute('data-repaint', '')
            requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-repaint')))
        }
        setPrefs((p) => ({...p, ...patch}))
    }, [])
    useEffect(() => {
        prefListeners.add(update)
        return () => { prefListeners.delete(update) }
    }, [update])
    return [prefs, update] as const
}
