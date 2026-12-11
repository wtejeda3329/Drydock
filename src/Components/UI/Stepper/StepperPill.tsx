import {forwardRef, type ComponentProps, type ReactNode} from 'react'
import {CheckIcon, XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlHeight} from '../../../lib/controlSize'

/**
 * StepperPill — one step in a `Stepper`. Mirrors the Figma `StepperPill` set
 * (Status: Upcoming · Active · Complete × State: Default · Hover × Size:
 * Medium · Small).
 *
 * A COMPLETE step is filled and carries a check where its number was; a
 * FAILED one is filled the same (it ran) and carries a ✗ on a red disc there
 * instead (code-first, 2026-11-13: the Figma set has no Failed status yet); an
 * ACTIVE one is outlined in `primary-ink`; an UPCOMING one is a quiet
 * outline. Heights are declared — 58 and 44 — so the row is a row whatever
 * is inside the pills.
 *
 * ⚠️ **Hover only exists where the step can be reached.** A pill you cannot
 * click must not light up under the cursor: a hover state is a promise, and
 * the whole point of this component is that some steps are not yet yours to
 * visit (Tej, 2026-09-24).
 */
export const stepperPillStyles = cva(
    [
        "group/pill relative inline-flex shrink-0 items-center gap-density-xs rounded-pill border transition-colors duration-300",
        "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
    ],
    {
        variants: {
            /* eslint-disable drydock/no-raw-values -- a control's own geometry, measured off the Figma StepperPill set (4920:2914): 58 / 44 tall with a 30px side inset at BOTH sizes. It is not on the spacing scale because it is not spacing — it is the inset a fully-round pill needs to look balanced against its own radius, and it does not move with density or brand. Density reaches the pill through the label's line height. */
            // ★ Heights on the control scale (src/lib/controlSize.ts, Tej 2026-10-31), as tall as the buttons beside
            // a stepper. They were Figma's 58 / 44: the old Medium is `lg` now and the old Small is `sm`; `md` fills
            // in between (docs/size-scale-migration.md).
            size: {
                lg: [controlHeight.lg, "px-[30px]"],
                md: [controlHeight.md, "px-[30px]"],
                sm: [controlHeight.sm, "px-[30px]"],
            },
            /* eslint-enable drydock/no-raw-values */
            status: {
                upcoming: "border-stroke-neutral-subtle bg-transparent",
                active: "border-primary-ink bg-transparent",
                complete: "border-transparent bg-primary-accent",
                failed: "border-transparent bg-primary-accent",
            },
            /** Whether this step can be navigated to. Drives the hover state and nothing else. */
            reachable: {true: "cursor-pointer", false: "cursor-default"},
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31): the active step outlined in `text-primary`, a
             * completed one on the 25 % neutral "on" fill. The compounds below swap the colours.
             */
            generic: {true: "", false: ""},
        },
        compoundVariants: [
            // ⚠️ Hover is a COMPOUND of status and reachability, never status
            // alone. An upcoming step you cannot reach yet looks identical
            // under the cursor as away from it, which is the only honest
            // thing for a control that will not respond.
            {reachable: true, status: "upcoming", className: "hover:border-stroke-primary hover:bg-surface-transparent-primary-25 pressed:border-stroke-primary pressed:bg-surface-transparent-primary-50"},
            // Pressed (src/styles/base.css): a step you can go to presses in 3 % and goes one rung past its hover.
            {reachable: true, className: "pressable transition-[color,background-color,border-color,scale,--dd-overlay] pressed:duration-100 pressed:scale-97 motion-reduce:transition-[color,background-color,border-color,--dd-overlay]"},
            // ⚠️ An OVERLAY, not a different fill. Swapping to
            // `primary-action` on hover would put the ink against a colour
            // chosen for buttons — in CombJelly's dark theme that is a light
            // mint, and white text on it measures 2.6:1. A translucent wash
            // over the accent lifts it visibly and cannot change what the
            // ink is sitting on by more than a few percent.
            {reachable: true, status: ["complete", "failed"], className: "hover:overlay-surface-transparent-10-inverted pressed:overlay-surface-transparent-10-inverted"},
            {generic: true, status: "active", className: "border-text-primary"},
            {generic: true, status: ["complete", "failed"], className: "bg-surface-transparent-primary-25-inverted"},
            {generic: true, reachable: true, status: "upcoming", className: "hover:border-stroke-neutral-primary hover:bg-surface-transparent-primary-10-inverted pressed:border-stroke-neutral-primary pressed:bg-surface-transparent-primary-25-inverted"},
        ],
        defaultVariants: {generic: false, size: "md", status: "upcoming", reachable: false},
    },
)

