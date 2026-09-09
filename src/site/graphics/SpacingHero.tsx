import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {Texture} from './Texture'
import {useReducedMotion} from './useReducedMotion'

/**
 * Spacing & Sizing hero — no Figma design; composed from the family the other heroes established: the Tokens
 * page's live dimension lines (primary-action, measuring in real time), the Icons/Typography card
 * (surface-secondary-elevation-2 with the dust texture in its own orientation) and a comp laid out in its own
 * units and scaled by `--s`.
 *
 * The picture: a component block — a frame (secondary-elevation-3, primary-shadow-lg) holding three rows
 * (secondary-elevation-5, primary-shadow-md) — each layer with its own drop shadow (Tej).
 * Its vertical rhythm is the density axis: the row gaps and the frame's y-padding step through the brand's REAL
 * density scale (what density-xl resolves to at tight / normal / loose = space-md / space-xl / space-3xl, read from
 * the tokens at mount) the way someone clicks the density switcher: hold, step, hold. Its width is the sizing axis
 * and breathes on a slower loop. A vertical line measures the frame's height, a horizontal one its width, and a
 * tick inside each gap measures the gap. Hover: the pointer's x sets the density directly (left = tight, right =
 * loose). Reduced motion: normal density, static.
 */
const COMP_W = 620
const COMP_H = 500
const ROW_H = 52
const ROW_W = 380
const PAD_X = 48
const ROWS = [1, 0.72, 0.86]
const MEASURE_GAP = 32
const TICK = 20
const LINE = 1.5
const u = (expr: string | number) => `calc((${expr}) * var(--s))`
const HOLD_MS = 1500
const MOVE_MS = 650
const CYCLE = [1, 2, 1, 0] // normal → loose → normal → tight (indexes into the scale)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** px of the three density steps for the current brand: density-xl at tight / normal / loose. */
function readScale(el: HTMLElement): [number, number, number] {
    const probe = document.createElement('div')
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    el.appendChild(probe)
    const px = (token: string) => { probe.style.width = `var(${token})`; return probe.offsetWidth }
    const scale: [number, number, number] = [px('--dd-space-md'), px('--dd-space-xl'), px('--dd-space-3xl')]
    probe.remove()
    return scale.every(n => n > 0) ? scale : [16, 32, 64]
}

