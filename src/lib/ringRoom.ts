import {type FocusEvent, type RefObject, useEffect, useState} from "react"

/**
 * A focus handler for a sideways scroller (ClassicTabBar, the horizontal Stepper): a control focused from the
 * keyboard closer to either side of what the scroller shows than its ring's reach is scrolled clear of it, so the ring
 * shows whole.
 *
 * A focus scrolls a control into view only when it is partly hidden, so `scroll-padding` alone missed one fully in
 * view but touching an edge (a finger scrolled it there, then a key focused it): its ring was cut there. The scroller
 * used to overhang its box at both ends for that, but an overhang past the end widened the page (2026-12-11). A
 * click's focus shows no ring and moves nothing. `scrollBy` is physical, so it holds right to left too.
 */
export function keepRingInView(room: number) {
    return (event: FocusEvent<HTMLElement>) => {
        const scroller = event.currentTarget
        const target = event.target
        if (target === scroller || !target.matches(":focus-visible")) return
        const box = scroller.getBoundingClientRect()
        const item = target.getBoundingClientRect()
        const right = item.right + room - box.right
        const left = box.left - (item.left - room)
        // Whole pixels, rounded up: a scroll lands on whole pixels, so a fraction of one would move nothing.
        if (right > 0) scroller.scrollBy({left: Math.ceil(right)})
        else if (left > 0) scroller.scrollBy({left: -Math.ceil(left)})
    }
}

/**
 * Whether a sideways scroller's content is wider than it, kept up to date as either changes size: the end's ring room
 * is added only then (Tej's pick "Room at the Start", 2026-12-11), so a bar or stepper that fits never scrolls for it.
 * `overflows` reads the scroller (and must be stable: a module-level function); `key` re-watches it and its children
 * when they change (the Stepper's steps, or a new element behind `ref`, which this can't see by itself).
 */
export function useScrollsSideways<T extends HTMLElement>(ref: RefObject<T | null>, overflows: (scroller: T) => boolean, key?: unknown): boolean {
    const [scrolls, setScrolls] = useState(false)
    useEffect(() => {
        const scroller = ref.current
        if (!scroller || typeof ResizeObserver === "undefined") return
        // A ResizeObserver reports once as it starts, so the first answer comes from it too.
        const observer = new ResizeObserver(() => setScrolls(overflows(scroller)))
        observer.observe(scroller)
        for (const child of scroller.querySelectorAll(":scope > *, [role=tablist]")) observer.observe(child)
        return () => observer.disconnect()
    }, [ref, overflows, key])
    return scrolls
}
