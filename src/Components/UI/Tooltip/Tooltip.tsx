import {createContext, useContext, useEffect, useRef, type ComponentProps, type ReactElement, type ReactNode, useState, type HTMLAttributes, type Ref} from 'react'
import {Tooltip as BaseTooltip} from '@base-ui/react/tooltip'
import {cn} from '../../../lib/cn'
import {useTokenScope} from '../../../lib/tokenScope'

/**
 * Tooltip — mirrors the Figma `Tooltip` set 1:1
 * (Supporting text × Arrow: None · Bottom center/left/right · Top center · Left · Right).
 *
 * Built on Base UI Tooltip: opens on hover after `delay` (300ms — Drydock
 * doesn't make its users wait or guess; Base UI's own default is 600) and
 * instantly on keyboard focus, and closes on Escape. On a touch screen, where
 * nothing hovers, a tap opens a tooltip only where the tap does nothing else:
 * an info glyph (`openOnClick`) or a target that isn't a control. A control's
 * tap is its action and shows no label. Base UI treats the tooltip as a visual hint —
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
    /** Hover delay in ms before opening. Drydock default 300; inside a `TooltipProvider`, the provider's `delay`. */
    delay?: number
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    /** Never open. */
    disabled?: boolean
    /**
     * Clicking (or tapping) the target toggles the tooltip as well — for info glyphs, which have no other action.
     * On a touch screen it is the only way a tooltip on a button opens: without it a tap just runs the button.
     */
    openOnClick?: boolean
    /** Extra classes for the popup. */
    className?: string
}

/** Spacing `xs` — the gap between target and tooltip (the arrow sits inside it). */
const SIDE_OFFSET = 8

/** Hover delay. Drydock doesn't make its users wait or guess (Tej, 2026-09-06). */
export const TOOLTIP_DELAY = 300

/**
 * Set by `TooltipProvider`. A tooltip under one leaves its delay to the provider: Base UI lets a trigger's own `delay`
 * win over its provider's, so a Tooltip that always passed its 300 ms default made a provider's `delay` do nothing.
 */
const InTooltipProvider = createContext(false)

/**
 * What a tap already means something on: a control. A tooltip on one of these never opens on a tap (unless it is
 * an info glyph that says so with `openOnClick`): the tap is the control's action.
 */
const CONTROL = [
    'a[href]',
    'button',
    'input',
    'select',
    'textarea',
    'summary',
    '[role="button"]',
    '[role="link"]',
    '[role="tab"]',
    '[role="menuitem"]',
    '[role="menuitemcheckbox"]',
    '[role="menuitemradio"]',
    '[role="option"]',
    '[role="switch"]',
    '[role="checkbox"]',
    '[role="radio"]',
].join(', ')

