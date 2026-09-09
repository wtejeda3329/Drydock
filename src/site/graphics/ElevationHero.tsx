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
 * The 620×500 composition scales to cover the card. Motion (Tej, 2026-09-09): the stacking animation on a loop —
 * the layers slide up into place one after another, bottom layer first (his "delayed wave"), hold for a second,
 * then the same animation reverses (top layer leaves first), holds briefly, and it starts again. No hover. The loop
 * only runs while the card is on screen. Reduced motion: the finished stack, still.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYERS = ELEVATION_LAYERS.length
const STAGGER_MS = 150
const MOVE_MS = 900
const HOLD_STACKED_MS = 1000
const HOLD_EMPTY_MS = 500
const PHASE_MS = (LAYERS - 1) * STAGGER_MS + MOVE_MS // one direction, last layer included

export function ElevationHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [stacked, setStacked] = useState(false)
    const [scale, setScale] = useState(1)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const fit = () => setScale(Math.max(el.clientWidth / FRAME_W, el.clientHeight / FRAME_H))
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        if (still) return () => ro.disconnect()

        // stack → hold → unstack → hold → …, only while on screen
        let timer = 0
        let up = false
        const step = () => {
            up = !up
            setStacked(up)
            timer = window.setTimeout(step, PHASE_MS + (up ? HOLD_STACKED_MS : HOLD_EMPTY_MS))
        }
        const io = new IntersectionObserver(([e]) => {
            window.clearTimeout(timer)
            if (e?.isIntersecting) step()
            else { up = false; setStacked(false) }
        }, {threshold: 0.2})
        io.observe(el)
        return () => { ro.disconnect(); io.disconnect(); window.clearTimeout(timer) }
    }, [still])
    return (
        <div
            ref={root}
            aria-hidden
            data-stacked={stacked || still || undefined}
            className={cn('group/elevation relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-elevation-0', className)}
        >
            <div className="relative shrink-0" style={{width: FRAME_W * scale, height: FRAME_H * scale}}>
                {ELEVATION_LAYERS.map((L, i) => (
                    <div
                        key={L.level}
                        data-layer={L.level}
                        className="absolute inset-0 transition-[transform,opacity] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{transitionDuration: `${MOVE_MS}ms`, ['--i' as string]: i}}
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
                /* Unstacked: each layer waits below. The delay comes from the state being entered, so stacking runs
                   bottom layer first and unstacking runs top layer first — the same animation, reversed. */
                .group\\/elevation [data-layer] { opacity: 0; transform: translate3d(0, 44px, 0); transition-delay: calc((${LAYERS - 1} - var(--i)) * ${STAGGER_MS}ms); }
                .group\\/elevation[data-stacked] [data-layer] { opacity: 1; transform: translate3d(0, 0, 0); transition-delay: calc(var(--i) * ${STAGGER_MS}ms); }
            `}</style>
        </div>
    )
}
