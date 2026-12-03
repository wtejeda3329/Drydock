import {type ComponentProps, forwardRef, type ReactNode, useEffect, useRef, useState} from 'react'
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
 * - `SkeletonText` — lines of text at a type size, the last one shorter.
 * - `SkeletonGroup` — wraps a skeleton: ONE status for assistive tech ("Loading
 *   messages"), the shapes themselves hidden.
 * - `useLoadingDelay` — the Loader's timing rule: show after ~300 ms, then keep it up
 *   at least ~500 ms, so a quick load shows nothing and a slow one never flickers.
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

/** Each text size's line: the bar is the x-height-ish middle of the line, the gap its leading. */
const LINE = {
    xs: 'h-2.5',
    sm: 'h-3',
    md: 'h-3.5',
    lg: 'h-4',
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

export const SkeletonText = forwardRef<HTMLSpanElement, SkeletonTextProps>(({lines = 3, size = 'md', generic = false, className, ...props}, ref) => (
    <span ref={ref} aria-hidden className={cn('flex w-full flex-col gap-density-xs', className)} {...props}>
        {Array.from({length: lines}, (_, i) => (
            <Skeleton key={i} generic={generic} className={cn(LINE[size], lines > 1 && i === lines - 1 ? 'w-3/5' : WIDTHS[i % WIDTHS.length])} />
        ))}
    </span>
))
SkeletonText.displayName = 'SkeletonText'

export type SkeletonGroupProps = ComponentProps<'div'> & {
    /** What's loading, for assistive tech: "Loading messages". Default "Loading". */
    label?: string
    children: ReactNode
}

/** One status for a whole skeleton: announced once, its shapes hidden. */
export const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(({label = 'Loading', children, className, ...props}, ref) => (
    <div ref={ref} role="status" aria-busy="true" aria-live="polite" className={className} {...props}>
        <span className="sr-only">{label}</span>
        {children}
    </div>
))
SkeletonGroup.displayName = 'SkeletonGroup'

/**
 * Whether to show a loading state for `loading`: only once it has lasted `delay` ms
 * (default 300 — a quick load shows nothing at all), and once shown, for at least
 * `minimum` ms (default 500 — it never flickers), the same rule as the Loader's guide.
 */
export function useLoadingDelay(loading: boolean, {delay = 300, minimum = 500}: {delay?: number; minimum?: number} = {}): boolean {
    const [shown, setShown] = useState(false)
    const since = useRef(0)
    useEffect(() => {
        if (loading && !shown) {
            const timer = window.setTimeout(() => {
                since.current = Date.now()
                setShown(true)
            }, delay)
            return () => window.clearTimeout(timer)
        }
        if (!loading && shown) {
            const timer = window.setTimeout(() => setShown(false), Math.max(0, minimum - (Date.now() - since.current)))
            return () => window.clearTimeout(timer)
        }
        return undefined
    }, [loading, shown, delay, minimum])
    return shown
}