export type StepperPillVariantProps = VariantProps<typeof stepperPillStyles>
export type StepperStatus = NonNullable<StepperPillVariantProps["status"]>
export type StepperPillSize = NonNullable<StepperPillVariantProps["size"]>

/**
 * Figma: the number is the header face at one step up from the label.
 *
 * ⚠️ `slot` is the width RESERVED for whatever leads the pill, and it is the
 * check's size because the check is the wider of the two — "01" is 19 at
 * medium against the check's 32. Without it a step growing from active to
 * complete widens its own pill by 13px and shoves every step after it
 * sideways, which is the same fault as the label swap one slot to the left
 * (Tej, 2026-09-24).
 */
const typography: Record<StepperPillSize, {number: string; label: string; check: number; slot: string; disc: string; cross: number}> = {
    lg: {number: "header-xl", label: "header-md-semibold", check: 32, slot: "w-[32px]", disc: "size-[28px]", cross: 18},
    md: {number: "header-md", label: "header-md-semibold", check: 28, slot: "w-[28px]", disc: "size-[24px]", cross: 16},
    sm: {number: "header-md", label: "header-xs-semibold", check: 24, slot: "w-[24px]", disc: "size-[20px]", cross: 14},
}

/**
 * ⚠️ A completed pill's ink is `text-primary`, where the Figma binds
 * `Unchanging-Black`.
 *
 * `primary-accent` FLIPS with the theme — dark in the dark theme, light in
 * the light one — and an ink that does not flip can only be right on one
 * side of that. Measured across all six brands: black on the accent is
 * 11.8–14.9:1 in LIGHT (fine, and what the file draws) and 1.76–3.62:1 in
 * DARK, which is under AA everywhere and is what axe caught.
 *
 * `text-primary` follows the theme, so it is the same near-black in light —
 * the file's own look — and white in dark. Worst case across every brand and
 * both themes: 5.41:1. Flagged to Tej 2026-09-24.
 *
 * (`primary-contrast` flips too, but CombJelly lands at 4.08:1 — close, and
 * still under.)
 */
const ink: Record<StepperStatus, {number: string; label: string}> = {
    // Held, a step you can go to shows the active step's ink a moment early: on the deeper held fill the disabled
    // number fell to 2.9:1 (Tej, 2026-12-11, "Keep Text Readable"). Only a reachable pill is ever held (base.css).
    upcoming: {number: "text-text-disabled group-pressed/pill:text-text-primary", label: "text-text-tertiary group-pressed/pill:text-text-primary"},
    active: {number: "text-text-primary", label: "text-text-primary"},
    complete: {number: "text-text-primary", label: "text-text-primary"},
    // The ✗ is the only red: the label stays as readable as a completed one's. See `FailedMark` for why it sits on
    // a disc.
    failed: {number: "text-surface-error-inverted", label: "text-text-primary"},
}

/**
 * ⚠️ The failed ✗ sits on a disc of `surface-error`, in that surface's own
 * ink: the error notification's pairing, 11.1:1 in every brand and theme.
 * A bare `status-error` ✗ on the pill measured 1.83–3.79:1 against the
 * completed fill (CombJelly dark, tinted, the worst), under the 3:1 an icon
 * needs, and `status-error-inverted` was lower still (2026-11-13).
 */
function FailedMark({size}: {size: StepperPillSize}) {
    return (
        <span className={cn("flex items-center justify-center rounded-pill bg-surface-error", typography[size].disc)}>
            <XIcon size={typography[size].cross} weight="bold" className={ink.failed.number} />
        </span>
    )
}

/** What a completed pill says it will do. Figma drew "Return to Step"; Tej
    shortened it (2026-09-24), and shorter matters here — see `StepLabel`. */
export const GO_BACK = "Go Back"