export function SpacingHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const el = root.current
        if (!el) return
        const scale = readScale(el)
        const setVars = (d: number, kw: number) => { el.style.setProperty('--d', d.toFixed(2)); el.style.setProperty('--kw', kw.toFixed(4)) }
        const fit = () => el.style.setProperty('--s', `${Math.min(el.clientWidth / (COMP_W + 40), el.clientHeight / (COMP_H + 40))}px`)
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        if (still) { setVars(scale[1], 1); return () => ro.disconnect() }

        let raf = 0
        let d = scale[1]
        let pointer: number | null = null // 0..1 across the card while hovered
        // the switcher cycle: from → to over MOVE_MS, then hold
        let step = 0
        let from = d
        let to = scale[CYCLE[0]]
        let stepStart = performance.now()
        const t0 = stepStart
        const tick = (now: number) => {
            const kw = 1 + 0.15 * Math.sin(((now - t0) / 5200) * Math.PI * 2)
            if (pointer !== null) {
                // pointer x → density: tight at the left edge, normal in the middle, loose at the right
                const target = pointer < 0.5 ? scale[0] + (scale[1] - scale[0]) * (pointer / 0.5) : scale[1] + (scale[2] - scale[1]) * ((pointer - 0.5) / 0.5)
                d += (target - d) * 0.14
            } else {
                const t = now - stepStart
                if (t >= MOVE_MS + HOLD_MS) { step = (step + 1) % CYCLE.length; from = d; to = scale[CYCLE[step]]; stepStart = now }
                else d = from + (to - from) * easeInOut(Math.min(1, t / MOVE_MS))
            }
            setVars(d, kw)
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); pointer = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) }
        const onLeave = () => { pointer = null; from = d; to = scale[CYCLE[step]]; stepStart = performance.now() }
        el.addEventListener('pointermove', onMove)
        el.addEventListener('pointerleave', onLeave)
        return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave) }
    }, [still])

    // frame geometry in comp units, from --d (density px) and --kw (sizing)
    const fh = `${ROW_H * 3} + 4 * var(--d)`
    const fw = `${PAD_X * 2} + ${ROW_W} * var(--kw)`
    const ft = `(${COMP_H} - (${fh})) / 2`
    const fl = `(${COMP_W} - (${fw})) / 2 - ${MEASURE_GAP / 2 + TICK / 2}`
    const rowTop = (i: number) => `${ft} + var(--d) + ${i} * (${ROW_H} + var(--d))`
    const measure = 'absolute rounded-full bg-primary-action'
    return (
        <div
            ref={root}
            aria-hidden
            className={cn('group/spacing relative flex min-h-[420px] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-secondary-elevation-2', className)}
            style={{['--s' as string]: '1px', ['--d' as string]: 32, ['--kw' as string]: 1}}
        >
            <div className="relative" style={{width: u(COMP_W), height: u(COMP_H)}}>
                {/* the frame */}
                <div className="absolute rounded-md bg-surface-secondary-elevation-3 primary-shadow-lg" style={{left: u(fl), top: u(ft), width: u(fw), height: u(fh)}} />
                {/* the rows */}
                {ROWS.map((w, i) => (
                    <div key={i} className="absolute rounded-sm bg-surface-secondary-elevation-5 primary-shadow-md" style={{left: u(`${fl} + ${PAD_X}`), top: u(rowTop(i)), width: u(`${ROW_W * w} * var(--kw)`), height: u(ROW_H)}} />
                ))}
                {/* gap ticks: measure each gap between rows */}
                {[0, 1].map(i => (
                    <div key={i} className="absolute" style={{left: u(`${fl} + ${PAD_X / 2} - ${TICK / 4}`), top: u(`${rowTop(i)} + ${ROW_H}`), width: u(TICK / 2), height: u('var(--d)')}}>
                        <div className={measure} style={{left: 0, top: 0, width: '100%', height: u(LINE)}} />
                        <div className={measure} style={{left: '50%', top: 0, width: u(LINE), height: '100%', transform: 'translateX(-50%)'}} />
                        <div className={measure} style={{left: 0, bottom: 0, width: '100%', height: u(LINE)}} />
                    </div>
                ))}
                {/* height: a vertical dimension line right of the frame */}
                <div className="absolute" style={{left: u(`${fl} + (${fw}) + ${MEASURE_GAP}`), top: u(ft), width: u(TICK), height: u(fh)}}>
                    <div className={measure} style={{left: 0, top: 0, width: '100%', height: u(LINE)}} />
                    <div className={measure} style={{left: '50%', top: 0, width: u(LINE), height: '100%', transform: 'translateX(-50%)'}} />
                    <div className={measure} style={{left: 0, bottom: 0, width: '100%', height: u(LINE)}} />
                </div>
                {/* width: a horizontal dimension line under the frame */}
                <div className="absolute" style={{left: u(fl), top: u(`${ft} + (${fh}) + ${MEASURE_GAP}`), width: u(fw), height: u(TICK)}}>
                    <div className={measure} style={{left: 0, top: 0, width: u(LINE), height: '100%'}} />
                    <div className={measure} style={{left: 0, top: '50%', width: '100%', height: u(LINE), transform: 'translateY(-50%)'}} />
                    <div className={measure} style={{right: 0, top: 0, width: u(LINE), height: '100%'}} />
                </div>
            </div>
            <Texture turn flip="y" zoom={1.25} focus="80% 30%" opacity={0.35} />
        </div>
    )
}
