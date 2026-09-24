import {cva, type VariantProps} from 'class-variance-authority'
import type {ReactNode} from 'react'
import {cn} from '../../../lib/cn'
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
}

export type StepperProps = {
    steps: Step[]
    /** Index of the step the person is on. */
    current: number
    /** Called with the index of a step that was clicked. Omit for a read-only stepper. */
    onStepChange?: (index: number) => void
    orientation?: StepperOrientation
    size?: StepperPillSize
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
    // ⚠️ COMPLETE is the step's own flag, not "index < current". Somebody can
    // step back over a finished step, and it is still finished — drawing it
    // as upcoming because they are standing behind it would lose the one
    // piece of state the stepper is carrying.
    if (steps[index]?.complete) return "complete"
    return "upcoming"
}

export function Stepper({
    steps,
    current,
    onStepChange,
    orientation = "horizontal",
    size = "md",
    canNavigateTo,
    label = "Progress",
    className,
}: StepperProps) {
    const horizontal = orientation === "horizontal"
    return (
        <ol aria-label={label} className={cn(stepperStyles({orientation}), "list-none", className)}>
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
}
