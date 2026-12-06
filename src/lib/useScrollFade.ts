import {useEffect, type RefObject} from 'react'

/** A pixel of slack, so a sub-pixel scroll height never reads as clipped. */
const SLACK = 1

/**
 * Tells a scroll container whether anything is hidden above or below it, so
 * the `scroll-fade` utility can ramp out that edge — and ONLY that edge.
 *
 * ⚠️ The two answers are separate, and both are needed. Fading an edge with
 * nothing behind it dims real content for no reason (the top of the first
 * screen, the bottom of the last), so the fade has to be a statement about
 * what is actually clipped, which only the element can answer.
 *
 * ⚠️ It re-measures on CONTENT change, not just on scroll: a field appearing
 * or an error unfolding changes the answer without anybody scrolling. A
 * ResizeObserver on the scroller and its children covers a child growing; a
 * MutationObserver covers a child arriving or leaving (a dialog's body does
 * not know when its caller adds a row). `watch` is still there to re-run the
 * whole thing by hand.
 *
 * An element that does not scroll gets `false` for both and no mask, so a
 * region that only scrolls at some breakpoints needs no breakpoint logic.
 *
 * Upstreamed from the CombJelly site (2026-10-14), where the checkout's step
 * column was the first to need it.
 */
export function useScrollFade(ref: RefObject<HTMLElement | null>, watch?: unknown) {
    useEffect(() => {
        const el = ref.current
        if (el === null) return

        const update = () => {
            el.dataset.fadeTop = String(el.scrollTop > SLACK)
            el.dataset.fadeBottom = String(el.scrollTop + el.clientHeight < el.scrollHeight - SLACK)
        }

        update()
        el.addEventListener('scroll', update, {passive: true})
        const sizes = new ResizeObserver(update)
        const watchChildren = () => {
            sizes.disconnect()
            sizes.observe(el)
            for (const child of el.children) sizes.observe(child)
        }
        watchChildren()
        // Children that come and go: the new ones are watched too, and the
        // answer is read again now rather than at the next scroll.
        const comings = new MutationObserver(() => {
            watchChildren()
            update()
        })
        comings.observe(el, {childList: true})

        return () => {
            el.removeEventListener('scroll', update)
            sizes.disconnect()
            comings.disconnect()
        }
    }, [ref, watch])
}
