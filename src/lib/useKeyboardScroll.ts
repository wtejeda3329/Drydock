import {useEffect, useState, type RefObject} from 'react'

/** A pixel of slack, so a sub-pixel scroll height never reads as clipped. */
const SLACK = 1

/** What the Tab key can land on. */
const TABBABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'summary',
    'iframe',
    'audio[controls]',
    'video[controls]',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]:not([tabindex="-1"])',
].join(', ')

/**
 * Says whether a scroll container must be a Tab stop itself: true while it
 * is cut off AND holds nothing the keyboard can land on.
 *
 * ⚠️ A scroller is scrolled from the keyboard by whatever in it has focus.
 * One that holds only text — the terms in a dialog, a long explanation —
 * has nothing to focus, so a keyboard could not reach the lines below the
 * fold at all (axe `scrollable-region-focusable`). Chrome makes such a
 * scroller focusable by itself; Safari and Firefox do not, so the component
 * says it: put `tabIndex={0}` on the scroller while this is true.
 *
 * ⚠️ Only then. A form already has its fields, and focus moving through
 * them scrolls it; a Tab stop on the box around them would be one press of
 * Tab that does nothing, on every dialog.
 *
 * It re-reads when the scroller or a child changes size and when anything
 * arrives or leaves inside it, like `useScrollFade`.
 */
export function useKeyboardScroll(ref: RefObject<HTMLElement | null>, watch?: unknown): boolean {
    const [needed, setNeeded] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (el === null) return

        const update = () => setNeeded(el.scrollHeight > el.clientHeight + SLACK && el.querySelector(TABBABLE) === null)

        update()
        const sizes = new ResizeObserver(update)
        const watchChildren = () => {
            sizes.disconnect()
            sizes.observe(el)
            for (const child of el.children) sizes.observe(child)
        }
        watchChildren()
        const comings = new MutationObserver(() => {
            watchChildren()
            update()
        })
        comings.observe(el, {childList: true, subtree: true})

        return () => {
            sizes.disconnect()
            comings.disconnect()
        }
    }, [ref, watch])

    return needed
}