/**
 * The label, and the one a completed step swaps to under the cursor.
 *
 * ⚠️ **The space for "Go Back" is RESERVED, so nothing moves.** Both labels
 * sit in the same grid cell and both stay in flow — the hidden one by
 * `invisible`, which keeps its box — so the cell is always as wide as the
 * longer of the two and the swap happens in place (Tej, 2026-09-24).
 *
 * The alternative was animating the width, and it is not worth it: CSS
 * cannot interpolate an intrinsic width, so a real tween means measuring
 * both labels in JavaScript and feeding the numbers back as custom
 * properties. Reserving costs a few pixels on a completed pill whose label
 * is shorter than "Go Back", and buys back the measurement, the
 * `ResizeObserver` that has to re-run it when the web font swaps, and any
 * chance of the row shifting under the cursor.
 */
function StepLabel({label, size, swap}: {label: ReactNode; size: StepperPillSize; swap: boolean}) {
    if (!swap) return <span className={typography[size].label}>{label}</span>
    return (
        <span className={cn("grid", typography[size].label)}>
            <span aria-hidden className="col-start-1 row-start-1 whitespace-nowrap group-hover/pill:invisible">
                {label}
            </span>
            {/* `invisible`, not `hidden` — visibility keeps the box, and the
                box is the whole point. `display: none` would let the cell
                shrink back to the label and the pill would jump. */}
            <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap group-hover/pill:visible">
                {GO_BACK}
            </span>
        </span>
    )
}

export type StepperPillProps = Omit<ComponentProps<"button">, "type"> & {
    status?: StepperStatus
    size?: StepperPillSize
    /** Neutral instead of brand-tinted, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** The step's number. Rendered where the check goes once it is complete. */
    index?: number
    label: ReactNode
    /**
     * Can this step be navigated to? `false` renders it inert — no hover, no
     * tab stop — and says so to assistive tech.
     */
    reachable?: boolean
    /** The step the person is on. Sets `aria-current="step"`. */
    current?: boolean
}

export const StepperPill = forwardRef<HTMLButtonElement, StepperPillProps>(
    ({status = "upcoming", size = "md", generic = false, index, label, reachable = false, current = false, className, ...props}, ref) => {
        const type = typography[size]
        const colours = ink[status]
        const failed = status === "failed"
        // A step behind you (done or failed) is the only one that offers to
        // take you back, so it is the only one that swaps its label.
        const swap = reachable && (status === "complete" || failed)
        const name = typeof label === "string" ? label : "this step"
        return (
            <button
                ref={ref}
                type="button"
                // ⚠️ `disabled`, not just unstyled. An unreachable step is not
                // a control yet: it must be out of the tab order and announced
                // as unavailable, or a keyboard user tabs onto something that
                // will not answer.
                disabled={!reachable}
                aria-current={current ? "step" : undefined}
                // The visible text swaps on hover, so the ACCESSIBLE NAME is
                // stated once and stays put — a name that changes under the
                // cursor is a name that gets announced twice.
                // A failed step says so in words too: the ✗ is hidden from
                // assistive tech like the check and the number.
                aria-label={swap ? `Go back to ${name}${failed ? " (failed)" : ""}` : undefined}
                className={cn(stepperPillStyles({size, status, reachable, generic}), className)}
                {...props}
            >
                {/* One slot, one width, whichever of the three is in it. */}
                <span aria-hidden className={cn("flex shrink-0 items-center justify-center", type.slot)}>
                    {status === "complete" ? (
                        <CheckIcon size={type.check} weight="bold" className={colours.number} />
                    ) : failed ? (
                        <FailedMark size={size} />
                    ) : (
                        index !== undefined && (
                            <span className={cn(type.number, colours.number)}>{String(index).padStart(2, "0")}</span>
                        )
                    )}
                </span>
                {/* ⚠️ `flex items-center`, not a bare span. Two spans of
                    DIFFERENT font sizes in a flex row share the row's
                    baseline, so the 16px number and the 12px label sat with
                    their ink bottoms on the same line — measured 32 and 32
                    inside a 44 pill, which puts the number's optical centre
                    2.5px above the label's and reads as "the number is
                    bottom-aligned" (Tej, 2026-09-24). Figma centres them.
                    Giving the label its own centring box makes each side
                    centre its own ink, which is what optical alignment
                    between two sizes actually means. */}
                <span className={cn("flex items-center", colours.label)}>
                    <StepLabel label={label} size={size} swap={swap} />
                    {failed && !swap && <span className="sr-only"> (failed)</span>}
                </span>
            </button>
        )
    },
)
StepperPill.displayName = "StepperPill"
