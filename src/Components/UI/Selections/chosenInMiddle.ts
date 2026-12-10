import {useEffect, useState} from 'react'

/** How long after opening the popup is still settling into its place and size. */
export const SETTLE_MS = 300
/** What a reader does to a list: after any of these, nothing here moves it. */
export const READER_ACTS = ["keydown", "wheel", "touchstart", "pointerdown"] as const

/**
 * ★ A long list opens on what is chosen, in its MIDDLE (Tej, 2026-12-08, his pick over "the last visible row"). Base
 * UI brings the chosen row into view by the shortest way, which leaves it on the list's last row: nothing showed that
 * later options sat below it. In the middle there are options to see on both sides. Near either end of the list it
 * sits as near the middle as the list allows. The chosen row is the first `[data-on]` row (`MenuItem`'s one state
 * attribute), so a Dropdown's chosen option and a Menu's checked or selected row are found alike.
 *
 * ★ A `Menu` does the same since Tej's pick "Fix in Drydock" (2026-12-09, Dock's Text Style menu on an iPhone: in a
 * heading the checked row, Header xl, was below the fold, and Base UI's Menu brings nothing into view). Its scroller
 * is the list of rows inside its surface (`MENU_LIST_CLASS`), as a Dropdown's is.
 *
 * Base UI does its own scroll at the list's full height, sometimes before the popup is cut to the room and sometimes
 * after (measured: a list cut to four rows opened on its first row with 3:00 PM chosen). So for the popup's first
 * moments (`SETTLE_MS`) the row is put back in the middle after any scroll of the list, moving only the list itself
 * — never the page.
 *
 * ★ And until the reader does something, after any change of the list's SIZE, however late it comes. Measured in
 * real Safari (2026-12-08, Dock's New Event on an iPhone): the sheet opens with the keyboard up, so a list opened
 * from it is fitted to the half screen above the keyboard — a row and a half — and is given the whole screen when
 * the keyboard has gone, 545 ms after the tap. That is past the first moments, and the list grew downward from where
 * it was: the chosen time was left on its first row. A list nobody has touched has no place of its own to keep.
 *
 * The moment the reader does anything (`READER_ACTS`) the list is theirs: nothing here moves it again, whatever
 * changes size afterwards (a tap on Search raises the keyboard and shortens the list — it stays where they left it).
 * A list that isn't cut short has nothing to scroll, and is left as it is.
 *
 * ★ What the keyboard is on wins. A menu opened from the keyboard puts focus on its FIRST row (the WAI-ARIA menu
 * button pattern; Base UI does it), and centring the checked row then scrolled the focused one out of sight (found by
 * the story Long Menu, Opened From the Keyboard). So when focus is on anything in the list but the chosen row, that is
 * brought into view and the list is the reader's. The same holds for a text field an app puts inside a menu and
 * focuses as it opens (Dock's Text Style menu does on a computer): the field stays in view, ready for typing. A
 * Dropdown never meets this: a Select focuses its chosen row, and a searchable list's field sits outside the list.
 */
export function useChosenInMiddle(isOpen: boolean, list: HTMLElement | null) {
    useEffect(() => {
        if (!isOpen || list === null) return
        const page = list.ownerDocument
        /** How far `row`'s edges and middle are from the list's, in the list's own pixels (it may be scaling in). */
        const measure = (row: HTMLElement) => {
            const r = row.getBoundingClientRect()
            const box = list.getBoundingClientRect()
            const scale = list.offsetHeight > 0 && box.height > 0 ? box.height / list.offsetHeight : 1
            return {
                middle: (r.top + r.height / 2 - (box.top + box.height / 2)) / scale,
                above: (r.top - box.top) / scale,
                below: (r.bottom - box.bottom) / scale,
            }
        }
        /** The row the keyboard is on, when it isn't the chosen one. */
        const readerRow = () => {
            const focused = page.activeElement
            if (!(focused instanceof HTMLElement) || focused === list || !list.contains(focused)) return null
            return focused.closest("[data-on]") === null ? focused : null
        }
        /** Brings the reader's row into view by the shortest way, and leaves the list to them. */
        const yieldTo = (row: HTMLElement) => {
            letGo()
            const {above, below} = measure(row)
            if (above < 0) list.scrollTop += above
            else if (below > 0) list.scrollTop += below
        }
        const centre = () => {
            const reader = readerRow()
            if (reader !== null) return yieldTo(reader)
            const chosen = list.querySelector<HTMLElement>("[data-on]")
            if (chosen === null) return
            const off = measure(chosen).middle
            // Past the end of the list the browser stops where it can: as near the middle as the list allows.
            if (Math.abs(off) > 1) list.scrollTop += off
        }
        const focusArrives = () => {
            const reader = readerRow()
            if (reader !== null) yieldTo(reader)
        }
        const sizes = new ResizeObserver(centre)
        sizes.observe(list)
        list.addEventListener("scroll", centre, {passive: true})
        list.addEventListener("focusin", focusArrives)
        // Scrolls are answered only in the first moments: those are Base UI's own. A later one may be the reader's by
        // a way that sends none of READER_ACTS (a screen reader's gesture), and is left alone.
        const settle = () => list.removeEventListener("scroll", centre)
        const letGo = () => {
            sizes.disconnect()
            settle()
            list.removeEventListener("focusin", focusArrives)
            for (const act of READER_ACTS) page.removeEventListener(act, letGo, true)
        }
        for (const act of READER_ACTS) page.addEventListener(act, letGo, {capture: true, passive: true})
        const settled = window.setTimeout(settle, SETTLE_MS)
        return () => {
            letGo()
            window.clearTimeout(settled)
        }
    }, [isOpen, list])
}

/**
 * Whether a popup whose root may or may not be controlled is open, and what to pass the root as `onOpenChange` so
 * this knows. Returns `[isOpen, changed]`.
 */
export function useOpenState(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: ((open: boolean) => void) | undefined) {
    const [openNow, setOpenNow] = useState(open ?? defaultOpen ?? false)
    const changed = (next: boolean) => {
        setOpenNow(next)
        onOpenChange?.(next)
    }
    return [open ?? openNow, changed] as const
}
