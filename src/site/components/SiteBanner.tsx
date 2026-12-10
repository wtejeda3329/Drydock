import {createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react'
import {AlertBanner, type AlertBannerProps} from '../../Components/UI/Notifications/AlertBanner'

/**
 * The site's one docked AlertBanner (Notifications → Alert Banner demo).
 *
 * An AlertBanner is FULL WIDTH ONLY (Tej's rule, AlertBanner.mdx): docked directly under the header, edge to edge of
 * the screen, with the page's gutter inside so its text lines up with the page; never in a card, a panel, a column or a
 * section, and never stacked. So a page doesn't draw one, it asks the shell for one: `useSiteBanner()` hands it the
 * banner and a setter, `Layout` docks it under the fixed `TopNav` and pushes `<main>` down by its height, and the
 * scroll moves by the same height so what the reader is looking at stays put while it comes and goes.
 */

export type SiteBannerMessage = Pick<AlertBannerProps, 'reason' | 'icon' | 'title' | 'description' | 'action'> & {
    /** Identity: a new id is a new banner (remounted, so its live region announces it). */
    id: string
}

type SiteBannerContextValue = {
    banner: SiteBannerMessage | null
    /** Show a banner (or `null` to take it away), keeping the reader's place on the page. */
    setBanner: (next: SiteBannerMessage | null) => void
    /** Take it away because the page that showed it is going: no place to keep. */
    leave: () => void
}

const SiteBannerContext = createContext<SiteBannerContextValue | null>(null)

export const SiteBannerProvider = SiteBannerContext.Provider

/**
 * The shell's side (Layout): the banner, its measured height for `<main>`'s padding, and the ref for the dock.
 * Heights are measured before paint, so the banner and the page's new offset land in the same frame.
 */
export function useSiteBannerDock() {
    const [banner, setBannerState] = useState<SiteBannerMessage | null>(null)
    const [height, setHeight] = useState(0)
    const bannerRef = useRef(banner)
    const heightRef = useRef(0)
    // Where the reader was when the banner changed, read before anything moved; applied once the page has its new offset.
    const pending = useRef<{scrollY: number; height: number} | null>(null)
    const dockRef = useRef<HTMLDivElement | null>(null)

    const setBanner = useCallback((next: SiteBannerMessage | null) => {
        if (next?.id === bannerRef.current?.id) return
        pending.current ??= {scrollY: window.scrollY, height: heightRef.current}
        bannerRef.current = next
        setBannerState(next)
    }, [])
    const leave = useCallback(() => {
        pending.current = null
        bannerRef.current = null
        setBannerState(null)
    }, [])

    // A new banner (or none): measure it. Same height (one reason swapped for another of the same size) = nothing moves.
    useLayoutEffect(() => {
        const next = dockRef.current?.offsetHeight ?? 0
        if (next === heightRef.current) pending.current = null
        heightRef.current = next
        setHeight(next)
    }, [banner])

    // The page has its new offset: move the scroll by the change, so the content under the reader's eye stays where it
    // was. Absolute, not relative: Chrome's own scroll anchoring may already have done it, and doing it twice would jump.
    useLayoutEffect(() => {
        const was = pending.current
        if (!was) return
        pending.current = null
        window.scrollTo({top: Math.max(0, was.scrollY + height - was.height), behavior: 'instant' as ScrollBehavior})
    }, [height])

    // The banner's own height changes with the window (a title wrapping on a phone): follow it.
    useEffect(() => {
        const el = dockRef.current
        if (!el) return undefined
        const observer = new ResizeObserver(() => {
            heightRef.current = el.offsetHeight
            setHeight(el.offsetHeight)
        })
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    const context = useMemo(() => ({banner, setBanner, leave}), [banner, setBanner, leave])
    return {banner, height, dockRef, context, dismiss: () => setBanner(null)}
}

/**
 * The page's side: the banner it's showing and a setter. Leaving the page takes the banner away.
 */
export function useSiteBanner(): [SiteBannerMessage | null, (next: SiteBannerMessage | null) => void] {
    const context = useContext(SiteBannerContext)
    if (!context) throw new Error('useSiteBanner needs the site Layout (SiteBannerProvider)')
    const {banner, setBanner, leave} = context
    useEffect(() => leave, [leave])
    return [banner, setBanner]
}

/**
 * The dock: fixed directly under the header (`top` = its height), edge to edge, on the page's own background so the
 * info reason's glass tints the page rather than whatever scrolls under it. `className` carries the header's gutter.
 */
export function SiteBannerDock({dock, top, className}: {dock: ReturnType<typeof useSiteBannerDock>; top: number; className?: string}) {
    const {banner, dockRef, dismiss} = dock
    return (
        <div ref={dockRef} className="fixed inset-x-0 z-40 bg-surface-primary-elevation-1" style={{top}}>
            {banner && (
                <AlertBanner
                    key={banner.id}
                    reason={banner.reason}
                    icon={banner.icon}
                    title={banner.title}
                    description={banner.description}
                    action={banner.action}
                    open
                    onOpenChange={(open) => { if (!open) dismiss() }}
                    className={className}
                />
            )}
        </div>
    )
}
