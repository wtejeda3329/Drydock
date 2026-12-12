import {cva, type VariantProps} from 'class-variance-authority'
import {type ReactNode, useEffect, useRef} from 'react'
import {cn} from '../../../lib/cn'
import {keepRingInView, useScrollsSideways} from '../../../lib/ringRoom'
import {StepperPill, type StepperPillSize, type StepperStatus} from './StepperPill'

/**
 * Stepper — mirrors the Figma `Stepper` set (Orientation: Horizontal ·
 * Vertical × Size: Medium · Small): a row or column of `StepperPill`s joined
 * by connectors.
 *
 * ⚠️ **Which steps you can click is the whole design.** Backwards is always
 * allowed — you have been there. Forwards is allowed only when every step
 * between here and there is COMPLETE, because a step's required fields are
 * what make the next one meaningful (Tej, 2026-09-24). A step you cannot
 * reach has no hover state at all: a hover is a promise.
 *
 * The component does not know what "required" means for your form — you tell
 * it, by marking a step `complete`. Everything else follows from that.
 */
const CONNECTOR = "shrink-0 bg-stroke-neutral-subtle"

export const stepperStyles = cva("flex", {
    variants: {
        orientation: {
            horizontal: [
                "w-full items-center",
                // ⚠️ A horizontal stepper SIDE-SCROLLS on a narrow screen
                // (Tej, 2026-09-24). Four steps do not fit a phone, and the
                // alternatives are both worse: wrapping turns a sequence into
                // a paragraph, and shrinking truncates the labels that say
                // what the steps are. No visible scrollbar — it would sit
                // under the pills.
                "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            ],
            vertical: "flex-col items-start",
        },
    },
    defaultVariants: {orientation: "horizontal"},
})

export type StepperVariantProps = VariantProps<typeof stepperStyles>
export type StepperOrientation = NonNullable<StepperVariantProps["orientation"]>

export type Step = {
    label: ReactNode
    /**
     * Its required fields are satisfied.
     *
     * ⚠️ This is what gates going FORWARD, not just what draws the tick. You
     * can jump to a later step only when every step before it is complete.
     */
    complete?: boolean
    /**
     * It ran and did not succeed: a red ✗ where the tick goes (Tej,
     * 2026-11-13). Fleet's Set Up history opened a run whose checks had
     * failed, and the stepper put a tick on Checks while the page said
     * "Checks failed".
     *
     * ⚠️ Display only, like the tick. It does not change which steps can be
     * reached: a flow that carries on past a failed step (to retry it, or to
     * finish the rest) still marks that step `complete`.
     */
    failed?: boolean
}

export type StepperProps = {
    steps: Step[]
    /** Index of the step the person is on. */
    current: number
    /** Called with the index of a step that was clicked. Omit for a read-only stepper. */
    onStepChange?: (index: number) => void
    orientation?: StepperOrientation
    size?: StepperPillSize
    /** Neutral pills instead of brand-tinted, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /**
     * Override which steps can be navigated to. The default is the rule
     * above: anything behind you, plus anything whose preceding steps are
     * all complete.
     */
    canNavigateTo?: (index: number) => boolean
    /** Names the list for assistive tech. */
    label?: string
    className?: string
}

/** Backwards always; forwards only once everything in between is done. */
function defaultReachable(steps: Step[], current: number, index: number): boolean {
    if (index === current) return false
    if (index < current) return true
    return steps.slice(0, index).every((step) => step.complete === true)
}

function statusOf(steps: Step[], current: number, index: number): StepperStatus {
    if (index === current) return "active"
    // ⚠️ A step AHEAD of you is always drawn in its default state, however
    // complete it technically is (Tej, 2026-09-24). This read the other way
    // — `complete` is the step's own flag, so draw it wherever you are
    // standing — and the result was a stepper that contradicted itself:
    // walk the whole flow, go back to step 1, and Shipping was ticked while
    // Plan was not, purely because one product's "done" flag happened to
    // survive the trip back and the other's did not.
    //
    // The tick means "you have been through this and it is behind you". In
    // front of you it means nothing yet, whatever the data says.
    //
    // ⚠️ Display only. `complete` still gates FORWARD navigation
    // (`defaultReachable`), so a step you finished stays reachable from
    // behind — it just does not wear the tick until you are past it again.
    //
    // A failed step behind you wears its ✗ instead, by the same rule.
    if (index < current && steps[index]?.failed) return "failed"
    if (index < current && steps[index]?.complete) return "complete"
    return "upcoming"
}

/** The 4px past the last step that keeps a focused step's ring in the row (see the row's classes). */
const RING_ROOM = 4
const ringInView = keepRingInView(RING_ROOM)
/** Whether the row runs right to left, where its start is its right edge. */
const rtl = (row: HTMLElement) => getComputedStyle(row).direction === "rtl"
/**
 * How far an edge of a step is from the row's start, in either direction: `offsetLeft` ignores the row's own scroll,
 * so this holds however far it has scrolled. The steps share the row's offset parent (the row isn't positioned).
 */
const fromStart = (row: HTMLElement, step: HTMLElement, edge: "start" | "end") => {
    const left = step.offsetLeft - row.offsetLeft
    const right = left + step.offsetWidth
    if (rtl(row)) return row.clientWidth - (edge === "start" ? right : left)
    return edge === "start" ? left : right
}
/** Where the steps end, from the row's start: past its width, they don't fit and the row scrolls. */
const stepsEnd = (row: HTMLElement) => {
    const last = row.lastElementChild as HTMLElement | null
    return last ? fromStart(row, last, "end") : 0
}
const stepsOverflow = (row: HTMLElement) => stepsEnd(row) > row.clientWidth + 0.5

export function Stepper({
    steps,
    current,
    onStepChange,
    orientation = "horizontal",
    size = "md",
    generic = false,
    canNavigateTo,
    label = "Progress",
    className,
}: StepperProps) {
    const horizontal = orientation === "horizontal"
    // ⚠️ A horizontal stepper that side-scrolls keeps the CURRENT step in view
    // (2026-11-01, Fleet's Set Up on a phone): left alone it stayed at the
    // start, so three steps in, the step you were on was off the screen. The
    // row scrolls, not the page, so it never jumps the page under someone.
    const list = useRef<HTMLOListElement>(null)
    // Re-watched when the steps change, or the orientation does: a flip renders a new row.
    const scrolls = useScrollsSideways(list, stepsOverflow, `${orientation} ${steps.length}`)
    useEffect(() => {
        const row = list.current
        const item = row?.children[current] as HTMLElement | undefined
        // How far the steps reach past the row: measured off the steps, never the end's ring room, which a row only
        // gets once it scrolls.
        const end = row ? stepsEnd(row) - row.clientWidth : 0
        if (!horizontal || !row || !item || end <= 0) return
        // Centred in the stepper's box, which the row overhangs at its start only, and never into the end's room: that
        // is for a focused last step's ring, so a current last step sits at the box's edge, where it always did.
        // Right to left, the row scrolls the other way: its scrollLeft runs from 0 down to minus its overflow.
        const box = row.clientWidth + RING_ROOM
        const left = Math.min(end, Math.max(0, fromStart(row, item, "start") - (box - item.offsetWidth) / 2))
        row.scrollTo({left: rtl(row) ? -left : left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"})
    }, [current, horizontal])
    const stepList = (
        <ol
            ref={list}
            aria-label={label}
            onFocus={horizontal ? ringInView : undefined}
            className={cn(
                stepperStyles({orientation}),
                "list-none",
                // ★ Room for a focused step's ring (2026-12-11). A scroller clips at its padding box, and the pills
                // touched this one's edges, so the ring (2px, 2px out) was cut off above, below and at the ends. The row
                // reaches 4px past the stepper's box above, below and at its START and pads it back, so the pills sit
                // where they did (it stretches to the box's width plus the room, where it was `w-full`). Never past its
                // END: a box past the end widens the page (or panel) it touches, and a phone's page wobbles sideways
                // (found in review the same day). The end's room is a 4px spacer after the last step, there only when
                // the row scrolls, and `scroll-padding` and `ringInView` keep a focused step clear of both edges. The room takes no
                // pointer, so it can't catch clicks meant for whatever is within 4px of the stepper; the steps take
                // theirs back.
                // eslint-disable-next-line drydock/no-raw-values -- the focus ring's reach (outline 2 + offset 2 on StepperPill), not spacing
                horizontal ? "w-auto -my-[4px] -ms-[4px] py-[4px] ps-[4px] scroll-px-[4px] pointer-events-none *:pointer-events-auto" : className,
                // The end's room, only while the row scrolls (Tej's pick "Room at the Start", 2026-12-11). A pixel past
                // the ring's 4: a scroll ends on a whole pixel, so steps that end on a fraction of one kept that much
                // of the last ring hidden (0.3px, measured 2026-12-12).
                horizontal && scrolls && "after:w-[5px] after:shrink-0 after:content-['']",
            )}
        >
            {steps.map((step, index) => {
                const status = statusOf(steps, current, index)
                const reachable = Boolean(onStepChange) && (canNavigateTo?.(index) ?? defaultReachable(steps, current, index))
                return (
                    <li
                        key={index}
                        className={cn("flex shrink-0", horizontal ? "items-center" : "flex-col items-start")}
                    >
                        <StepperPill
                            status={status}
                            size={size}
                            generic={generic}
                            index={index + 1}
                            label={step.label}
                            reachable={reachable}
                            current={index === current}
                            onClick={reachable ? () => onStepChange?.(index) : undefined}
                        />
                        {/* The connector belongs to the step BEFORE the gap, so
                            the last one does not trail a line into nothing. */}
                        {index < steps.length - 1 && (
                            <span
                                aria-hidden
                                className={cn(
                                    CONNECTOR,
                                    horizontal
                                        ? "mx-density-sm h-px w-[40px]"
                                        : // Vertical: the line drops from under the
                                          // NUMBER, not from the middle of the pill,
                                          // so the column reads as one spine. The
                                          // inset is the pill's own, which is why it
                                          // is the same literal — see StepperPill.
                                          // eslint-disable-next-line drydock/no-raw-values -- aligns to the pill's Figma-spec'd 30px inset, not to the spacing scale
                                          "my-density-sm ml-[30px] h-[40px] w-px",
                                )}
                            />
                        )}
                    </li>
                )
            })}
        </ol>
    )
    if (!horizontal) return stepList
    // The stepper's box, which `className` sizes and places as it did the row: the row's room spills past it.
    return <div className={cn("flex w-full min-w-0 flex-col", className)}>{stepList}</div>
}
