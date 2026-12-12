import {useCallback, useRef} from 'react'

/**
 * Swipe a bottom sheet away.
 *
 * ⚠️ The `handle` prop drew a 40 × 3 grab handle with NO GESTURE BEHIND IT —
 * an affordance the component did not honour, which is worse than having
 * none (Tej, 2026-09-22).
 *
 * Four things this gets right, and each of them is a bug if it is missing:
 *
 * 1. **Drag from the handle ALWAYS; from the body only while the body is
 *    scrolled to the top.** Otherwise the sheet fights its own scroll and a
 *    long drawer becomes impossible to read.
 * 2. **Follow the finger with `translate`**, rather than animating on
 *    release. A sheet that only moves after you let go does not feel
 *    attached to the finger, which is the entire point of the gesture.
 *    ⚠️ `translate`, the property the sheet's class animates, never
 *    `transform`: dragged by a transform, the sheet jumped back to rest the
 *    moment the finger lifted (nothing animates a transform being cleared),
 *    and only then sprang back or slid out from there.
 * 3. **Dismiss past roughly a third of the height, OR on a fast flick.**
 *    Distance alone punishes a quick confident throw; velocity alone fires
 *    on a slow deliberate nudge.
 * 4. **Listen through `pointercancel`.** iOS sends it the moment it decides
 *    a gesture was a scroll, and without handling it the sheet is left
 *    mid-drag, half off the screen, with no pointerup ever coming.
 */
const CLOSE_FRACTION = 1 / 3
/** px per ms. A flick is about intent, not distance. */
const FLICK_VELOCITY = 0.5
/** Below this the gesture is a tap, and a tap must not nudge the sheet. */
const SLOP = 4

type Drag = {id: number; startY: number; startedAt: number; dy: number; committed: boolean}

export function useSwipeToDismiss(enabled: boolean, onDismiss: () => void) {
    const panelRef = useRef<HTMLDivElement>(null)
    const drag = useRef<Drag | null>(null)

    /** Writes straight to the node: a translate per frame through React state
        would re-render the whole sheet on every pointermove. */
    const move = useCallback((dy: number | null) => {
        const node = panelRef.current
        if (!node) return
        if (dy === null) {
            node.style.translate = ""
            node.style.transition = ""
            return
        }
        // No transition WHILE dragging — the finger is the animation.
        node.style.transition = "none"
        node.style.translate = `0 ${dy}px`
    }, [])

    /** Hands the sheet back to its class, which animates `translate` from where the finger left it: back to rest, or
        out with the exit style. */
    const settle = useCallback(() => {
        const node = panelRef.current
        if (!node) return
        node.style.transition = ""
        node.style.translate = ""
    }, [])

    const onPointerDown = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            if (!enabled || event.pointerType === "mouse" || drag.current) return
            const target = event.target as HTMLElement
            const fromHandle = target.closest("[data-drawer-handle]") !== null
            if (!fromHandle) {
                // ⚠️ Only when the body is at the top. Starting a drag from a
                // scrolled body is what makes a sheet fight its own content.
                const scroller = target.closest<HTMLElement>("[data-drawer-scroll]")
                if (scroller !== null && scroller.scrollTop > 0) return
            }
            drag.current = {id: event.pointerId, startY: event.clientY, startedAt: event.timeStamp, dy: 0, committed: false}
        },
        [enabled],
    )

    const onPointerMove = useCallback(
        (event: React.PointerEvent<HTMLDivElement>) => {
            const state = drag.current
            if (!state || state.id !== event.pointerId) return
            const dy = event.clientY - state.startY
            // Upward is not a dismissal, and a sheet that stretches when you
            // pull up reads as broken rather than playful.
            if (dy <= 0) {
                if (state.committed) move(0)
                state.dy = 0
                return
            }
            if (!state.committed) {
                if (dy < SLOP) return
                state.committed = true
                // Keep receiving events even if the finger leaves the panel.
                //
                // ⚠️ Guarded. `setPointerCapture` THROWS for a pointer the
                // browser no longer considers active — a touch released in
                // the same frame, a synthetic event — and an exception here
                // aborts the handler and leaves the sheet stuck mid-drag with
                // no way back. Capture is an optimisation; the drag has to
                // work without it.
                try {
                    event.currentTarget.setPointerCapture(event.pointerId)
                } catch {
                    /* the drag still tracks, it just stops if the finger leaves */
                }
            }
            state.dy = dy
            move(dy)
        },
        [move],
    )

    const end = useCallback(
        (event: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
            const state = drag.current
            if (!state || state.id !== event.pointerId) return
            drag.current = null
            if (!state.committed) return
            try {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    event.currentTarget.releasePointerCapture(event.pointerId)
                }
            } catch {
                /* already gone — nothing to release */
            }

            const height = panelRef.current?.getBoundingClientRect().height ?? 0
            const elapsed = Math.max(1, event.timeStamp - state.startedAt)
            const velocity = state.dy / elapsed
            const far = height > 0 && state.dy > height * CLOSE_FRACTION
            const flicked = velocity > FLICK_VELOCITY

            // ⚠️ A cancelled gesture SPRINGS BACK, never dismisses. iOS sends
            // `pointercancel` when it reclaims the touch as a scroll, and
            // treating that as a decision would close the sheet out from
            // under somebody who was only trying to read it.
            if (!cancelled && (far || flicked)) {
                // Let the exit animation own the sheet from here: clearing
                // the inline translate hands it back to the class that plays
                // the slide-out, from where the finger left it.
                settle()
                onDismiss()
                return
            }
            settle()
        },
        [onDismiss, settle],
    )

    const onPointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => end(event, false), [end])
    const onPointerCancel = useCallback((event: React.PointerEvent<HTMLDivElement>) => end(event, true), [end])

    return {panelRef, handlers: enabled ? {onPointerDown, onPointerMove, onPointerUp, onPointerCancel} : {}}
}
