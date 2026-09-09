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
 * The 620×500 composition scales to cover the card. Motion (Tej, 2026-09-09): the enter stack stays — the layers
 * slide up into place one after another, bottom layer first (his "delayed wave" comment) — but there is no natural
 * movement after that (moving the cut layers at rest shows their cuts); on hover each layer grows, a step more than
 * the layer under it, so the stack rises toward you. Reduced motion: the resting frame, no hover growth.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
/** Hover growth per layer: the bottom layer grows GROW_BASE, each layer above it GROW_STEP more. */
const GROW_BASE = 0.01
const GROW_STEP = 0.02
const ENTER_STAGGER_MS = 150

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
    return (
        <div
            ref={root}
            aria-hidden
            data-entered={entered || still || undefined}
            data-still={still || undefined}
            className={cn('group/elevation relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-elevation-0', className)}
        >
            <div className="relative shrink-0" style={{width: FRAME_W * scale, height: FRAME_H * scale}}>
                {ELEVATION_LAYERS.map((L, i) => (
                    <div
                        key={L.level}
                        data-layer={L.level}
                        className="absolute inset-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{transitionDelay: `${i * ENTER_STAGGER_MS}ms`, ['--i' as string]: i, ['--grow' as string]: (1 + GROW_BASE + i * GROW_STEP).toFixed(3)}}
                    >
                        <svg viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} className="size-full overflow-visible" style={{filter: SHADOW}}>
                            <g transform={`translate(${L.dx} ${L.dy})`} fill={`var(--dd-surface-secondary-elevation-${L.level})`}>
                                {L.paths.map((d, j) => <path key={j} d={d} />)}
                            </g>
                        </svg>
                    </div>
                ))}
                <Texture kind="crumpled" opacity={0.75} />
            </div>
            <style>{`
                /* Enter: each layer slides up into place, bottom layer first (the delay is on the element). */
                .group\\/elevation [data-layer] { opacity: 0; transform: translate3d(0, 44px, 0); }
                .group\\/elevation[data-entered] [data-layer] { opacity: 1; transform: translate3d(0, 0, 0); }
                /* Hover: each layer grows, a step more than the one under it (--grow per layer, small stagger). */
                .group\\/elevation:not([data-still]):hover [data-layer] { transform: scale(var(--grow)); transition-delay: calc(var(--i) * 50ms); }
            `}</style>
        </div>
    )
}