export function Tooltip({
    children,
    content,
    supporting,
    side = "top",
    align = "center",
    arrow = true,
    delay,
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
    const inProvider = useContext(InTooltipProvider)
    // The trigger's element, to ask what it is when it's tapped.
    const target = useRef<HTMLElement | null>(null)
    // A parent that renders this tooltip as its own trigger (AlertDialogue, Menu) hands us its ref and handlers; keep both.
    const mergedRef = (el: HTMLElement | null) => {
        target.current = el
        triggerRef(el)
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
    }
    // A touch screen has no hover, so a tooltip that only opens on hover never opens at all there (Tej 2026-09-14:
    // "tooltips didn't work at all on mobile. You need to be able to open them with a tap"). So on a coarse pointer a
    // tap opens one, and a second tap or a tap outside closes it — but ONLY where the tap does nothing else. Every
    // tooltip used to take that path, and on a button that does something the tap ran the button AND left its label
    // hanging over the page until the next tap somewhere else (Tej, 2026-12-06, Dock's Show Dark button on his phone:
    // "the tooltip is sticking"). His ruling: a tap on a control just runs it, as in iOS and Android apps; its label
    // shows on hover and keyboard focus. Info glyphs, which do nothing else, still open on a tap (`openOnClick`), and
    // so does a target that isn't a control at all.
    const [coarse, setCoarse] = useState(false)
    useEffect(() => {
        if (typeof matchMedia !== 'function') return
        const q = matchMedia('(pointer: coarse)')
        const read = () => setCoarse(q.matches)
        read()
        q.addEventListener('change', read)
        return () => q.removeEventListener('change', read)
    }, [])
    // Asked when it is pressed, never while rendering: what the trigger IS is only known once it's on the page.
    const tapOpens = () => openOnClick || (coarse && target.current !== null && !target.current.matches(CONTROL))
    // Click-to-open needs the open state in hand: hover / focus / Escape still flow through Base UI, a click toggles.
    const [internal, setInternal] = useState(defaultOpen ?? false)
    // Whether the current opening came from a click: a click always opens; a second click closes only what a click opened,
    // so clicking a glyph the pointer already hovered open never snaps it shut.
    const [clickOpened, setClickOpened] = useState(false)
    // The same, readable from Base UI's close callback whatever render it closed over.
    const pressed = useRef(false)
    // A finger is on the trigger. The focus a touch brings is the press's, never the keyboard's, so it opens nothing.
    // A real browser already says so (`:focus-visible` is false after a touch) — but a tap made by a script is focus
    // the browser calls visible, so the label opened over the tapped button, and whether the click then closed it
    // was a race: the `OnATouchScreen` story passed under Vitest and failed in the built Storybook (2026-12-06).
    // Drydock doesn't lean on that: from a touch's start to its click, focus opens no tooltip.
    const touched = useRef(false)
    const isOpen = open ?? internal
    const change = (next: boolean, details?: {reason?: string; allowPropagation?: () => void}) => {
        // Escape closes the tooltip AND whatever it sits in. A tooltip is a hint, not a layer anyone opened: holding the
        // key back made the first Escape in a dialog close only the tooltip (Tej, 2026-10-22, a dialog's refresh button).
        if (details?.reason === 'escape-key') details.allowPropagation?.()
        // Base UI closes a tooltip when its trigger is pressed; with click-to-open the press is the opening gesture, so ignore that close.
        if (!next && details?.reason === 'trigger-press' && tapOpens()) return
        // What a press opened, a hover-out doesn't close. A touch screen fires pointerleave as the finger lifts, which Base
        // UI reads as the pointer leaving the trigger: every tapped tooltip shut 26ms after it opened, so on a phone an info
        // glyph showed nothing (combjelly.io's account page, 2026-11-23). A second press, a press outside, or Escape closes it.
        if (!next && details?.reason === 'trigger-hover' && pressed.current) return
        // The focus a touch brought (see `touched`): the tap itself decides what opens, in `onClick`.
        if (next && details?.reason === 'trigger-focus' && touched.current) return
        setInternal(next)
        if (!next) {
            setClickOpened(false)
            pressed.current = false
        }
        onOpenChange?.(next)
    }
    const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
        touched.current = e.pointerType === 'touch'
        rest.onPointerDown?.(e)
    }
    // A touch that ends without a click (it turned into a scroll), or focus leaving: the touch is over.
    const onPointerCancel = (e: React.PointerEvent<HTMLElement>) => {
        touched.current = false
        rest.onPointerCancel?.(e)
    }
    const onBlur = (e: React.FocusEvent<HTMLElement>) => {
        touched.current = false
        rest.onBlur?.(e)
    }
    const onClick = (e: React.MouseEvent<HTMLElement>) => {
        // The click is the end of a touch: the focus it brought came before this.
        touched.current = false
        // A control's own press: nothing of the tooltip's. The click goes on untouched — a link still leaves, a submit
        // still submits, and whatever the control sits in still hears it.
        if (!tapOpens()) {
            rest.onClick?.(e)
            return
        }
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
            <BaseTooltip.Trigger
                ref={mergedRef}
                render={children}
                delay={delay ?? (inProvider ? undefined : TOOLTIP_DELAY)}
                {...rest}
                onClick={onClick}
                onPointerDown={onPointerDown}
                onPointerCancel={onPointerCancel}
                onBlur={onBlur}
            />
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
    return (
        <InTooltipProvider.Provider value={true}>
            <BaseTooltip.Provider delay={delay} {...props} />
        </InTooltipProvider.Provider>
    )
}
