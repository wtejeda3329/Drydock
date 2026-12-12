import {type ComponentProps, forwardRef, useImperativeHandle, useRef} from 'react'
import {cn} from '../../../lib/cn'
import {useScrollFade} from '../../../lib/useScrollFade'

export type ScrollFadeProps = ComponentProps<"div"> & {
    /**
     * Re-measure when this changes — for content replaced outright (a step
     * swapping its whole body) rather than growing or shrinking in place.
     */
    watch?: unknown
}

/**
 * ScrollFade — a vertical scroll region whose clipped edges fade out.
 *
 * Each end ramps to transparent only while something is hidden behind it, so
 * the first line of a region that is scrolled to the top is never dimmed. The
 * ramp length is `space-5xl`, so it follows the brand. Give it a height (or a
 * flex parent that bounds it); it scrolls with `overflow-y-auto`.
 *
 * For an element you already own, use the `scroll-fade` utility with
 * `useScrollFade(ref)` instead.
 */
export const ScrollFade = forwardRef<HTMLDivElement, ScrollFadeProps>(({watch, className, tabIndex = 0, ...props}, ref) => {
    const inner = useRef<HTMLDivElement>(null)
    useImperativeHandle(ref, () => inner.current as HTMLDivElement)
    useScrollFade(inner, watch)
    // ⚠️ Focusable by default, so a keyboard can scroll it: a region holding
    // only text has nothing else to Tab to, and its overflow would be out of
    // reach (axe `scrollable-region-focusable`). Pass `tabIndex={-1}` when the
    // content is all links and buttons and the extra stop is noise.
    return (
        <div
            ref={inner}
            tabIndex={tabIndex}
            className={cn(
                // The ring sits INSIDE its edge, as DialogBody's does: the fade mask hides anything drawn outside the box, and
                // `outline-none` alone zeroes the style, so `outline-solid` brings it back (Tej, 2026-12-11: "Inset Ring").
                "min-h-0 overflow-y-auto scroll-fade outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-ink",
                className,
            )}
            {...props}
        />
    )
})
ScrollFade.displayName = "ScrollFade"
