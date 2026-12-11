import {type ComponentProps, forwardRef, isValidElement, type ReactElement, type ReactNode} from 'react'
import {Button as BaseButton} from '@base-ui/react/button'
import {ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon} from '@phosphor-icons/react'
import {cva} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {RenderAs} from '../../../lib/renderAs'
import {glassFill, neutralSurface} from '../Card/Card'

/**
 * StatTile — a headline number with its change against the period before. Promoted from CombJelly Fleet's Analytics
 * page (Tej, 2026-12-01: Fleet's charts move into Drydock rather than being built twice), where a row of four opens
 * the page.
 *
 * The surface is Card's: the brand glass by default, the neutral panel with `generic`; flat in both, because a row of
 * numbers is not decoration. A tile with `onClick` (or `render`, for a link) is a Base UI `Button` with Card's hover —
 * the hairline brightens, the fill lifts — and the brand focus ring: the drill-down into what the number counts.
 *
 * The change says which way AND whether that is good, with an arrow and a signed figure, never colour alone. The
 * ARROW carries the colour — green (`status-success`) when it moved the good way, red (`status-error`) the bad way —
 * and the figure is ink; a change that didn't move is a dash in `text-secondary`. ⚠️ Not the figure in green/red:
 * light mode's status colours fall under 4.5:1 as text on a tinted section (green 3.8–4.3:1, red ~3.5:1; Lyfeboat's
 * red 4.38:1 even on its own glass), while an arrow, a graphic, needs 3:1 (Tej, 2026-12-10). A leading "+" or "−" (U+2212, the minus sign) picks the arrow; `goodWhen` says which way is good.
 */
export const statTileStyles = cva(
    ['relative flex min-w-0 flex-col items-start gap-density-xs rounded-md px-md py-density-md text-left text-text-primary', glassFill],
    {
        variants: {
            interactive: {
                true: 'cursor-pointer select-none outline-none transition-[border-color,background-color,scale] duration-300 pressable pressed:duration-100 pressed:scale-97 motion-reduce:transition-[border-color,background-color] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-ink',
                false: '',
            },
            generic: {true: neutralSurface, false: ''},
        },
        compoundVariants: [
            {interactive: true, generic: false, className: 'hover:border-primary-ink hover:bg-surface-transparent-primary-action-25-inverted pressed:border-primary-ink pressed:bg-surface-transparent-primary-action-50-inverted'},
            {interactive: true, generic: true, className: 'hover:border-stroke-neutral-primary hover:bg-surface-transparent-primary-10-inverted pressed:border-stroke-neutral-primary pressed:bg-surface-transparent-primary-25-inverted'},
        ],
        defaultVariants: {interactive: false, generic: false},
    },
)

export type StatTileProps = Omit<ComponentProps<'div'>, 'onClick' | 'children'> & {
    /** What the number counts, in Title Case: "Live Customers". */
    label: ReactNode
    /** The number, formatted: "1,284", "12.9K", "3.2%". */
    value: ReactNode
    /** "+18%", "−3", "No change"; null/undefined = nothing fair to compare. A leading "+" or "−" (U+2212) picks the arrow. */
    change?: string | null
    /** Which way is good; colours the change (success / error). Default 'up'. */
    goodWhen?: 'up' | 'down'
    /** One quiet line under the change: what it's compared with, or what's behind the number. */
    note?: ReactNode
    /** Present = the tile is a button (drill in), with hover + focus-visible. */
    onClick?: () => void
    /** Base UI-style render prop, e.g. render={<a href=… />} to make it a link. */
    render?: ReactElement
    /** The neutral panel instead of the brand glass, for internal tools and text-heavy pages. */
    generic?: boolean
}

/** Which way a change went, from its sign: "+" up, "−" (or "-") down, anything else flat. */
function direction(change: string): 'up' | 'down' | 'flat' {
    const sign = change.trim().charAt(0)
    if (sign === '+') return 'up'
    if (sign === '−' || sign === '-') return 'down'
    return 'flat'
}

export const StatTile = forwardRef<HTMLElement, StatTileProps>(
    ({label, value, change, goodWhen = 'up', note, onClick, render, generic = false, className, ...props}, ref) => {
        const way = change == null ? null : direction(change)
        const good = way !== null && way !== 'flat' && way === goodWhen
        const Arrow = way === 'up' ? ArrowUpRightIcon : way === 'down' ? ArrowDownRightIcon : MinusIcon
        const body = (
            <>
                <span className="body-sm text-text-secondary">{label}</span>
                <span className="header-3xl-semibold tabular-nums text-text-primary">{value}</span>
                {(change != null || note != null) && (
                    <span className="flex flex-wrap items-center gap-x-xs gap-y-density-3xs body-xs">
                        {change != null && (
                            <span
                                className={cn(
                                    'inline-flex items-center gap-3xs body-xs-semibold tabular-nums',
                                    way === 'flat' ? 'text-text-secondary' : 'text-text-primary',
                                )}
                            >
                                <Arrow
                                    size={14}
                                    weight="bold"
                                    aria-hidden
                                    data-change-arrow
                                    className={way === 'flat' ? undefined : good ? 'text-status-success' : 'text-status-error'}
                                />
                                {change}
                            </span>
                        )}
                        {note != null && <span className="text-text-tertiary">{note}</span>}
                    </span>
                )}
            </>
        )

        const styles = cn(statTileStyles({interactive: true, generic}), className)
        // A link stays a LINK, as Button's does: through Base UI's Button an <a> would get role="button".
        if (render !== undefined && isValidElement(render) && render.type !== 'button') {
            return (
                <RenderAs as="a" render={render} ref={ref} onClick={onClick} className={styles} {...props}>
                    {body}
                </RenderAs>
            )
        }
        if (onClick !== undefined || render !== undefined) {
            return (
                <BaseButton
                    ref={ref as never}
                    render={render}
                    onClick={onClick}
                    className={styles}
                    {...(props as ComponentProps<typeof BaseButton>)}
                >
                    {body}
                </BaseButton>
            )
        }
        return (
            <div ref={ref as never} className={cn(statTileStyles({interactive: false, generic}), className)} {...props}>
                {body}
            </div>
        )
    },
)
StatTile.displayName = 'StatTile'
