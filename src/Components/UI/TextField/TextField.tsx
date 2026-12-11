import {type ComponentProps, forwardRef, type ReactNode, useCallback, useImperativeHandle, useLayoutEffect, useRef} from 'react'
import {Field} from '@base-ui/react/field'
import {Input} from '@base-ui/react/input'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {InfoIcon, WarningCircleIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {controlMinHeight} from '../../../lib/controlSize'
import {RequiredMark} from './RequiredMark'
import {Tooltip} from '../Tooltip/Tooltip'

/**
 * TextField — mirrors the Figma `Text Field` set 1:1
 * (Size: Small · Medium · Large · Display × State: Rest · Hover · Active ·
 * Error · Disabled × Value), with the optional label, label tooltip, leading /
 * trailing icons and helper / error text.
 *
 * Built on Base UI Field + Input: the label is wired to the input, helper text
 * becomes its description, the error is announced, and the root exposes
 * `data-focused` / `data-invalid` / `data-disabled` / `data-filled`, which the
 * box styles read (Figma Active = focused, Error = invalid).
 *
 * The box is `surface-transparent-primary-10` with a `stroke-primary` outline
 * and `corner-sm`; hover lifts the fill to `-25` and the outline to
 * `surface-transparent-primary-action-50` (Tej 2026-09-07); while focused the hover
 * treatment is suppressed so the active state reads even with the pointer still
 * over the box, and focus turns the outline
 * `primary-ink`, error turns it `status-error` (and the label, with a
 * warning icon). Sizes set the text style (body lg / xl / 2xl medium, display
 * sm medium) and icon sizes; Display also widens padding and corners.
 *
 * `multiline` swaps the input for a textarea that GROWS with its content —
 * the whole value stays visible however many lines it takes, which is what a
 * title field wants (Tej, 2026-09-20; Dock had been hand-copying these box
 * styles onto its own textarea because there was no variant for it). `rows`
 * sets the starting height and `maxRows` caps it, after which the box scrolls.
 */
export const textFieldBoxStyles = cva(
    [
        "group/box flex w-full rounded-sm border",
        "px-md transition-all duration-300",
        "group-data-invalid:border-status-error",
    ],
    {
        variants: {
            // ★ The box's height is the control scale (src/lib/controlSize.ts, Tej 2026-10-31), a minimum so a
            // multi-line field still grows. They were 55 / 58 / 61 / 76, three sizes three pixels apart; each step
            // keeps the look of the old size that maps to it (docs/size-scale-migration.md): `lg` the old Medium,
            // `xl` the old Large, `display` the old Display, now `2xl` (72) tall.
            size: {
                sm: [controlMinHeight.sm, "gap-2xs body-sm-medium"],
                md: [controlMinHeight.md, "gap-2xs body-sm-medium"],
                lg: [controlMinHeight.lg, "gap-2xs body-md-medium"],
                xl: [controlMinHeight.xl, "gap-2xs body-lg-medium"],
                display: [controlMinHeight["2xl"], "gap-xs px-xl rounded-md display-3xl-medium"],
            },
            /** A growing textarea starts at the top of the box; icons beside it
                align to the first line rather than floating to the middle. */
            /**
             * Neutral instead of brand-tinted (Tej, 2026-10-31: internal and text-heavy pages are generic): a 10 %
             * neutral fill and the neutral stroke, a brighter neutral outline on hover, and a strong neutral outline
             * while focused, as `SearchBar generic`. Active beats hover in both: the pointer is still over the box
             * after the click, so the rest fill and the focused outline must win.
             */
            generic: {
                false: [
                    "border-stroke-primary bg-surface-transparent-primary-10",
                    "hover:bg-surface-transparent-primary-25 hover:border-surface-transparent-primary-action-50",
                    "group-data-focused:bg-surface-transparent-primary-10! group-data-focused:border-primary-ink! data-focused:bg-surface-transparent-primary-10! data-focused:border-primary-ink!",
                    // Read-only (Tej, 2026-12-11: "Read-Only Text Fields"): no fill and no hover, so it reads as fixed. Its
                    // text still selects and copies, and focus still shows (the outline above), for the keyboard. Focused,
                    // it keeps no fill: the focused rest fill above is `!`, so this restates it with one more condition.
                    "has-[[readonly]]:bg-transparent has-[[readonly]]:hover:bg-transparent has-[[readonly]]:hover:border-stroke-primary",
                    "has-[[readonly]]:group-data-focused:bg-transparent! has-[[readonly]]:data-focused:bg-transparent!",
                ],
                true: [
                    "border-stroke-neutral-primary bg-surface-transparent-neutral-10",
                    "hover:bg-surface-transparent-primary-10-inverted hover:border-surface-transparent-primary-50-inverted",
                    "group-data-focused:bg-surface-transparent-neutral-10! group-data-focused:border-text-secondary! data-focused:bg-surface-transparent-neutral-10! data-focused:border-text-secondary!",
                    "has-[[readonly]]:bg-transparent has-[[readonly]]:hover:bg-transparent has-[[readonly]]:hover:border-stroke-neutral-primary",
                    "has-[[readonly]]:group-data-focused:bg-transparent! has-[[readonly]]:data-focused:bg-transparent!",
                ],
            },
            multiline: {
                true: "items-start py-density-sm",
                false: "items-center",
            },
        },
        defaultVariants: {generic: false, size: "md", multiline: false},
    },
)

export type TextFieldVariantProps = VariantProps<typeof textFieldBoxStyles>
export type TextFieldSize = NonNullable<TextFieldVariantProps["size"]>

/** Phosphor icon sizes per size (Figma: leading 16 / 18 / 20 / 28, trailing 18 / 20 / 20 / 28). */
export const textFieldIconSize: Record<TextFieldSize, {leading: number; trailing: number}> = {
    sm: {leading: 16, trailing: 18},
    md: {leading: 16, trailing: 18},
    lg: {leading: 18, trailing: 20},
    xl: {leading: 20, trailing: 20},
    display: {leading: 28, trailing: 28},
}

/**
 * Keeps a textarea exactly as tall as its content.
 *
 * A CALLBACK ref, not a layout effect on a plain ref: a field inside a modal
 * mounts AFTER the owning component's effects have run, so the ref is still
 * null then and the box comes back one row tall on reopen. The observer
 * watches WIDTH only — observing its own height means every fit retriggers the
 * observer, which fits again a frame later and the box visibly settles in two
 * steps while you type. A web font landing after the first measure re-wraps
 * the value, so `fonts.ready` gets one more pass.
 *
 * ★ It also fits on every `input` (2026-12-10): a field without `value` (its
 * own `defaultValue`, or none) never re-renders as you type, so fitting on a
 * change of `value` left it one size and scrolling inside. And past `maxRows`
 * the box scrolls for real: `overflow-y` turns `auto` once the content is
 * taller than the cap (it was always hidden, so a wheel couldn't reach the
 * rest).
 */
function useAutoGrow(value: unknown, enabled: boolean, maxRows: number | undefined) {
    const ref = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null)
    const lastWidth = useRef(0)

    const fit = useCallback(() => {
        const el = ref.current
        if (el === null || !(el instanceof HTMLTextAreaElement)) return
        el.style.height = "auto"
        let cap = Infinity
        if (maxRows !== undefined) {
            const line = parseFloat(getComputedStyle(el).lineHeight) || 0
            el.style.maxHeight = line > 0 ? `${line * maxRows}px` : ""
            if (line > 0) cap = line * maxRows
        }
        el.style.height = `${el.scrollHeight}px`
        // Hidden while it fits (no scrollbar flashing as it grows), scrollable once it's capped.
        el.style.overflowY = el.scrollHeight > cap + 1 ? "auto" : "hidden"
    }, [maxRows])

    const attach = useCallback(
        (el: HTMLTextAreaElement | HTMLInputElement | null) => {
            ref.current = el
            if (el === null || !enabled) return undefined

            lastWidth.current = el.clientWidth
            fit()
            const observer = new ResizeObserver((entries) => {
                const width = entries[0]?.contentRect.width ?? 0
                if (Math.abs(width - lastWidth.current) < 0.5) return
                lastWidth.current = width
                fit()
            })
            observer.observe(el)
            el.addEventListener("input", fit)
            let cancelled = false
            void document.fonts?.ready.then(() => {
                if (!cancelled) fit()
            })
            return () => {
                cancelled = true
                observer.disconnect()
                el.removeEventListener("input", fit)
            }
        },
        [enabled, fit],
    )

    useLayoutEffect(() => {
        if (enabled) fit()
    }, [value, enabled, fit])

    return [attach, ref] as const
}

