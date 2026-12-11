import {createContext, type MouseEvent, type PointerEvent, type ReactNode, useCallback, useContext, useEffect, useId, useMemo, useRef, useState} from 'react'

/*
 * Nav items act like a native tab bar (Tej, 2026-12-11, after "the nav items felt kinda weird on mobile").
 *
 * - "Show It On at Once": the item you pick turns on the moment you let go, and the old one off, even when the app
 *   turns it on later (a page that loads first). Until then the held look faded back to rest and lit up again a beat
 *   later: held, rest, chosen. The app's own `active` takes over as soon as any item's changes; if none does within
 *   PICK_HOLD_MS (an app that stops to ask about unsaved work), the nav goes back to what the app says.
 * - "Native Tab-Bar Feel": a finger held on an item shows no Safari link menu (`no-touch-callout`, base.css), and
 *   letting go on it opens it, as a button does. iOS sends no click after a long hold on a link, so the item clicks
 *   itself when a touch ends on it and no click follows.
 *
 * `aria-current` stays the app's: it says which page this IS, and the pick is only shown until the page arrives.
 */

/** How long a pick shows before the nav gives up waiting for the app and goes back to its `active`. */
export const PICK_HOLD_MS = 1000

/** How long after a touch ends on an item a click may still arrive on its own (iOS: ~35 ms on a link). */
const RELEASE_CLICK_MS = 120

type NavPick = {picked: string | null; pick: (id: string) => void; settle: () => void}

const NavPickContext = createContext<NavPick | null>(null)

/** Wraps a nav's items so a pick shows at once. SideNav, TopNav, BottomNav and NavSideDrawer use it. */
export function NavPickProvider({children}: {children: ReactNode}) {
    const [picked, setPicked] = useState<string | null>(null)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const settle = useCallback(() => {
        clearTimeout(timer.current)
        setPicked(null)
    }, [])
    const pick = useCallback(
        (id: string) => {
            clearTimeout(timer.current)
            setPicked(id)
            timer.current = setTimeout(() => setPicked(null), PICK_HOLD_MS)
        },
        [],
    )
    useEffect(() => () => clearTimeout(timer.current), [])
    const value = useMemo(() => ({picked, pick, settle}), [picked, pick, settle])
    return <NavPickContext.Provider value={value}>{children}</NavPickContext.Provider>
}

type ItemHandlers<E extends HTMLElement> = {
    onClick?: (event: MouseEvent<E>) => void
    onPointerDown?: (event: PointerEvent<E>) => void
    onPointerUp?: (event: PointerEvent<E>) => void
    onPointerCancel?: (event: PointerEvent<E>) => void
    onContextMenu?: (event: MouseEvent<E>) => void
    target?: string
}

/**
 * For one nav item: whether to SHOW it as the current one, and the handlers that make a pick show at once and a long
 * hold open it. Pass the item's own handlers in; spread the returned ones on the element.
 */
export function useNavItem<E extends HTMLElement>(active: boolean, own: ItemHandlers<E>) {
    const id = useId()
    const nav = useContext(NavPickContext)
    const shown = nav?.picked != null ? nav.picked === id : active

    // The app answered (this item, or another, turned on or off): its word wins from here.
    const was = useRef(active)
    useEffect(() => {
        if (was.current === active) return
        was.current = active
        nav?.settle()
    }, [active, nav])

    const touch = useRef<{pointer: number; clicked: boolean} | null>(null)
    const {onClick, onPointerDown, onPointerUp, onPointerCancel, onContextMenu, target} = own
    const handlers = {
        onClick: (event: MouseEvent<E>) => {
            if (touch.current) touch.current.clicked = true
            onClick?.(event)
            // Only a link to a page in this tab turns on: a ⌘-click opens another tab, and an item that opens a sheet or
            // a menu (a button, no `href`) never becomes the current page.
            const ownTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || (target !== undefined && target !== "_self")
            const goes = event.currentTarget.hasAttribute("href")
            if (!active && goes && !ownTab) nav?.pick(id)
        },
        // The phone's link menu: iOS has none (`no-touch-callout`); Android asks with a context menu, kept from a finger.
        onContextMenu: (event: MouseEvent<E>) => {
            onContextMenu?.(event)
            if (touch.current) event.preventDefault()
        },
        onPointerDown: (event: PointerEvent<E>) => {
            onPointerDown?.(event)
            touch.current = event.pointerType === "touch" ? {pointer: event.pointerId, clicked: false} : null
        },
        onPointerUp: (event: PointerEvent<E>) => {
            onPointerUp?.(event)
            const held = touch.current
            if (held === null || held.pointer !== event.pointerId) return
            const item = event.currentTarget
            const box = item.getBoundingClientRect()
            const onIt = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
            if (!onIt) return
            setTimeout(() => {
                if (!held.clicked) item.click()
            }, RELEASE_CLICK_MS)
        },
        onPointerCancel: (event: PointerEvent<E>) => {
            onPointerCancel?.(event)
            touch.current = null
        },
    }
    return {shown, handlers}
}
