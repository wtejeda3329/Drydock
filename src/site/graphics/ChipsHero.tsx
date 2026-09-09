import {HandPointingIcon} from '@phosphor-icons/react'
import {useEffect, useRef, useState} from 'react'
import {CHIPS, ChipsLayer} from './ChipsLayer'
import {ComponentsHero, cu} from './ComponentsHero'
import {useReducedMotion} from './useReducedMotion'

/**
 * Chips hero — the Components template with the three isometric chips (Figma 3363:12630) on top, under Figma's
 * Paper-Shadow-lg. Motion, per Tej's comment ("animate disappearing? Maybe with a juxtaposed 2D (but still stylized)
 * mouse"): a flat 2D pointer (Phosphor's pointing hand) comes in, taps the first chip's ×, the chip pops away and the rest slide along the
 * row to close the gap — three times, like clearing a filter row — then the cursor leaves and the chips pop back in.
 * While the pointer is over a chip, the chip shows a hover tint (primary-action at 25% over its top).
 * Reduced motion: the still illustration, no cursor. Only runs while on screen.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 47 - 24, top: 85 - 36, w: 575, h: 391}
const N = CHIPS.length
const CURSOR = 36 // card units (Tej: 75% of the first cut)
/** Where the fingertip sits in the pointing-hand icon's box (fraction of its size). */
const TIP: [number, number] = [0.4, 0.06]
const PARK: [number, number] = [LAYER.w + 70, LAYER.h + 90] // off the card past the bottom-right corner, in layer units

type Frame = {cursor: [number, number]; press: boolean; hover: number | null; gone: boolean[]; shift: [number, number][]}
const REST: Frame = {cursor: PARK, press: false, hover: null, gone: CHIPS.map(() => false), shift: CHIPS.map(() => [0, 0])}

/** The loop as keyframes [at ms, frame]. Chips go in row order; the survivors slide by the closed gap (start → next start). */
function timeline(): [number, Frame][] {
    const steps: [number, Frame][] = []
    let t = 0
    const gone = CHIPS.map(() => false)
    const shift: [number, number][] = CHIPS.map(() => [0, 0])
    const closeOf = (k: number): [number, number] => [CHIPS[k]!.close[0] + shift[k]![0], CHIPS[k]!.close[1] + shift[k]![1]]
    const snap = (cursor: [number, number], press = false, hover: number | null = null): Frame => ({cursor, press, hover, gone: [...gone], shift: shift.map(v => [...v] as [number, number])})
    steps.push([t, snap(PARK)])
    for (let k = 0; k < N; k++) {
        t += k === 0 ? 700 : 520
        steps.push([t, snap(closeOf(k))]) // head for the ×
        t += 420
        steps.push([t, snap(closeOf(k), false, k)]) // landed: the chip shows its hover
        t += 260
        steps.push([t, snap(closeOf(k), true, k)]) // press
        t += 130
        gone[k] = true
        if (k + 1 < N) { const d = [CHIPS[k + 1]!.start[0] - CHIPS[k]!.start[0], CHIPS[k + 1]!.start[1] - CHIPS[k]!.start[1]]; for (let j = k + 1; j < N; j++) shift[j] = [shift[j]![0] - d[0]!, shift[j]![1] - d[1]!] }
        steps.push([t, snap(closeOf(k), false)]) // release: the chip pops away, the rest slide
    }
    t += 700
    steps.push([t, snap(PARK)]) // the cursor leaves
    t += 900
    gone.fill(false)
    for (let j = 0; j < N; j++) shift[j] = [0, 0]
    steps.push([t, snap(PARK)]) // everything comes back
    t += 1500
    return [...steps, [t, snap(PARK)]]
}
const TIMELINE = timeline()
const LOOP_MS = TIMELINE[TIMELINE.length - 1]![0]

export function ChipsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [frame, setFrame] = useState<Frame>(REST)
    const [running, setRunning] = useState(false)
    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const io = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting), {threshold: 0.2})
        io.observe(el)
        return () => io.disconnect()
    }, [still])
    useEffect(() => {
        if (!running) return
        let i = -1
        const t0 = performance.now()
        let raf = 0
        const tick = (now: number) => {
            const t = (now - t0) % LOOP_MS
            let k = 0
            while (k + 1 < TIMELINE.length && TIMELINE[k + 1]![0] <= t) k++
            if (k !== i) { i = k; setFrame(TIMELINE[k]![1]) }
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => { cancelAnimationFrame(raf); setFrame(REST) }
    }, [running])
    const f = still ? REST : frame
    return (
        <ComponentsHero className={className}>
            <div ref={root} className="absolute inset-0">
                {/* one SVG layer per chip, back to front; the layers themselves move and fade (plain HTML transforms) */}
                {([2, 1, 0] as const).map(k => (
                    <ChipsLayer
                        key={k}
                        chip={k}
                        data-hovered={f.hover === k || undefined}
                        className="group/chips absolute overflow-visible"
                        style={{
                            left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h), filter: SHADOW,
                            transformOrigin: `${((CHIPS[k]!.center[0] / LAYER.w) * 100).toFixed(2)}% ${((CHIPS[k]!.center[1] / LAYER.h) * 100).toFixed(2)}%`,
                            transform: `translate(${cu(f.shift[k]![0])}, ${cu(f.shift[k]![1])}) scale(${f.gone[k] ? 0.6 : 1})`,
                            opacity: f.gone[k] ? 0 : 1,
                            // a removed chip is gone (140ms) before the survivors slide (delay 140ms): it is drawn above the
                            // ones behind it, so it must never still be fading while they pass under it
                            transition: f.gone[k] ? 'transform 140ms ease-in, opacity 140ms ease' : 'transform 360ms cubic-bezier(0.2, 0.8, 0.2, 1) 140ms, opacity 140ms ease',
                        }}
                    />
                ))}
                <style>{`
                    .group\\/chips [data-hover] { opacity: 0; transition: opacity 150ms ease; }
                    .group\\/chips[data-hovered] [data-hover] { opacity: 1; }
                `}</style>
                {/* the 2D pointer, juxtaposed on the 3D scene — positioned in the layer's coordinates, its fingertip on the target */}
                {!still && (
                    <div
                        aria-hidden
                        className="pointer-events-none absolute transition-transform duration-[480ms] ease-[cubic-bezier(0.3,0.7,0.2,1)]"
                        style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(CURSOR), height: cu(CURSOR), transform: `translate(${cu(f.cursor[0] - CURSOR * TIP[0])}, ${cu(f.cursor[1] - CURSOR * TIP[1])}) scale(${f.press ? 0.9 : 1})`, transformOrigin: `${TIP[0] * 100}% ${TIP[1] * 100}%`}}
                    >
                        <HandPointingIcon weight="duotone" className="size-full text-unchanging-white" style={{filter: 'drop-shadow(0 0 1px var(--dd-surface-primary-elevation-1)) drop-shadow(0 0 1px var(--dd-surface-primary-elevation-1)) drop-shadow(0 2px 3px var(--dd-shadow-colors-themed-shadow-color))'}} />
                    </div>
                )}
            </div>
        </ComponentsHero>
    )
}
