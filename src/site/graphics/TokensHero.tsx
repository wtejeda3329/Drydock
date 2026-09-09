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
 * The composition is laid out in the comp's own 568×548 units and scaled to fit the card (`--s` px per unit),
 * centered, so it keeps Figma's proportions at any card size.
 *
 * No Figma comment on this hero. Proposal: on enter the slab appears, the sheets rise into place bottom → top and
 * the dimension line draws; at rest the top sheet floats and the glass drifts the other way; on hover the sheets fan
 * apart. Reduced motion: the resting frame.
 */
const CARD_W = 568
const CARD_H = 548
const u = (n: number) => `calc(${n} * var(--s))`

const GLASS = [
    {left: 19, top: 11, w: 448, h: 161, delay: '0s'},
    {left: 315, top: 221, w: 182, h: 219, delay: '-4.5s'},
]

export function TokensHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [entered, setEntered] = useState(false)
    const [scale, setScale] = useState(1)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const fit = () => setScale(Math.min(el.clientWidth / CARD_W, el.clientHeight / CARD_H))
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
            <div className="relative" style={{width: u(CARD_W), height: u(CARD_H)}}>
                <TokensStack className="absolute overflow-visible" style={{left: u(93), top: u(119), width: u(367), height: u(330)}} />
                {/* Frosted glass, Figma "Rectangle 30/31": transparent primary 10 (inverted), stroke-primary, blur 32, mist shadow. */}
                {GLASS.map((g, i) => (
                    <div
                        key={i}
                        className={cn('absolute rounded-md border border-stroke-primary bg-surface-transparent-primary-10-inverted backdrop-blur-[32px] mist-shadow-md', !still && 'motion-safe:[animation:dd-drift_9s_ease-in-out_infinite]')}
                        style={{left: u(g.left), top: u(g.top), width: u(g.w), height: u(g.h), animationDelay: g.delay}}
                    />
                ))}
            </div>
            <style>{`
                /* Enter: slab fades, sheets rise bottom → top, the line draws. The three offsets add up. */
                .group\\/tokens [data-part] { transform-box: fill-box; transform-origin: center; transform: translateY(calc(var(--dd-enter) + var(--dd-bob) + var(--dd-lift))); transition: --dd-enter 700ms cubic-bezier(0.16, 1, 0.3, 1), --dd-lift 500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease; }
                .group\\/tokens [data-part="slab"], .group\\/tokens [data-part^="sheet"] { opacity: 0; --dd-enter: 28px; }
                .group\\/tokens [data-part="sheet-1"] { transition-delay: 120ms, 0ms, 120ms; }
                .group\\/tokens [data-part="sheet-2"] { transition-delay: 260ms, 0ms, 260ms; }
                .group\\/tokens [data-part="sheet-3"] { transition-delay: 400ms, 0ms, 400ms; }
                .group\\/tokens [data-part="line"] { clip-path: inset(100% 0 0 0); transition: clip-path 900ms ease 650ms; }
                .group\\/tokens[data-entered] [data-part="slab"], .group\\/tokens[data-entered] [data-part^="sheet"] { opacity: 1; --dd-enter: 0px; }
                .group\\/tokens[data-entered] [data-part="line"] { clip-path: inset(0 0 0 0); }
                /* Rest: the top sheet floats (once it is in). Hover: the sheets fan apart. */
                @media (prefers-reduced-motion: no-preference) {
                    .group\\/tokens[data-entered] [data-part="sheet-3"] { animation: dd-float 6s ease-in-out 1.2s infinite; }
                    .group\\/tokens:hover [data-part="sheet-3"] { --dd-lift: -14px; }
                    .group\\/tokens:hover [data-part="sheet-2"] { --dd-lift: -7px; }
                }
            `}</style>
        </div>
    )
}