export type TextFieldProps = Omit<ComponentProps<"input">, "size" | "value" | "defaultValue" | "onChange"> & {
    /** Figma Size. */
    size?: TextFieldSize
    /** Label above the box. */
    label?: ReactNode
    /** Info icon beside the label that shows this in a tooltip. */
    tooltip?: ReactNode
    /** Helper text under the box. Replaced by `error` while there is one. */
    helper?: ReactNode
    /** Error message under the box; also puts the field in its Error state. */
    error?: ReactNode
    /** Force the Error state without a message. */
    invalid?: boolean
    icon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    value?: string
    defaultValue?: string
    /** Fires with the new string value. */
    onValueChange?: (value: string) => void
    /** Class for the outer field (label + box + helper). `className` goes to the box. */
    fieldClassName?: string
    /** Extra props for the box element (e.g. `data-hover` / `data-focused` to render a state statically). */
    boxProps?: ComponentProps<"div">
    /** Neutral instead of brand-tinted, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** Render a textarea that grows with its content instead of a single-line input. */
    multiline?: boolean
    /** Lines to start at while `multiline`. Default 1. */
    rows?: number
    /** Stop growing after this many lines; the box scrolls past it. */
    maxRows?: number
}

export const TextField = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextFieldProps>(
    (
        {
            size = "md",
            generic = false,
            label,
            tooltip,
            helper,
            error,
            invalid,
            icon: LeadingIcon,
            trailingIcon: TrailingIcon,
            iconWeight = "light",
            value,
            defaultValue,
            onValueChange,
            disabled,
            name,
            required,
            className,
            fieldClassName,
            boxProps,
            multiline = false,
            rows,
            maxRows,
            ...inputProps
        },
        ref,
    ) => {
        const isInvalid = Boolean(error) || Boolean(invalid)
        const icons = textFieldIconSize[size]
        const [attachControl, controlRef] = useAutoGrow(value, multiline, maxRows)
        // `useImperativeHandle` rather than writing to the forwarded ref by
        // hand: the control is behind an internal ref so the grower can reach
        // it, and this is the sanctioned way to hand it back out.
        useImperativeHandle(ref, () => controlRef.current as HTMLInputElement | HTMLTextAreaElement)
        return (
            <Field.Root
                disabled={disabled}
                invalid={isInvalid}
                name={name}
                className={cn("group flex w-full flex-col gap-xs data-disabled:opacity-40 data-disabled:pointer-events-none", fieldClassName)}
            >
                {label != null && (
                    <Field.Label className="flex items-center gap-2xs header-md-medium text-text-tertiary data-invalid:text-status-error">
                        {isInvalid && <WarningCircleIcon size={14} weight="regular" aria-hidden />}
                        {label}
                        {required && <RequiredMark />}
                        {tooltip != null && (
                            <Tooltip content={tooltip} side="bottom" openOnClick>
                                {/* ⚠️ `role="button"`, not `role="img"`. It is a
                                    real tab stop that opens something — announcing
                                    it as an image made a screen reader say "More
                                    information, image" and then read the tooltip
                                    as a separate thing, unattached to the field it
                                    explains. The help itself is bound to the
                                    INPUT below, so this is now the visual
                                    affordance and nothing else. */}
                                <span
                                    tabIndex={0}
                                    role="button"
                                    aria-label="More information"
                                    className="inline-flex cursor-help rounded-xs outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary-ink"
                                >
                                    <InfoIcon size={14} weight="regular" />
                                </span>
                            </Tooltip>
                        )}
                    </Field.Label>
                )}
                <div {...boxProps} className={cn(textFieldBoxStyles({size, multiline, generic}), className, boxProps?.className)}>
                    {/* ⚠️ Each icon sits in a box one line of the field's type tall
                        (`h-lh`), so in a multiline field it centres on the FIRST
                        line instead of riding the top edge of the box — an 18px
                        icon against a 24px line sat 3px high. Single-line fields
                        centre the same either way. */}
                    {LeadingIcon && (
                        <span aria-hidden className="flex h-lh shrink-0 items-center">
                            <LeadingIcon size={icons.leading} weight={iconWeight} className="shrink-0 text-text-tertiary" />
                        </span>
                    )}
                    <Input
                        ref={attachControl}
                        value={value}
                        defaultValue={defaultValue}
                        onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
                        required={required}
                        // `resize-none`: the box's height is the content's, so a
                        // drag handle would only fight it.
                        className={cn(
                            "min-w-0 flex-1 bg-transparent text-text-primary outline-none placeholder:text-text-tertiary",
                            generic ? "caret-text-primary" : "caret-primary-action",
                            // Overflow is set by the grower: hidden while the box fits, `auto` past `maxRows`.
                            multiline && "resize-none overflow-x-hidden",
                        )}
                        {...(multiline ? {render: <textarea rows={rows ?? 1} />} : {})}
                        {...inputProps}
                    />
                    {TrailingIcon && (
                        <span aria-hidden className="flex h-lh shrink-0 items-center">
                            <TrailingIcon size={icons.trailing} weight={iconWeight} className="shrink-0 text-text-tertiary" />
                        </span>
                    )}
                </div>
                {error != null ? (
                    <Field.Error match className="body-sm-medium text-status-error">
                        {error}
                    </Field.Error>
                ) : (
                    helper != null && <Field.Description className="body-sm-medium text-text-tertiary">{helper}</Field.Description>
                )}
                {/* ⚠️ The tooltip's text, BOUND TO THE INPUT. A `Field.Description`
                    is what Base UI wires into the control's `aria-describedby`,
                    so putting the help here makes the label's help read as the
                    label's help — where before it lived only in a floating
                    tooltip that a screen reader met as an unrelated announcement,
                    if at all. Visually hidden, because it is already on screen in
                    the tooltip. */}
                {tooltip != null && (
                    <Field.Description className="sr-only">{tooltip}</Field.Description>
                )}
            </Field.Root>
        )
    },
)
TextField.displayName = "TextField"
