/**
 * ★ The control height scale (Tej, 2026-10-31: "similar components are
 * different heights"). One scale for everything that sits in a row — buttons,
 * chips, tabs, fields, search bars, steppers, and the trays that hold them —
 * so a `sm` segmented control is exactly as tall as the `sm` chips beside it.
 *
 *   2xs 24 · xs 32 · sm 40 · md 48 · lg 56 · xl 64 · 2xl 72 · 3xl 80
 *
 * A size is the component's OUTER height, in every brand and every density
 * (spacing tokens are brand- and breakpoint-scoped, so padding alone could not
 * hold a height; these are declared, as Button's already were). A tray —
 * ToolTabBar, SegmentedControl, Toolbar — is its size tall and holds items one
 * step down (`stepDown`), centred, so 4px of tray shows around them. `2xs`
 * exists for the items inside an `xs` tray; `xl` to `3xl` take what used to be
 * bigger than `lg` (a 64 button, a 72 tab, an 88 bar) without shrinking it
 * (Tej, 2026-10-31). docs/size-scale-migration.md maps every old size.
 *
 * ⚠️ Each size is a height AND a minimum (a width and a minimum, below). A
 * flex parent short of room shrinks a plain `h-` / `w-`: Fleet's header drew a
 * 48 icon button 34 wide, and combjelly.io's hero, a column with a fixed
 * height, crushed a 40 button to 24 (Tej, 2026-11-01). A minimum doesn't give
 * way, so a control stays its size and the container scrolls or overflows.
 *
 * Literal class names, so Tailwind finds them here.
 */
export type ControlSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'

export const controlHeight: Record<ControlSize, string> = {
    '2xs': 'h-[24px] min-h-[24px]',
    xs: 'h-[32px] min-h-[32px]',
    sm: 'h-[40px] min-h-[40px]',
    md: 'h-[48px] min-h-[48px]',
    lg: 'h-[56px] min-h-[56px]',
    xl: 'h-[64px] min-h-[64px]',
    '2xl': 'h-[72px] min-h-[72px]',
    '3xl': 'h-[80px] min-h-[80px]',
}

/** For a box that may grow past its size (a multi-line field). */
export const controlMinHeight: Record<ControlSize, string> = {
    '2xs': 'min-h-[24px]',
    xs: 'min-h-[32px]',
    sm: 'min-h-[40px]',
    md: 'min-h-[48px]',
    lg: 'min-h-[56px]',
    xl: 'min-h-[64px]',
    '2xl': 'min-h-[72px]',
    '3xl': 'min-h-[80px]',
}

/** Widths on the same scale, each with its minimum: an icon-only control's square, a vertical tray. */
export const controlWidth: Record<ControlSize, string> = {
    '2xs': 'w-[24px] min-w-[24px]',
    xs: 'w-[32px] min-w-[32px]',
    sm: 'w-[40px] min-w-[40px]',
    md: 'w-[48px] min-w-[48px]',
    lg: 'w-[56px] min-w-[56px]',
    xl: 'w-[64px] min-w-[64px]',
    '2xl': 'w-[72px] min-w-[72px]',
    '3xl': 'w-[80px] min-w-[80px]',
}

/** A control is never narrower than it is tall: an icon-only tab is a circle, not a sliver. */
export const controlMinWidth: Record<ControlSize, string> = {
    '2xs': 'min-w-[24px]',
    xs: 'min-w-[32px]',
    sm: 'min-w-[40px]',
    md: 'min-w-[48px]',
    lg: 'min-w-[56px]',
    xl: 'min-w-[64px]',
    '2xl': 'min-w-[72px]',
    '3xl': 'min-w-[80px]',
}

/** The pixels, for measuring and for the docs. */
export const controlPx: Record<ControlSize, number> = {'2xs': 24, xs: 32, sm: 40, md: 48, lg: 56, xl: 64, '2xl': 72, '3xl': 80}

/** What sits inside a tray of each size: one step down. */
export const stepDown = {xs: '2xs', sm: 'xs', md: 'sm', lg: 'md', xl: 'lg', '2xl': 'xl', '3xl': '2xl'} as const
