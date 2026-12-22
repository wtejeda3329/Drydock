import {useCallback, useState} from 'react'
import type {Theme} from './sitePrefs'

/** Where the site keeps the visitor's brand, theme and density (src/site/components/sitePrefs.ts). */
export const SITE_PREFS_KEY = 'drydock-site-prefs'

/**
 * Safari does not repaint what sits behind a backdrop filter when only custom properties change, so the header could
 * stay in the old theme until the next unrelated paint: `data-repaint` (base.css) drops the filter for two frames.
 */
export function repaintBehindBlur() {
    const root = document.documentElement
    root.setAttribute('data-repaint', '')
    requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-repaint')))
}

/**
 * The theme alone, for a page without the app (the usage guide pages, src/site/guides/header.tsx): read from `<html>`,
 * where the page's inline script put the saved one, and saved back into the site's own setting with its brand and
 * density as they were, so the choice carries to every page.
 */
export function useStoredTheme() {
    const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
    const change = useCallback((to: Theme) => {
        repaintBehindBlur()
        document.documentElement.dataset.theme = to
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(SITE_PREFS_KEY) || '{}')
            localStorage.setItem(SITE_PREFS_KEY, JSON.stringify({...(saved && typeof saved === 'object' ? saved : {}), theme: to}))
        } catch {
            /* private mode, or a setting that isn't ours: the choice just doesn't persist */
        }
        setTheme(to)
    }, [])
    return [theme, change] as const
}
