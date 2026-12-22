import {useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {useReducedMotion} from '../../graphics/useReducedMotion'
import {HeroColors, HeroKit, HeroScreen, HeroType} from './HeroSpecimen'
import {CASCADE_MS, useOnChange, useOnScreen, usePageLook} from './heroMotion'

/**
 * The home hero's picture (2026-12-21, Tej's pick "Into the Dry Dock", set as the "Exploded View"): a technical
 * drawing of Drydock's four layers, colours, type, components and an app, in the site's isometric view, each a flat pane
 * of real components named by a numbered callout on a leader line. The panes are lowered into the dock one by one the
 * first time the hero shows, and each one's callout comes with it: its dot lands on the pane's corner, the line draws
 * out and the name rises in. They always wear the brand chosen in the header; when it changes, the new brand climbs the
 * stack from the bottom, a light passing over each pane as it lifts and settles, its dot pulsing in the new ink, the
 * ink running down the line and the name taking it last (Tej: "it should always go with the selected brand"; "it
 * should all animate elegantly and cohesively"). The pointer tilts the view and opens the layers apart.
 *
 * A callout is pinned to its pane: its place is measured from a marker on the pane's corner, every frame while
 * anything moves, so it rides the landing, the lift, the tilt and the opening exactly, whatever the easing.
 */
type LayerBody = 'colors' | 'type' | 'kit' | 'screen'
type Layer = {label: string; body: LayerBody}

const SETUP = {
    /** The drawing's own size; it scales down to fit its box. */
    w: 780, h: 740,
    /** A pane: width and depth (its length into the picture). */
    pw: 360, pd: 296,
    /** How far apart the layers float, at rest and opened by the pointer. */
    gap: 150, open: 170,
    /** Where the dock's centre sits in the drawing, as shares of its width and height. */
    ox: 0.43, oy: 0.79,
    layers: [
        {label: 'Colors', body: 'colors'}, {label: 'Type', body: 'type'}, {label: 'Components', body: 'kit'}, {label: 'Apps', body: 'screen'},
    ] as Layer[],
}
const s = SETUP

/** Below this the callouts would be too small to read: the drawing drops them and draws only the stack. */
const NARROW = 540

/** True isometric, the site's Iso Nav. */
const ISO_X = 54.7356, ISO_Z = -45

/** The callouts: the dot sits this far right of its pane's corner, and the names start at this x. */
const DOT_GAP = 10
const CALLOUT_X = s.w - 140
/** The motion's one easing family: things arrive on `EASE`, and a lift and settle runs on `SWELL`. */
const EASE = 'cubic-bezier(0.22, 0.8, 0.28, 1)'
const SWELL = 'cubic-bezier(0.45, 0, 0.25, 1)'
/** On a new brand, how long after its dot a callout's name takes it: the ink runs down the line first. */
const NAME_LAG = 180

function body(kind: LayerBody): ReactNode {
    switch (kind) {
        case 'colors': return <div className="h-full p-lg"><HeroColors/></div>
        case 'type': return <div className="h-full p-lg"><HeroType/></div>
        case 'kit': return <div className="h-full p-lg"><HeroKit/></div>
        case 'screen': return <div className="h-full px-md pt-density-md"><HeroScreen className="[&_[data-rise]:nth-child(n+4)]:hidden"/></div>
    }
}

/** A pane's face in each theme, edged by a hairline: in dark the panes step up the elevations (the top one lit); in
 *  light they're paper on the pale card, the top one white. */
function face(theme: 'light' | 'dark', i: number, top: boolean) {
    if (theme === 'light') return cn('border-stroke-primary', top ? 'bg-surface-elevation-0' : 'bg-surface-primary-elevation-1')
    return cn('border-stroke-subtle', top ? 'bg-surface-primary-elevation-1' : i % 2 ? 'bg-surface-primary-elevation-3' : 'bg-surface-primary-elevation-2')
}

/** From `xl` the hero is two columns on a laptop's screen too, so the picture's height is capped to a share of the
 *  window's (`capVh`); the hero's placeholder carries the same cap (`xl:max-h-[…vh]`). */
const XL = '(min-width: 80rem)'
const subscribeWindow = (onChange: () => void) => {
    window.addEventListener('resize', onChange)
    return () => window.removeEventListener('resize', onChange)
}
const useWindowHeight = () => useSyncExternalStore(subscribeWindow, () => (window.matchMedia(XL).matches ? window.innerHeight : Infinity), () => Infinity)

export default function DryDockScene({className, capVh}: {
    className?: string
    /** From `xl`, the most of the window's height the picture may take, in vh. */
    capVh?: number
}) {
    const {brand, theme, density} = usePageLook()
    const reduced = useReducedMotion()
    const rootRef = useRef<HTMLDivElement>(null)
    const drawingRef = useRef<HTMLDivElement>(null)
    const plates = useRef<(HTMLDivElement | null)[]>([])
    const shadows = useRef<(HTMLDivElement | null)[]>([])
    // Each callout: a marker on its pane's corner, the dot-and-line row pinned to it, and the name.
    const marks = useRef<(HTMLSpanElement | null)[]>([])
    const rows = useRef<(HTMLDivElement | null)[]>([])
    const lines = useRef<(HTMLSpanElement | null)[]>([])
    const names = useRef<(HTMLDivElement | null)[]>([])
    const onScreen = useOnScreen(rootRef)
    const [open, setOpen] = useState(false)
    const [tilt, setTilt] = useState({x: 0, y: 0})
    const [boxWidth, setBoxWidth] = useState(s.w)
    const [lit, setLit] = useState(() => s.layers.map(() => false))
    // Each layer's own brand, so a change can climb the stack, and its callout name's, a step behind; they start on
    // the page's.
    const [layerBrands, setLayerBrands] = useState(() => s.layers.map(() => brand))
    const [nameBrands, setNameBrands] = useState(() => s.layers.map(() => brand))
    const landed = useRef(false)
    const timers = useRef<number[]>([])
    useEffect(() => () => timers.current.forEach(clearTimeout), [])

    // Fit the drawing to its box.
    useLayoutEffect(() => {
        const el = rootRef.current
        if (!el) return
        const fit = () => setBoxWidth(el.clientWidth)
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    // Pin each callout to its pane's corner, where the pane is drawn right now (mid-transition included): all the
    // corners are read before any callout moves, so one frame costs one style pass.
    const place = useCallback(() => {
        const drawing = drawingRef.current
        if (!drawing) return
        const box = drawing.getBoundingClientRect()
        const k = box.width / s.w
        if (!k) return
        const at = marks.current.map((m) => m?.getBoundingClientRect())
        at.forEach((r, i) => {
            const row = rows.current[i], line = lines.current[i], name = names.current[i]
            if (!r || !row || !line || !name) return
            const x = (r.left - box.left) / k + DOT_GAP, y = (r.top - box.top) / k
            row.style.transform = `translate(${x}px, ${y}px)`
            line.style.width = `${Math.max(0, CALLOUT_X - x - 22)}px`
            name.style.transform = `translate(${CALLOUT_X}px, ${y}px)`
        })
    }, [])
    useLayoutEffect(place)
    // While anything moves (a transition or an animation), the callouts follow it frame by frame, for `ms`.
    const following = useRef({until: 0, frame: 0})
    const follow = useCallback((ms: number) => {
        const f = following.current
        f.until = Math.max(f.until, performance.now() + ms)
        if (f.frame) return
        const tick = () => {
            place()
            f.frame = performance.now() < f.until ? requestAnimationFrame(tick) : 0
        }
        f.frame = requestAnimationFrame(tick)
    }, [place])
    useEffect(() => () => cancelAnimationFrame(following.current.frame), [])

    // The landing, once, the first time the hero is on screen: each pane lowered in from a little above, fading in as
    // it comes, so nothing is ever cut by the card's top edge; as it lands its dot appears on its corner, the line
    // draws out and the name rises in.
    useEffect(() => {
        if (!onScreen || landed.current) return
        landed.current = true
        if (reduced) return
        plates.current.forEach((plate, i) => plate?.animate(
            [
                {translate: '0 0 200px', opacity: 0},
                {opacity: 1, offset: 0.4},
                {translate: '0 0 -8px', offset: 0.78},
                {translate: '0 0 0', opacity: 1},
            ],
            {duration: 1150, delay: 120 + i * 220, easing: EASE, fill: 'backwards'},
        ))
        shadows.current.forEach((shadow, i) => shadow?.animate(
            [{opacity: 0, scale: '1.5'}, {opacity: 1, scale: '1'}],
            {duration: 1000, delay: 120 + i * 220, easing: EASE, fill: 'backwards'},
        ))
        rows.current.forEach((row, i) => {
            const at = 120 + i * 220
            row?.querySelector('[data-dot]')?.animate(
                [{scale: '0', opacity: 0}, {scale: '1.3', opacity: 1, offset: 0.6}, {scale: '1', opacity: 1}],
                {duration: 380, delay: at + 820, easing: EASE, fill: 'backwards'},
            )
            lines.current[i]?.animate([{scale: '0 1'}, {scale: '1 1'}], {duration: 460, delay: at + 940, easing: EASE, fill: 'backwards'})
            names.current[i]?.querySelector('[data-name]')?.animate(
                [{opacity: 0, translate: '0 8px'}, {opacity: 1, translate: '0 0'}],
                {duration: 480, delay: at + 1080, easing: EASE, fill: 'backwards'},
            )
        })
        follow(120 + (s.layers.length - 1) * 220 + 1150 + 100)
    }, [onScreen, reduced, follow])

    // A new brand from the header climbs the stack: each layer takes it CASCADE_MS after the one under it. A change
    // mid-climb starts the climb again toward the latest pick, so it always settles on the brand the header shows.
    useOnChange(brand, (next) => {
        const current = () => document.documentElement.getAttribute('data-brand') === next
        s.layers.forEach((_, i) => {
            const at = reduced ? 0 : i * CASCADE_MS
            timers.current.push(window.setTimeout(() => {
                // The latest pick wins: a timer from an older pick finds the page on another brand and does nothing.
                if (!current()) return
                setLayerBrands((now) => now.map((b, j) => (j === i ? next : b)))
                if (reduced) {
                    setNameBrands((now) => now.map((b, j) => (j === i ? next : b)))
                    return
                }
                setLit((now) => now.map((l, j) => l || j === i))
                timers.current.push(window.setTimeout(() => setLit((now) => now.map((l, j) => l && j !== i)), 650))
                // The pane: a light passes over it as it lifts a little and settles (added to any landing still running).
                const plate = plates.current[i]
                plate?.querySelector<HTMLElement>('[data-sweep]')?.animate(
                    [{transform: 'translate3d(-110%, 0, 0)', opacity: 0}, {opacity: 1, offset: 0.3}, {transform: 'translate3d(110%, 0, 0)', opacity: 0}],
                    {duration: 700, easing: SWELL},
                )
                plate?.animate([{translate: '0 0 0'}, {translate: '0 0 14px', offset: 0.4}, {translate: '0 0 0'}], {duration: 640, easing: SWELL, composite: 'add'})
                // Its callout: the dot pulses in the new ink, a ring goes out from it, the ink runs down the line…
                const row = rows.current[i]
                row?.querySelector('[data-dot]')?.animate([{scale: '1'}, {scale: '1.5', offset: 0.35}, {scale: '1'}], {duration: 560, easing: SWELL})
                row?.querySelector('[data-ring]')?.animate([{scale: '1', opacity: 0.8}, {scale: '3.2', opacity: 0}], {duration: 720, easing: EASE})
                row?.querySelector('[data-ink]')?.animate(
                    [{scale: '0 1', opacity: 1}, {scale: '1 1', opacity: 1, offset: 0.55}, {scale: '1 1', opacity: 0}],
                    {duration: 760, easing: EASE},
                )
                follow(800)
                // …and the name takes the brand as the ink reaches it.
                timers.current.push(window.setTimeout(() => {
                    if (!current()) return
                    setNameBrands((now) => now.map((b, j) => (j === i ? next : b)))
                    names.current[i]?.querySelector('[data-name]')?.animate(
                        [{opacity: 0.3, translate: '0 5px'}, {opacity: 1, translate: '0 0'}],
                        {duration: 440, easing: EASE},
                    )
                }, NAME_LAG))
            }, at))
        })
    })
    // Under reduced motion, or for a pick the timers missed (a tab hidden mid-climb), the layers simply match the page.
    useEffect(() => {
        const id = window.setTimeout(() => {
            const match = (now: string[]) => (now.every((b) => b === brand) ? now : s.layers.map(() => brand))
            setLayerBrands(match)
            setNameBrands(match)
        }, (s.layers.length - 1) * CASCADE_MS + NAME_LAG + 600)
        return () => window.clearTimeout(id)
    }, [brand])

    // The callouts stay while they're readable; in a narrow box the drawing drops them and is only as wide as the
    // stack, centred.
    const callouts = boxWidth >= NARROW
    const w = callouts ? s.w : NARROW
    const ox = callouts ? s.ox : 0.5
    const windowHeight = useWindowHeight()
    const scale = Math.min(1, boxWidth / w, capVh ? (windowHeight * capVh) / 100 / s.h : Infinity)

    const onMove = (e: React.PointerEvent) => {
        if (reduced || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        setTilt({x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5})
        follow(650)
    }
    const gap = open && !reduced ? s.open : s.gap
    const rx = ISO_X - tilt.y * 6, rz = ISO_Z + tilt.x * 8
    const z = (i: number) => 30 + i * gap

    return (
        <div ref={rootRef} className={cn('relative w-full', className)} style={{height: s.h * scale}}
             onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setOpen(true); follow(650) } }}
             onPointerLeave={() => { setOpen(false); setTilt({x: 0, y: 0}); follow(650) }}
             onPointerMove={onMove}>
            <div aria-hidden data-brand={brand} data-theme={theme}
                 className={cn('pointer-events-none absolute inset-x-[12%] bottom-[10%] top-[28%] rounded-pill bg-primary-action blur-[90px] transition-colors duration-700',
                     theme === 'light' ? 'opacity-25' : 'opacity-20')}/>
            <div ref={drawingRef} inert aria-hidden className="absolute top-0 origin-top-left" style={{left: Math.max(0, (boxWidth - w * scale) / 2), width: w, height: s.h, transform: `scale(${scale})`}}>
                {/* The deck, tilted a few degrees by the pointer. */}
                <div className="absolute [transform-style:preserve-3d] transition-transform duration-500 ease-out"
                     style={{left: w * ox, top: s.h * s.oy, transform: `rotateX(${rx}deg) rotateZ(${rz}deg)`}}>
                    <div className="absolute [transform-style:preserve-3d]">
                        {/* The dock's floor: a grid in the page's own stroke, and each layer's shadow on it. */}
                        <div className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-stroke-subtle"
                             style={{width: s.pw + 220, height: s.pd + 220, backgroundImage: 'linear-gradient(var(--dd-stroke-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--dd-stroke-subtle) 1px, transparent 1px)', backgroundSize: '40px 40px', backgroundPosition: 'center'}}/>
                        {s.layers.map((_, i) => (
                            <div key={i} ref={(el) => { shadows.current[i] = el }}
                                 className={cn('absolute -translate-x-1/2 -translate-y-1/2 rounded-md', theme === 'light' ? 'bg-surface-scrim-light blur-xl' : 'bg-surface-scrim-medium blur-lg')}
                                 style={{width: s.pw, height: s.pd, opacity: (theme === 'light' ? 0.42 : 0.5) - i * (0.4 / s.layers.length)}}/>
                        ))}
                        {s.layers.map((layer, i) => (
                            <div key={layer.label} className="absolute [transform-style:preserve-3d] transition-transform duration-500 ease-out"
                                 style={{transform: `translate3d(0, 0, ${z(i)}px)`}}>
                                <div ref={(el) => { plates.current[i] = el }} data-brand={layerBrands[i]} data-theme={theme} data-density={density}
                                     className={cn('absolute overflow-hidden rounded-xs border', face(theme, i, i === s.layers.length - 1))}
                                     style={{width: s.pw, height: s.pd, left: -s.pw / 2, top: -s.pd / 2}}>
                                    {body(layer.body)}
                                    <div data-sweep className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-surface-transparent-primary-action-25 to-transparent opacity-0"/>
                                    {/* The corner the callout is pinned to. */}
                                    <span ref={(el) => { marks.current[i] = el }} data-corner className="absolute left-full top-full size-0"/>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* The callouts: a dot by each layer's corner, a leader line out to the right and the layer's number and
                    name, in the drawing's own plane so they never tilt. `place` puts them where the corners are drawn;
                    each wears its layer's brand, so a new one reaches it with the layer. */}
                {callouts && s.layers.map((layer, i) => (
                    <div key={layer.label}>
                        <div ref={(el) => { rows.current[i] = el }} data-brand={layerBrands[i]} data-theme={theme} data-density={density} className="absolute left-0 top-0">
                            <span data-ring className="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-pill border border-primary-ink opacity-0"/>
                            <span data-dot className={cn('absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-primary-ink transition-colors duration-300',
                                lit[i] ? 'bg-primary-action' : 'bg-surface-primary-elevation-2')}/>
                            <span ref={(el) => { lines.current[i] = el }} className="absolute left-[8px] top-0 h-px -translate-y-1/2 origin-left bg-stroke-primary">
                                <span data-ink className="absolute inset-0 origin-left bg-primary-ink opacity-0"/>
                            </span>
                        </div>
                        <div ref={(el) => { names.current[i] = el }} data-brand={nameBrands[i]} data-theme={theme} data-density={density} className="absolute left-0 top-0">
                            <div className="absolute -translate-y-1/2">
                                <div data-name className="flex items-baseline gap-xs whitespace-nowrap">
                                    <span className="label-sm text-primary-ink">{String(i + 1).padStart(2, '0')}</span>
                                    <span className={cn('label-lg transition-colors duration-300', lit[i] ? 'text-text-primary' : 'text-text-secondary')}>{layer.label}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
