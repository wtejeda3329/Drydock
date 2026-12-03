import {type ComponentProps, forwardRef, type ReactNode, useEffect, useState} from 'react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Skeleton — the shape of content that's on its way (Tej, 2026-12-03: "loading
 * states / skeletons throughout the app"; his pick, a soft pulse). Grey shapes
 * where the rows, tiles or lines will land, gently fading (Tailwind's
 * `animate-pulse`; still for reduced motion), so the page keeps its layout and
 * nothing jumps when the content arrives.
 *
 * - `Skeleton` — one shape: a block (a tile, a line), a circle (an avatar), a pill
 *   (a chip, a button). Size it with numeric classes: `h-4 w-40`, `size-8`.
 * - `SkeletonText` — lines of text at a type size, each line the text's own height
 *   (its body style's line, breakpoint and density included), the last one shorter.
 * - `SkeletonGroup` — wraps a skeleton: ONE status for assistive tech ("Loading
 *   messages"), the shapes themselves hidden.
 * - `useLoadingDelay` — show it only once a load has lasted ~300 ms (a quick load
 *   shows nothing), and only while it's still loading: the content replaces it the
 *   moment it lands, never held back.
 *
 * Brand-tinted by default; `generic` is neutral, for internal tools and text-heavy pages.
 */
export const skeletonStyles = cva(['block shrink-0 animate-pulse motion-reduce:animate-none'], {
    variants: {
        shape: {
            block: 'rounded-sm',
            circle: 'rounded-full',
            pill: 'rounded-pill',
        },
        generic: {
            true: 'bg-surface-transparent-neutral-25',
            false: 'bg-surface-transparent-primary-action-25',
        },
    },
    defaultVariants: {shape: 'block', generic: false},
})

export type SkeletonShape = NonNullable<VariantProps<typeof skeletonStyles>['shape']>

export type SkeletonProps = Omit<ComponentProps<'span'>, 'children'> & {
    shape?: SkeletonShape
    /** Neutral instead of brand-tinted (internal tools, text-heavy pages). */
    generic?: boolean
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(({shape, generic = false, className, ...props}, ref) => (
    <span ref={ref} aria-hidden className={cn(skeletonStyles({shape, generic}), className)} {...props} />
))
Skeleton.displayName = 'Skeleton'

/** Each size's line is the body style's own line (so the paragraph is the text's height, on every breakpoint and density). */
const LINE = {
    xs: 'body-xs',
    sm: 'body-sm',
    md: 'body-md',
    lg: 'body-lg',
} as const
/** Lines read as a paragraph: near-full widths, the last one short. */
const WIDTHS = ['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-11/12'] as const

export type SkeletonTextProps = Omit<ComponentProps<'span'>, 'children'> & {
    /** How many lines. Default 3. */
    lines?: number
    /** The type size it stands in for: `xs` 12 · `sm` 14 · `md` 16 · `lg` 18. Default `md`. */
    size?: keyof typeof LINE
    generic?: boolean
}

export const SkeletonText = forwardRef<HTMLSpanElement, SkeletonTextProps>(({lines = 3, size = 'md', generic = false, className, ...props}, ref) => {
    const count = Number.isFinite(lines) ? Math.min(50, Math.max(0, Math.floor(lines))) : 0
    return (
        <span ref={ref} aria-hidden className={cn('flex w-full flex-col', className)} {...props}>
            {Array.from({length: count}, (_, i) => (
                // A line box of the real text style (a no-break space gives it its height); the bar is its middle half.
                <span key={i} className={cn('relative block', LINE[size])}>
                    {'\u00a0'}
                    <Skeleton generic={generic} className={cn('absolute left-0 top-1/4 h-1/2', count > 1 && i === count - 1 ? 'w-3/5' : WIDTHS[i % WIDTHS.length])} />
                </span>
            ))}
        </span>
    )
})
SkeletonText.displayName = 'SkeletonText'

export type SkeletonGroupProps = ComponentProps<'div'> & {
    /** What's loading, for assistive tech: "Loading messages". Default "Loading". */
    label?: string
    children: ReactNode
}

/**
 * One status for a whole skeleton, its shapes hidden. The label is said a moment
 * AFTER the group appears: a live region speaks on a change, not for what it
 * held when it mounted. Not `aria-busy` (that would hold the announcement back);
 * that belongs on the region whose content is loading.
 */
export const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(({label = 'Loading', children, className, ...props}, ref) => {
    const [said, setSaid] = useState(false)
    useEffect(() => {
        // Long enough for the browser to have exposed the empty region first; a label
        // landing in the same update as the region is commonly missed.
        const timer = window.setTimeout(() => setSaid(true), 150)
        return () => window.clearTimeout(timer)
    }, [])
    return (
        <div ref={ref} role="status" aria-live="polite" className={className} {...props}>
            <span className="sr-only">{said ? label : ''}</span>
            {children}
        </div>
    )
})
SkeletonGroup.displayName = 'SkeletonGroup'

/**
 * Whether to show a skeleton for `loading`: only once it has lasted `delay` ms
 * (default 300 — a quick load shows nothing at all), and only while it's still
 * loading — the content replaces it the moment it lands (review, 2026-12-03:
 * a minimum hold kept loaded content hidden). Each load waits its own beat.
 */
export function useLoadingDelay(loading: boolean, {delay = 300}: {delay?: number} = {}): boolean {
    const [late, setLate] = useState(false)
    useEffect(() => {
        if (!loading) return undefined
        const timer = window.setTimeout(() => setLate(true), delay)
        return () => {
            window.clearTimeout(timer)
            setLate(false)
        }
        // Only a load starting or ending restarts the beat: the delay is read as a load
        // starts, so changing it mid-load doesn't blink the skeleton off and on.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loading])
    return loading && late
}
