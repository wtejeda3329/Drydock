import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'

const SITE = 'Drydock Design System'

/** The title the page on screen set, and its path: what a page view reports (Layout). */
let shown: {path: string; title: string} | null = null
const listeners = new Set<() => void>()

/**
 * Sets the document title for a page, which is also what a search result and a link preview show (the prerender reads
 * it): "Buttons: React Components · Drydock Design System" with a kind, "Privacy · Drydock Design System" without; no
 * argument restores the site title. Until the SEO audit (2026-12-19, Tej's pick "Change Them") it was "Buttons ·
 * Components · Drydock", which matched nothing anyone searches for.
 */
export function usePageTitle(name?: string, kind?: string) {
    const {pathname} = useLocation()
    const title = name ? `${name}${kind ? `: ${kind}` : ''} · ${SITE}` : SITE
    useEffect(() => {
        document.title = title
        shown = {path: pathname, title}
        listeners.forEach((l) => l())
        return () => { document.title = SITE }
    }, [title, pathname])
}

/**
 * Calls `send` with the page's title once the page at `path` has set it: at once if it has, or when it does. A lazy
 * page (the Builder) sets its title only after its code arrives, so a page view read off `document.title` straight
 * after the route changed carried the previous page's; and a path that only redirects never sets one, so it sends
 * nothing. Returns the unsubscribe.
 */
export function whenPageTitled(path: string, send: (title: string) => void) {
    const check = () => {
        if (shown?.path !== path) return false
        listeners.delete(check)
        send(shown.title)
        return true
    }
    if (!check()) listeners.add(check)
    return () => { listeners.delete(check) }
}
