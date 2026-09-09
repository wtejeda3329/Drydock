import {useEffect, useRef, useState} from 'react'
import {cn} from '../../lib/cn'
import {ELEVATION_LAYERS, FRAME_H, FRAME_W} from './elevationLayers'
import {Texture} from './Texture'
import {useReducedMotion} from './useReducedMotion'

/**
 * Elevation hero — Figma "Frame 56526" (3235:4831, 620×500, surface-elevation-0, corner lg, clipped) holding
 * "Layer_1" (3243:1724): five paper-cut contour layers stepping through surface-secondary-elevation-1 → 5 (bottom →
 * top — the graphic *is* the elevation scale), each with Figma's Paper-Shadow-lg (three themed-shadow drop shadows),
 * under the "crumpled 1" paper texture at soft-light 75%.
 *
 * The 620×500 composition scales to cover the card. Motion, per Tej's Figma comment ("can these move in like a
 * delayed wave?"): on enter the layers slide up into place one after another, bottom layer first; at rest a slow
 * wave keeps passing through the stack with the same delay order; on hover the layers lift in sequence and their
 * shadows deepen. Reduced motion: the resting frame.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const SHADOW_LIFTED = 'drop-shadow(0 8px 5px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 22px 14px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 14px var(--dd-shadow-colors-themed-shadow-color))'
const STAGGER_MS = 150

export function ElevationHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [entered, setEntered] = useState(false)
    const [scale, setScale] = useState(1)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const fit = () => setScale(Math.max(el.clientWidth / FRAME_W, el.clientHeight / FRAME_H))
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
            className={cn('group/elevation relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-elevation-0', className)}
        >
            <div className="relative shrink-0" style={{width: FRAME_W * scale, height: FRAME_H * scale}}>
                {ELEVATION_LAYERS.map((L, i) => (
                    // outer: enter + hover lift (transitions) · inner: the resting wave (keyframes) · svg: the shadows
                    <div
                        key={L.level}
                        data-layer={L.level}
                        className="absolute inset-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{transitionDelay: `${i * STAGGER_MS}ms`, ['--i' as string]: i}}
                    >
                        <div className={cn('size-full', !still && 'motion-safe:[animation:dd-el-wave_7s_ease-in-out_infinite]')} style={{animationDelay: `${-7 + i * 0.35}s`}}>
                            <svg viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} className="size-full overflow-visible transition-[filter] duration-700" style={{filter: SHADOW}}>
                                <g transform={`translate(${L.dx} ${L.dy})`} fill={`var(--dd-surface-secondary-elevation-${L.level})`}>
                                    {L.paths.map((d, j) => <path key={j} d={d} />)}
                                </g>
                            </svg>
                        </div>
                    </div>
                ))}
                <Texture kind="crumpled" opacity={0.75} />
            </div>
            <style>{`
                /* Enter: each layer slides up into place, bottom layer first (the delay is on the element). */
                .group\\/elevation [data-layer] { opacity: 0; transform: translate3d(0, 44px, 0); }
                .group\\/elevation[data-entered] [data-layer] { opacity: 1; transform: translate3d(0, 0, 0); }
                @media (prefers-reduced-motion: no-preference) {
                    /* Hover: the layers lift in sequence (higher layers further) and the shadows deepen. */
                    .group\\/elevation[data-entered]:hover [data-layer] { transform: translate3d(0, calc(var(--i) * -3px), 0); transition-delay: calc(var(--i) * 60ms); }
                    .group\\/elevation:hover [data-layer] svg { filter: ${SHADOW_LIFTED}; }
                }
            `}</style>
        </div>
    )
}
