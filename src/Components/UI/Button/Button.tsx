import {type ComponentProps, forwardRef, isValidElement, type MouseEvent} from 'react'
import {Button as BaseButton} from '@base-ui/react/button'
import type {Icon, IconWeight} from '@phosphor-icons/react/dist/lib/types'
import {SpinnerGapIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {controlHeight, controlWidth} from '../../../lib/controlSize'
import {CJLightsInline} from '../../Brand/CJLights/CJLightsInline'

/**
 * Button — mirrors the Figma `Button` component set 1:1
 * (Hierarchy × State × Size × Destructive × Generic × Pill).
 *
 * Sizes (Figma → code): Large → `lg`, Medium → `md`, Small → `sm`, Xs → `xs`;
 * `xl` above them and `2xs` for dense toolbars. Heights follow the control scale (64 / 56 / 48 / 40 / 32 / 24).
 * Labels use the Brand Label Text styles (`label-2xl` … `label-xs`): header
 * typeface, brand-tokenized weight (`--dd-weight-label-text-weight`), density
 * line height. Icon sizes: 32 / 24 / 20 / 14, Phosphor Light by default (every
 * component icon in Figma is Light; `iconWeight` overrides).
 *
 * Corner "contraction" on hover: primary and secondary buttons tighten their
 * radius on hover (button-sm/xs → button-3xs, xs → sharp). Tertiary has no box
 * at rest, so its hover box simply uses the size's rest radius. Pill never
 * contracts. Destructive and generic are mutually exclusive in Figma —
 * destructive wins if both are passed.
 *
 * Renders a Base UI `Button`: a native `<button>` by default, or whatever
 * `render` provides (e.g. `render={<a href="…" />}` for a link styled as a button).
 */
export const buttonStyles = cva(
    [
        "inline-flex items-center justify-center whitespace-nowrap cursor-pointer select-none",
        // A list, never `all`, and `--dd-overlay` in it, so an overlay fades (src/styles/base.css): Chromium leaves a
        // registered colour out of `all`, and under `all` Safari moves `background-image` in one jump.
        "transition-[color,background-color,border-color,outline-color,border-radius,box-shadow,opacity,scale,--dd-overlay] duration-300",
        // Pressed (src/styles/base.css): one rung past hover and a 3 % press-in, in fast and out at the button's own pace.
        "pressable pressed:duration-100 pressed:scale-97",
        // Reduced motion: the press-in still shows, at once, so held never looks like hover; nothing moves (it fades nothing).
        "motion-reduce:transition-[color,background-color,border-color,border-radius,box-shadow,opacity,--dd-overlay]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink",
        // `focusableWhenDisabled` swaps the native attribute for aria-disabled, so `:disabled` alone stops matching and
        // a disabled button reads as live. Base UI sets `data-disabled` either way (Tej caught it on the site 2026-09-15).
        "disabled:opacity-40 disabled:pointer-events-none data-disabled:opacity-40 data-disabled:pointer-events-none",
    ],
    {
        variants: {
            hierarchy: {
                // A button that opens a menu keeps its hover look while the menu is open (`trigger-open`, base.css; Tej
                // 2026-12-11: it read as at rest, where Dropdown and Toolbar already stayed lit). Not `data-popup-open`:
                // a Tooltip's trigger carries that too, so an IconButton took the look whenever its label showed.
                // Held, the brand ink steps up to `text-primary`: on the deeper fill it fell under 4.5:1 (CombJelly light,
                // 3.9). Tej, 2026-12-11, "Keep Text Readable": held never makes a label harder to read.
                primary: "bg-primary-action text-text-on-primary hover:bg-primary-action-hover pressed:bg-primary-action-hover trigger-open:bg-primary-action-hover",
                secondary: "bg-transparent border border-stroke-primary text-primary-ink hover:bg-surface-transparent-primary-action-10 pressed:bg-surface-transparent-primary-action-25 pressed:text-text-primary trigger-open:bg-surface-transparent-primary-action-10",
                tertiary: "bg-transparent text-primary-ink hover:bg-surface-transparent-primary-action-10 pressed:bg-surface-transparent-primary-action-25 pressed:text-text-primary trigger-open:bg-surface-transparent-primary-action-10",
            },
            // ⚠️ HEIGHTS ARE DECLARED, where they used to be emergent. Only
            // `xs` stated one; every other size was whatever its padding plus
            // its label's line-height happened to add up to — so the scale
            // was not a scale, and a size was not even self-consistent.
            // Swept across a live site, `md` rendered 54px in one place and
            // 56px in another and `sm` 48 and 50, purely on what was inside
            // them (Tej, 2026-09-22).
            //
            // `xs` was always right, and it was right precisely BECAUSE it
            // was the one size with a declared height. That is the whole
            // argument.
            //
            // ⚠️ There is an ACCESSIBILITY edge here. An icon-only `sm`
            // rendered 36 × 36 — `aspect-square` squares the CONTENT box, not
            // a height — which is under the 44 every touch-target guideline
            // asks for. Drydock's own dialog × is exactly that control, so
            // the most-tapped thing in any dialog was below the minimum. The
            // declared 44 fixes it, and nothing else had to change.
            // ★ The control height scale (src/lib/controlSize.ts, Tej 2026-10-31): 56 / 48 / 40 / 32, and 24 for
            // the items inside an `xs` toolbar. Sizes used to be 64 / 48 / 44 / 30, a scale of their own that no
            // other control shared. 40 for `sm` is under the 44 of the strictest touch guideline; WCAG's AA target
            // is 24, and a size beside the `sm` chips and fields matters more on a page than four pixels.
            // Each step keeps the look of the old button that maps to it (docs/size-scale-migration.md): `xl` IS the
            // old Large (64), `md`, `sm` and `xs` the old Medium, Small and Xs; `lg` sits between Medium and the old Large.
            size: {
                xl: [controlHeight.xl, "px-2xl gap-xs label-2xl rounded-button-sm"],
                lg: [controlHeight.lg, "px-xl gap-xs label-2xl rounded-button-sm"],
                // ⚠️ `md` AND `sm` are `px-xl` (Tej, 2026-09-22). Both, not
                // just md — md moved off `lg` and sm off the all-round `p-sm`.
                md: [controlHeight.md, "px-xl gap-xs label-xl rounded-button-xs"],
                sm: [controlHeight.sm, "px-xl gap-2xs label-md rounded-button-xs"],
                // Padding-x is `md` (Tej, 2026-09-22) — the icon-only square
                // comes from the declared width below, not from starving the
                // label of padding.
                xs: [controlHeight.xs, "px-md gap-2xs label-xs rounded-button-3xs"],
                "2xs": [controlHeight["2xs"], "px-sm gap-3xs label-xs rounded-button-3xs"],
            },
            pill: {
                true: "rounded-pill! hover:rounded-pill!",
                false: "",
            },
            destructive: {
                true: "",
                false: "",
            },
            generic: {
                true: "",
                false: "",
            },
            fullWidth: {
                true: "w-full",
                false: "",
            },
            iconOnly: {
                true: "px-0!",
                false: "",
            },
        },
        compoundVariants: [
            // Corner contraction on hover — primary & secondary only, never pill.
            {hierarchy: ["primary", "secondary"], size: ["xl", "lg", "md", "sm"], pill: false, className: "hover:rounded-button-3xs pressed:rounded-button-3xs trigger-open:rounded-button-3xs"},
            {hierarchy: ["primary", "secondary"], size: ["xs", "2xs"], pill: false, className: "hover:rounded-button-sharp pressed:rounded-button-sharp trigger-open:rounded-button-sharp"},
            // iconOnly: a square, as wide as the size is tall. The width is
            // declared like the height: padding plus an icon only ever
            // approximated it, and `aspect-square` squares the content box.
            // The scale's widths carry their minimum, so a flex row short of
            // room can't squeeze the square (it drew a 48 one 34 wide in
            // Fleet's header, Tej 2026-11-01; see src/lib/controlSize.ts).
            {iconOnly: true, size: "xl", className: controlWidth.xl},
            {iconOnly: true, size: "lg", className: controlWidth.lg},
            {iconOnly: true, size: "md", className: controlWidth.md},
            {iconOnly: true, size: "sm", className: controlWidth.sm},
            {iconOnly: true, size: "xs", className: controlWidth.xs},
            {iconOnly: true, size: "2xs", className: controlWidth["2xs"]},
            // Destructive — status-error ink, hover lightens/darkens with an inverted primary overlay.
            // ⚠️ Secondary / tertiary hover is `surface-error` at 25 %, not the solid token
            // (Tej, 2026-10-20): there are no transparent error tokens, and the solid dark
            // red sat on any non-default surface as a block. Same colour, see-through.
            {destructive: true, hierarchy: "primary", className: "bg-status-error! text-text-primary-inverted! hover:bg-status-error! hover:overlay-surface-transparent-primary-10-inverted pressed:bg-status-error! pressed:overlay-surface-transparent-primary-25-inverted trigger-open:overlay-surface-transparent-primary-10-inverted"},
            // Held, a destructive button keeps its hover fill and presses in: its ink is the warning, so it can't step up
            // to `text-primary` as a brand label does, and on `surface-error/50` it read at 3.8:1 (Tej's "Keep Text
            // Readable", 2026-12-11). The same for the generic primary, whose `-50` overlay greyed it to 3.9:1.
            {destructive: true, hierarchy: "secondary", className: "border-status-error/10! text-status-error! hover:bg-surface-error/25! pressed:bg-surface-error/25! trigger-open:bg-surface-error/25!"},
            {destructive: true, hierarchy: "tertiary", className: "text-status-error! hover:bg-surface-error/25! pressed:bg-surface-error/25! trigger-open:bg-surface-error/25!"},
            // Generic — monochrome "inverted surface" button for use on brand-colored surfaces.
            {generic: true, destructive: false, hierarchy: "primary", className: "bg-surface-elevation-0-inverted! text-text-primary-inverted! hover:bg-surface-elevation-0-inverted! hover:overlay-surface-transparent-primary-25 pressed:bg-surface-elevation-0-inverted! pressed:overlay-surface-transparent-primary-25 trigger-open:overlay-surface-transparent-primary-25"},
            {generic: true, destructive: false, hierarchy: "secondary", className: "border-stroke-neutral-primary! text-surface-elevation-0-inverted! hover:bg-surface-transparent-primary-10-inverted! pressed:bg-surface-transparent-primary-25-inverted! trigger-open:bg-surface-transparent-primary-10-inverted!"},
            {generic: true, destructive: false, hierarchy: "tertiary", className: "text-surface-elevation-0-inverted! hover:bg-surface-transparent-primary-10-inverted! pressed:bg-surface-transparent-primary-25-inverted! trigger-open:bg-surface-transparent-primary-10-inverted!"},
        ],
        defaultVariants: {
            hierarchy: "primary",
            size: "md",
            pill: false,
            destructive: false,
            generic: false,
            fullWidth: false,
            iconOnly: false,
        },
    }
)

export type ButtonVariantProps = VariantProps<typeof buttonStyles>
export type ButtonSize = NonNullable<ButtonVariantProps["size"]>
export type ButtonHierarchy = NonNullable<ButtonVariantProps["hierarchy"]>

/** Phosphor icon size per button size (Figma: 32 / 24 / 20 / 14 for the old Large to Xs, now `xl` to `xs`; 28 at `lg`, 12 at `2xs`). */
export const buttonIconSize: Record<ButtonSize, number> = {xl: 32, lg: 28, md: 24, sm: 20, xs: 14, "2xs": 12}

type IconOnlyProps = {
    iconOnly: true
    'aria-label': string
}

type DefaultProps = {
    iconOnly?: false | null
    'aria-label'?: string
}

export type ButtonProps = ComponentProps<"button"> & ButtonVariantProps & {
    /** Base UI render prop — swap the underlying element, e.g. `render={<a href="/docs" />}`. */
    render?: ComponentProps<typeof BaseButton>["render"]
    /** Keep a disabled button in the tab order (announced as disabled) instead of removing it. A loading one always stays. */
    focusableWhenDisabled?: boolean
    leadingIcon?: Icon
    trailingIcon?: Icon
    iconWeight?: IconWeight
    loading?: boolean
} & (IconOnlyProps | DefaultProps)

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({hierarchy, size, pill, generic, fullWidth, destructive, iconOnly, loading, leadingIcon: LeadingIcon, trailingIcon: TrailingIcon, iconWeight = "light", className, children, ...props}, ref) => {
        const iconSize = buttonIconSize[size ?? "md"]
        // The real content always renders so the button keeps its exact size while
        // loading (Tej 2026-09-08); it just turns invisible and the spinner sits
        // centered over it. Keep the label the same while loading for the same reason.
        const content = (
            <>
                {LeadingIcon && <LeadingIcon size={iconSize} weight={iconWeight} />}
                {!iconOnly && children}
                {TrailingIcon && <TrailingIcon size={iconSize} weight={iconWeight} />}
            </>
        )
        // Loading, the real content stays (invisible) to hold the size, under a spinner.
        const inner = loading ? (
            <>
                <span aria-hidden className="contents invisible">{content}</span>
                {/* That copy holds the size but not the name — `visibility: hidden` takes it out of the
                    accessibility tree too — so the label is repeated for screen readers (axe button-name,
                    2026-09-14). An icon-only button is named by its required `aria-label`. */}
                {!iconOnly && children != null && <span className="sr-only">{children}</span>}
                <span className="absolute inset-0 flex items-center justify-center">
                    {iconOnly ? (
                        // Icon-only buttons are squares: the CJ Lights strip (39:10) would
                        // stretch them, so every brand gets the spinner here.
                        <SpinnerGapIcon size={iconSize} className="animate-spin" />
                    ) : (
                        <>
                            <span className="dd-loader-default inline-flex">
                                <SpinnerGapIcon size={iconSize} className="animate-spin" />
                            </span>
                            {/* ⚠️ Full width, not `max-w-[60%]`. The
                                loader box is `inset-0`, so it already
                                spans the button's padding — capping the
                                strip at 60% only moved the hard clip
                                inwards. It goes edge to edge and the
                                mask (see `dd-loader-cj` in
                                utilities.css) softens both ends. */}
                            <CJLightsInline className="dd-loader-cj hidden w-full justify-center" style={{height: iconSize}} />
                        </>
                    )}
                </span>
            </>
        ) : (
            content
        )
        // A link styled as a button (`render={<a href=… />}`, a router link) stays a LINK (2026-11-01, Fleet's Print
        // Its Label): through Base UI's Button the <a> either got role="button" (nativeButton false) or a warning that
        // it isn't a <button>. The element takes the button's look directly instead, and keeps its own role.
        if (props.render && isValidElement(props.render) && props.render.type !== "button") {
            const {render, disabled, focusableWhenDisabled, ...linkProps} = props
            // ★ Disabled or loading, a link goes nowhere, as such a button does nothing (2026-12-11: it stayed a live
            // link at full strength, and Enter ran its onClick and followed it). No `href`, still a link to assistive
            // tech, announced and styled as disabled (`data-disabled`, as Base UI marks a button), its click prevented
            // (a router link checks `defaultPrevented`) and out of the tab order unless it's loading or
            // `focusableWhenDisabled`, as a button is.
            const inert = disabled || loading
                ? {
                      href: undefined,
                      role: "link",
                      "aria-disabled": true,
                      "data-disabled": "",
                      tabIndex: loading || focusableWhenDisabled ? 0 : -1,
                      onClick: (event: MouseEvent) => event.preventDefault(),
                  }
                : null
            return (
                <RenderAs
                    as="a"
                    render={render}
                    ref={ref}
                    className={cn(buttonStyles({hierarchy, size, pill, generic, fullWidth, destructive, iconOnly}), "relative", className)}
                    aria-busy={loading || undefined}
                    {...linkProps}
                    {...inert}
                >
                    {inner}
                </RenderAs>
            )
        }
        return (
            <BaseButton
                ref={ref}
                className={cn(buttonStyles({hierarchy, size, pill, generic, fullWidth, destructive, iconOnly}), "relative", className)}
                aria-busy={loading || undefined}
                {...props}
                disabled={loading || props.disabled}
                // ★ Loading keeps the focus (2026-12-11). The native `disabled` dropped it to the page, so a keyboard user
                // who pressed Save lost their place and never heard it was busy. Base UI marks it `aria-disabled` and
                // `data-disabled` instead, which is what the disabled look reads, and ignores its presses.
                focusableWhenDisabled={loading || props.focusableWhenDisabled}
            >
                {inner}
            </BaseButton>
        )
    }
)

Button.displayName = "Button"
