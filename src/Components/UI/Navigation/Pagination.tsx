import {type ComponentProps, forwardRef, useState} from 'react'
import {CaretLeftIcon, CaretRightIcon, DotsThreeIcon} from '@phosphor-icons/react'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {cn} from '../../../lib/cn'

/**
 * Pagination — moving through a long list a page at a time: ‹ 1 … 4 5 6 … 20 ›. Code-first (2026-12-18): no Figma set
 * yet, so its `Matrix` story is the reference until there is one.
 *
 * Base UI has no pagination, and the APG has no pattern of its own for one, so it is the common accessible shape: a
 * `nav` landmark named "Pagination" holding a list of Drydock Buttons, each named "Page N", the current one
 * `aria-current="page"`, with Previous / Next as circle IconButtons (their names show as tooltips) that stay focusable
 * when disabled at either end, so focus isn't dropped as you reach it. Every page button is a real Button, so hover,
 * held and focus are the Button's own.
 *
 * The current page is a primary Button (the brand's fill, as a chosen Chip; `generic` the inverted surface), the others
 * tertiary. Always the same number of slots — first, last, the page and its `siblings`, the gaps as "…" — so the row
 * keeps its width as you page through it and Next stays under the pointer. `compact` swaps the numbers for "Page 4 of
 * 20", said as it changes, for a phone. `getHref` makes each page a link (a page per URL, shareable); without it they
 * are buttons that call `onPageChange`.
 */

export type PaginationSize = "xs" | "sm" | "md"

/** A slot in the row: a page number, or a gap before or after the pages around the current one. */
export type PaginationItem = number | "start-gap" | "end-gap"

const range = (from: number, to: number) => (from <= to ? Array.from({length: to - from + 1}, (_, i) => from + i) : [])

/**
 * The slots for a page of a count: the first and last `boundaries` pages, the current page and `siblings` either side,
 * and a gap wherever pages are skipped. A gap that would hide one page shows that page instead, so the count of slots
 * never changes as the page does (with the defaults, 7 whenever there are 7 pages or more).
 */
export function paginationItems(page: number, count: number, siblings = 1, boundaries = 1): PaginationItem[] {
    if (count <= 0) return []
    const start = range(1, Math.min(boundaries, count))
    const end = range(Math.max(count - boundaries + 1, boundaries + 1), count)
    const siblingsStart = Math.max(Math.min(page - siblings, count - boundaries - siblings * 2 - 1), boundaries + 2)
    const siblingsEnd = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), end.length > 0 ? end[0] - 2 : count - 1)
    return [
        ...start,
        ...(siblingsStart > boundaries + 2 ? (["start-gap"] as const) : boundaries + 1 < count - boundaries ? [boundaries + 1] : []),
        ...range(siblingsStart, siblingsEnd),
        ...(siblingsEnd < count - boundaries - 1 ? (["end-gap"] as const) : count - boundaries > boundaries ? [count - boundaries] : []),
        ...end,
    ]
}

/** A page button is as wide as it is tall, at least: a circle for one digit, a pill for more. */
const slotWidth: Record<PaginationSize, string> = {
    xs: "min-w-[32px] px-2xs",
    sm: "min-w-[40px] px-xs",
    md: "min-w-[48px] px-xs",
}
const gapType: Record<PaginationSize, string> = {xs: "body-xs", sm: "body-sm", md: "body-md"}
/** The gap's three dots, centred on the row (a text "…" sat on the baseline, low beside the numbers). */
const gapIcon: Record<PaginationSize, number> = {xs: 14, sm: 18, md: 20}

export type PaginationProps = Omit<ComponentProps<"nav">, "onChange"> & {
    /** How many pages there are. */
    count: number
    /** The current page, from 1 (controlled). */
    page?: number
    /** The starting page, from 1 (uncontrolled). Default 1. */
    defaultPage?: number
    onPageChange?: (page: number) => void
    /** Pages shown either side of the current one. Default 1. */
    siblings?: number
    /** Pages always shown at each end. Default 1. */
    boundaries?: number
    /** Makes each page a link to its own address. The buttons still call `onPageChange`. */
    getHref?: (page: number) => string
    /** "Page 4 of 20" between the arrows, in place of the numbers: for a phone. */
    compact?: boolean
    /** On the control height scale: 32, 40 or 48. Default `sm`. */
    size?: PaginationSize
    /** Neutral, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
    (
        {count, page, defaultPage = 1, onPageChange, siblings = 1, boundaries = 1, getHref, compact = false, size = "sm", generic = false, className, "aria-label": ariaLabel, ...props},
        ref,
    ) => {
        const [own, setOwn] = useState(defaultPage)
        const current = Math.min(Math.max(page ?? own, 1), Math.max(count, 1))
        const go = (next: number) => {
            if (next < 1 || next > count || next === current) return
            setOwn(next)
            onPageChange?.(next)
        }
        const link = (target: number) => (getHref ? {render: <a href={getHref(target)} />} : {})
        const arrow = (direction: "previous" | "next") => {
            const target = direction === "previous" ? current - 1 : current + 1
            const off = target < 1 || target > count
            return (
                <IconButton
                    icon={direction === "previous" ? CaretLeftIcon : CaretRightIcon}
                    aria-label={direction === "previous" ? "Previous Page" : "Next Page"}
                    hierarchy="tertiary"
                    circle
                    size={size}
                    generic={generic}
                    disabled={off}
                    focusableWhenDisabled
                    onClick={() => go(target)}
                    // A link stays a link at either end (Button marks it disabled and drops its address), so focus isn't lost to a swap of element.
                    {...link(Math.min(Math.max(target, 1), count))}
                />
            )
        }
        return (
            <nav ref={ref} aria-label={ariaLabel ?? "Pagination"} className={cn("flex", className)} {...props}>
                <ul className="flex flex-wrap items-center gap-2xs">
                    <li>{arrow("previous")}</li>
                    {compact ? (
                        <li aria-live="polite" className={cn("px-xs tabular-nums text-text-secondary", gapType[size])}>
                            Page {current} of {count}
                        </li>
                    ) : (
                        paginationItems(current, count, siblings, boundaries).map((item) =>
                            typeof item === "number" ? (
                                <li key={item}>
                                    <Button
                                        hierarchy={item === current ? "primary" : "tertiary"}
                                        size={size}
                                        pill
                                        generic={generic}
                                        aria-label={`Page ${item}`}
                                        aria-current={item === current ? "page" : undefined}
                                        onClick={() => go(item)}
                                        className={cn("tabular-nums", slotWidth[size])}
                                        {...link(item)}
                                    >
                                        {item}
                                    </Button>
                                </li>
                            ) : (
                                <li key={item} aria-hidden className={cn("flex items-center justify-center self-stretch text-text-tertiary", slotWidth[size])}>
                                    <DotsThreeIcon size={gapIcon[size]} weight="light" />
                                </li>
                            ),
                        )
                    )}
                    <li>{arrow("next")}</li>
                </ul>
            </nav>
        )
    },
)
Pagination.displayName = "Pagination"
