import {useEffect, useRef, useState} from 'react'
import {cn} from '../../lib/cn'
import {TokensStack} from './TokensStack'
import {useReducedMotion} from './useReducedMotion'

/**
 * Tokens hero — Figma "Frame 56558" (3330:9978, 568×548): a `surface-primary-elevation-3` card holding three
 * isometric sheets on a slab (each a step of the secondary surface scale — the token layers), a primary-action
 * dimension line beside them, and two frosted glass panels (surface-transparent-primary-10-inverted, stroke-primary,
 * 32px backdrop blur, mist shadow) — one across the top, one over the right. No texture on this card in Figma.
 *
 * The composition is laid out in the comp's own units and scaled to fit the card (`--s` px per unit). It is the
 * *content* box (19,11 → 497,449 of the frame) that is fitted and centered — the Figma frame has ~100 empty units
 * under the stack, so fitting the frame itself sat everything high.
 *
 * Motion: on enter the slab appears, the sheets rise into place bottom → top; the top sheet floats at rest and the
 * sheets fan apart on hover. The dimension line measures the stack live — its top tick and bar follow the top sheet
 * through the enter, the float and the lift. The glass panels wander on slow loops and ease outward on hover.
 * Reduced motion: the resting frame.
 */
const CONTENT = {x: 19, y: 11, w: 478, h: 438}
const PAD = 24
const u = (n: number) => `calc(${n} * var(--s))`

const GLASS = [
    {left: 19, top: 11, w: 448, h: 161, dur: '11s', delay: '0s', hover: 'group-hover/tokens:-translate-y-[10px]'},
    {left: 315, top: 221, w: 182, h: 219, dur: '8.5s', delay: '-3s', hover: 'group-hover/tokens:translate-x-[10px]'},
]

export function TokensHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [entered, setEntered] = useState(false)
    const [scale, setScale] = useState(1)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const fit = () => setScale(Math.min(el.clientWidth / (CONTENT.w + PAD * 2), el.clientHeight / (CONTENT.h + PAD * 2)))
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setEntered(true); io.disconnect() } }, {threshold: 0.35})
        io.observe(el)
        return () => { ro.disconnect(); io.disconnect() }
    }, [])
    const on = entered || still
    return (
        <div
            ref={root}
            aria-hidden
            data-entered={on || undefined}
            className={cn('group/tokens relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-primary-elevation-3', className)}
            style={{['--s' as string]: `${scale}px`}}
        >
            <div className="relative" style={{width: u(CONTENT.w), height: u(CONTENT.h)}}>
                <TokensStack className="absolute overflow-visible" style={{left: u(93 - CONTENT.x), top: u(119 - CONTENT.y), width: u(367), height: u(330)}} />
                {/* Frosted glass, Figma "Rectangle 30/31": transparent primary 10 (inverted), stroke-primary, blur 32, mist shadow. */}
                {GLASS.map((g, i) => (
                    <div
                        key={i}
                        className={cn('absolute transition-transform duration-700 ease-out', !still && g.hover)}
                        style={{left: u(g.left - CONTENT.x), top: u(g.top - CONTENT.y), width: u(g.w), height: u(g.h)}}
                    >
                        <div
                            className={cn('size-full rounded-md border border-stroke-primary bg-surface-transparent-primary-10-inverted backdrop-blur-[32px] mist-shadow-md', !still && 'motion-safe:[animation:dd-tk-glass_var(--dur)_ease-in-out_infinite]')}
                            style={{['--dur' as string]: g.dur, animationDelay: g.delay}}
                        />
                    </div>
                ))}
            </div>
            <style>{`
                /* Root-level offsets (px as numbers): the top sheet's enter, the float bob, the hover lift. */
                .group\\/tokens { --dd-tk-enter3: 28; --dd-tk-lift: 0; transition: --dd-tk-enter3 700ms cubic-bezier(0.16, 1, 0.3, 1) 400ms, --dd-tk-lift 500ms cubic-bezier(0.16, 1, 0.3, 1); }
                .group\\/tokens[data-entered] { --dd-tk-enter3: 0; }
                @media (prefers-reduced-motion: no-preference) {
                    .group\\/tokens[data-entered] { animation: dd-tk-float 6s ease-in-out 1.2s infinite; }
                    .group\\/tokens:hover { --dd-tk-lift: -14; }
                }
                /* Enter: slab fades, sheets rise bottom → top. */
                .group\\/tokens [data-part] { transform-box: fill-box; transform-origin: center; }
                .group\\/tokens [data-part="slab"], .group\\/tokens [data-part^="sheet"] { opacity: 0; --dd-tk-enter: 28; transition: --dd-tk-enter 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease; transform: translateY(calc(var(--dd-tk-enter) * 1px)); }
                .group\\/tokens [data-part="sheet-1"] { transition-delay: 120ms; }
                .group\\/tokens [data-part="sheet-2"] { transition-delay: 260ms; transform: translateY(calc((var(--dd-tk-enter) + var(--dd-tk-lift) * 0.5) * 1px)); }
                .group\\/tokens [data-part="sheet-3"] { transition-delay: 400ms; transform: translateY(calc((var(--dd-tk-enter3) + var(--dd-tk-bob) + var(--dd-tk-lift)) * 1px)); }
                .group\\/tokens[data-entered] [data-part="slab"], .group\\/tokens[data-entered] [data-part^="sheet"] { opacity: 1; --dd-tk-enter: 0; }
                /* The measure line: fades in, then its top tick and bar follow the top sheet (the base tick stays). */
                .group\\/tokens [data-part="line"] { opacity: 0; transition: opacity 600ms ease 300ms; }
                .group\\/tokens[data-entered] [data-part="line"] { opacity: 1; }
                .group\\/tokens [data-part="line-top"] { transform: translateY(calc((var(--dd-tk-enter3) + var(--dd-tk-bob) + var(--dd-tk-lift)) * 1px)); }
                .group\\/tokens [data-part="line-bar"] { transform-origin: 50% 100%; transform: scaleY(calc(1 - (var(--dd-tk-enter3) + var(--dd-tk-bob) + var(--dd-tk-lift)) / 265.44)); }
            `}</style>
        </div>
    )
}
