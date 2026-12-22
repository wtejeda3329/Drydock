import {useEffect, useRef, useState, useSyncExternalStore, type RefObject} from 'react'

/**
 * What the home hero's pieces share (2026-12-21): the page's own brand and theme, read from `<html>` where
 * `useSitePrefs` mirrors them, and whether the hero is on screen. The hero never picks a brand of its own: it wears the
 * one chosen in the header (Tej: "it should always go with the selected brand").
 */

const subscribeRoot = (onChange: () => void) => {
    const watch = new MutationObserver(onChange)
    watch.observe(document.documentElement, {attributes: true, attributeFilter: ['data-brand', 'data-theme', 'data-density']})
    return () => watch.disconnect()
}

/** An attribute of `<html>` (`data-brand`, `data-theme`, `data-density`), followed as the visitor changes it. */
export function useRootAttr(name: 'data-brand' | 'data-theme' | 'data-density') {
    return useSyncExternalStore(subscribeRoot, () => document.documentElement.getAttribute(name) ?? '', () => '')
}

/**
 * The page's brand (a shipped one or a Builder brand, whose scope is in the page's `CustomBrandStyle`), theme and
 * density. A piece that scopes a brand of its own carries the density too: density resolves through the brand on the
 * element that declares it, so without it a plate would space itself by the page's brand mid-cascade.
 */
export function usePageLook() {
    const brand = useRootAttr('data-brand') || 'drydock'
    const theme: 'light' | 'dark' = useRootAttr('data-theme') === 'light' ? 'light' : 'dark'
    const density = useRootAttr('data-density') || 'normal'
    return {brand, theme, density}
}

/** How long after a brand change the stack's top layer takes it: the scene's cascade climbs one layer every
 *  `CASCADE_MS`, so the words that follow the stack wait for this. */
export const CASCADE_MS = 240
export const cascadeEnd = (layers: number) => (layers - 1) * CASCADE_MS + 420

/**
 * The page's brand as the words show it: `delay` ms behind the header, so a change reaches them after it has climbed
 * the stack. The first value is the brand at mount, with no wait.
 */
export function useBrandAfter(delay: number, reduced: boolean) {
    const {brand} = usePageLook()
    const [shown, setShown] = useState(brand)
    useEffect(() => {
        if (brand === shown) return
        const id = window.setTimeout(() => setShown(brand), reduced ? 0 : delay)
        return () => window.clearTimeout(id)
    }, [brand, shown, delay, reduced])
    return shown
}

/** Whether `ref` is on screen; the hero's loops stop while it is not. */
export function useOnScreen(ref: RefObject<Element | null>, margin = '0px') {
    const [on, setOn] = useState(false)
    useEffect(() => {
        const el = ref.current
        if (!el || typeof IntersectionObserver === 'undefined') return
        const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), {rootMargin: margin})
        io.observe(el)
        return () => io.disconnect()
    }, [ref, margin])
    return on
}

/** Runs `fn` when `value` changes after the first render (not on mount). */
export function useOnChange<T>(value: T, fn: (value: T) => void) {
    const first = useRef(true)
    const last = useRef(value)
    useEffect(() => {
        if (first.current) { first.current = false; return }
        if (Object.is(last.current, value)) return
        last.current = value
        fn(value)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value])
}
