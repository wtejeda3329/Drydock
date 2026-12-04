import {useEffect, useRef, type ComponentProps, type ReactElement, type ReactNode, useState, type HTMLAttributes, type Ref} from 'react'
import {Tooltip as BaseTooltip} from '@base-ui/react/tooltip'
import {cn} from '../../../lib/cn'
import {useTokenScope} from '../../../lib/tokenScope'

/**
 * Tooltip — mirrors the Figma `Tooltip` set 1:1
 * (Supporting text × Arrow: None · Bottom center/left/right · Top center · Left · Right).
 *
 * Built on Base UI Tooltip: opens on hover after `delay` (300ms — Drydock
 * doesn't make its users wait or guess; Base UI's own default is 600) and
 * instantly on keyboard focus, and closes on Escape. Base UI treats the tooltip as a visual hint —
 * the trigger's own accessible name (`aria-label`, its text) carries the
 * label for assistive tech, so nothing is announced twice. The
 * popup is the inverted base surface with `corner-xs`, `sm` side padding and
 * `density-xs` vertical padding; the title is `body-xs-semibold` (12px — one
 * of Tej's type-floor exceptions) and the optional supporting text is
 * `body-xs` in secondary inverted ink.
 *
 * Figma's arrow variants map to `side` × `align`: "Bottom center" is the
 * default (`side="top"`, tooltip above the target, arrow pointing down);
 * "Bottom left/right" are `align="start"/"end"`; "Top center" is
 * `side="bottom"`; "Left"/"Right" are `side="right"`/`"left"`.
 *
 * Wrap `TooltipProvider` around a group (toolbars, tab bars) so that once one
 * tooltip has opened, moving to the next opens it instantly.
 *
 * The popup is portaled into the nearest `[data-brand]` ancestor of the
 * trigger (falling back to the body), so brand / theme / density tokens
 * resolve even when an app scopes them to a subtree rather than `<html>`.
 */
export type TooltipSide = "top" | "bottom" | "left" | "right"
export type TooltipAlign = "start" | "center" | "end"

export type TooltipProps = Omit<HTMLAttributes<HTMLElement>, 'children' | 'content' | 'className'> & {ref?: Ref<HTMLElement>} & {
    /** The element that gets the tooltip. It must forward its ref and spread unknown props (every Drydock control does). */
    children: ReactElement
    /** The title line (Figma: text). */
    content: ReactNode
    /** A second paragraph in secondary ink (Figma: Supporting text). Enables wrapping. */
    supporting?: ReactNode
    /** Which side of the target the tooltip sits on. Flips automatically when it would collide. */
    side?: TooltipSide
    /** Alignment along that side — moves the arrow to the start / end of the tooltip. */
    align?: TooltipAlign
    /** Show the 16 × 6 arrow pointing at the target. */
    arrow?: boolean
    /** Hover delay in ms before opening. Drydock default 300. A `TooltipProvider` that sets `delay` wins. */
    delay?: number
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Never open. */
    disabled?: boolean
    /** Clicking (or tapping) the target toggles the tooltip as well — for info glyphs, which have no other action. */
    openOnClick?: boolean
    /** Extra classes for the popup. */
    className?: string
}

/** Spacing `xs` — the gap between target and tooltip (the arrow sits inside it). */
const SIDE_OFFSET = 8

/** Hover delay. Drydock doesn't make its users wait or guess (Tej, 2026-09-06). */
export const TOOLTIP_DELAY = 300

export function Tooltip({
    children,
    content,
    supporting,
    side = "top",
    align = "center",
    arrow = true,
    delay = TOOLTIP_DELAY,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    openOnClick = false,
    className,
    ref,
    ...rest
}: TooltipProps) {
    const [container, triggerRef] = useTokenScope()
    // A parent that renders this tooltip as its own trigger (AlertDialogue, Menu) hands us its ref and handlers; keep both.
    const mergedRef = (el: HTMLElement | null) => {
        triggerRef(el)
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
    }
    // A touch screen has no hover, so a tooltip that only opens on hover never opens at all there. On a coarse pointer
    // every tooltip takes the click-to-open path — a tap opens it, a second tap or a tap outside closes it (Tej
    // 2026-09-14: "tooltips didn't work at all on mobile. You need to be able to open them with a tap").
    const [coarse, setCoarse] = useState(false)
    useEffect(() => {
        if (typeof matchMedia !== 'function') return
        const q = matchMedia('(pointer: coarse)')
        const read = () => setCoarse(q.matches)
        read()
        q.addEventListener('change', read)
        return () => q.removeEventListener('change', read)
    }, [])
    const tapToOpen = openOnClick || coarse
    // Click-to-open needs the open state in hand: hover / focus / Escape still flow through Base UI, a click toggles.
    const [internal, setInternal] = useState(defaultOpen ?? false)
    // Whether the current opening came from a click: a click always opens; a second click closes only what a click opened,
    // so clicking a glyph the pointer already hovered open never snaps it shut.
    const [clickOpened, setClickOpened] = useState(false)
    // The same, readable from Base UI's close callback whatever render it closed over.
    const pressed = useRef(false)
    const isOpen = open ?? internal
    const change = (next: boolean, details?: {reason?: string; allowPropagation?: () => void}) => {
        // Escape closes the tooltip AND whatever it sits in. A tooltip is a hint, not a layer anyone opened: holding the
        // key back made the first Escape in a dialog close only the tooltip (Tej, 2026-10-22, a dialog's refresh button).
        if (details?.reason === 'escape-key') details.allowPropagation?.()
        // Base UI closes a tooltip when its trigger is pressed; with click-to-open the press is the opening gesture, so ignore that close.
        if (!next && tapToOpen && details?.reason === 'trigger-press') return
        // What a press opened, a hover-out doesn't close. A touch screen fires pointerleave as the finger lifts, which Base
        // UI reads as the pointer leaving the trigger: every tapped tooltip shut 26ms after it opened, so on a phone an info
        // glyph showed nothing (combjelly.io's account page, 2026-11-23). A second press, a press outside, or Escape closes it.
        if (!next && tapToOpen && details?.reason === 'trigger-hover' && pressed.current) return
        setInternal(next)
        if (!next) {
            setClickOpened(false)
            pressed.current = false
        }
        onOpenChange?.(next)
    }
    const onClick = (e: React.MouseEvent) => {
        // An info glyph inside a <label> would otherwise activate the label and move focus to its control.
        e.preventDefault()
        e.stopPropagation()
        if (isOpen && clickOpened) change(false)
        else {
            change(true)
            setClickOpened(true)
            pressed.current = true
        }
    }
    return (
        <BaseTooltip.Root open={isOpen} onOpenChange={(next, details) => change(next, details)} disabled={disabled}>
            <BaseTooltip.Trigger ref={mergedRef} render={children} delay={delay} {...rest} onClick={tapToOpen ? onClick : rest.onClick} />
            <BaseTooltip.Portal container={container}>
                {/* The top layer: Modal and Menu are z-50, a Snackbar z-60 (a toast fired from a modal must
                    show), a tooltip z-70 — the Snackbar's own Dismiss tooltip sat behind it (Tej, 2026-12-03). */}
                <BaseTooltip.Positioner side={side} align={align} sideOffset={SIDE_OFFSET} className="z-70">
                    <BaseTooltip.Popup
                        role="tooltip"
                        data-slot="tooltip"
                        className={cn(
                            "relative flex flex-col gap-xs px-sm py-density-xs rounded-xs",
                            "bg-surface-elevation-0-inverted text-text-primary-inverted body-xs-semibold",
                            // Figma's supporting-text frame is 326 wide; there is no width token for this. Every tooltip wraps at it (Tej 2026-09-08).
                            "max-w-[326px]",
                            "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
                            "data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95 data-instant:transition-none",
                            className,
                        )}
                    >
                        <div>{content}</div>
                        {supporting != null && <div className="body-xs text-text-secondary-inverted">{supporting}</div>}
                        {arrow && (
                            <BaseTooltip.Arrow
                                className={cn(
                                    "data-[side=top]:bottom-[-6px]",
                                    "data-[side=bottom]:top-[-6px] data-[side=bottom]:rotate-180",
                                    "data-[side=left]:right-[-11px] data-[side=left]:-rotate-90",
                                    "data-[side=right]:left-[-11px] data-[side=right]:rotate-90",
                                )}
                            >
                                <svg width="16" height="6" viewBox="0 0 16 6" aria-hidden className="block fill-surface-elevation-0-inverted">
                                    <path d="M0 0h16L8 6Z" />
                                </svg>
                            </BaseTooltip.Arrow>
                        )}
                    </BaseTooltip.Popup>
                </BaseTooltip.Positioner>
            </BaseTooltip.Portal>
        </BaseTooltip.Root>
    )
}

/** Shares the hover delay across a group so the second tooltip opens instantly once the first has. */
export function TooltipProvider({delay = TOOLTIP_DELAY, ...props}: ComponentProps<typeof BaseTooltip.Provider>) {
    return <BaseTooltip.Provider delay={delay} {...props} />
}
