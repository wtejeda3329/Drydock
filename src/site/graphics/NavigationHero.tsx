import {CompassRoseIcon, DownloadSimpleIcon, TrophyIcon} from '@phosphor-icons/react'
import {useCallback, useEffect, useRef, useState, type PointerEvent} from 'react'
import {IsoNavigationSvg} from '../../Components/DDWebsiteComponents/IsoNavigationSvg'
import {Button} from '../../Components/UI/Button/Button'
import {Modal, ModalCard} from '../../Components/UI/Modal/Modal'
import {cn} from '../../lib/cn'
import {BOAT, BoatLayer} from './BoatLayer'
import {CARD_H, CARD_W, ComponentsHero} from './ComponentsHero'
import {OffsetDrydock} from './OffsetDrydock'
import dust2 from './textures/dust-scratches-2.jpg'

/**
 * Navigation hero — Tej's mini-game "Dodge the Shipping Containers" (2026-09-09), on the Components template with
 * the Figma boat (3356:4012):
 *
 *   rules    a card over the graphic explains the game; Play starts it
 *   playing  the pointer (mouse, or a thumb on mobile) steers the boat; shipping containers ride the current from
 *            the top left to the bottom right and must be dodged; the counter reads x/25; every stage (three of
 *            them) the current runs faster and the containers, the DRYDOCK pattern and the water change palette —
 *            secondary → primary → tertiary; the boat and the grain keep their own colors
 *   wrecked  a hit stops the game: "Wrecked at x/25", Try Again
 *   won      25 dodges open a full-screen modal showing the isometric navigation, with the package download (see
 *            isoNavPackage.ts); the unlock is remembered, so the rules card offers the download afterwards
 *
 * The ocean: the template's DRYDOCK pattern, flipped so its letters run with the boat's heading, tiled along and
 * across that axis (the designer faded the pattern's outer letters, so the overlaps blend) and scrolled with the grain to
 * read as the current; under the boat a small window shows the same pattern through an animated turbulence, a
 * subtle ripple. The scene is laid out in the card's 620×500 units and cover-scaled to the card. The loop runs on
 * requestAnimationFrame and paints the boat, containers, water and ripple directly (no React renders per frame).
 */
const GOAL = 25
const STAGES = [
    {until: 9, palette: 'secondary', speed: 120, spawnMs: 1250},
    {until: 17, palette: 'primary', speed: 170, spawnMs: 950},
    {until: GOAL, palette: 'tertiary', speed: 230, spawnMs: 720},
] as const
const stageOf = (dodges: number) => (dodges < STAGES[0].until ? 0 : dodges < STAGES[1].until ? 1 : 2)
/** Literal class names per stage — Tailwind only generates what it can read. */
const STAGE_CLASSES = {
    secondary: {bg: 'bg-surface-secondary-elevation-2', ink: 'text-secondary-action'},
    primary: {bg: 'bg-surface-primary-elevation-2', ink: 'text-primary-action'},
    tertiary: {bg: 'bg-surface-tertiary-elevation-2', ink: 'text-tertiary-action'},
} as const
/** The current: the flipped pattern's letter axis, top left → bottom right. */
const FLOW = {x: 0.866, y: 0.5}
/** One scroll period along the current; copies of the pattern sit this far apart, so scrolling by it wraps. */
const PERIOD = 1400
/** The pattern's letters sit in a diagonal band, so copies are also laid across the current at this pitch. */
const ACROSS = 720
const ACROSS_DIR = {x: -0.5, y: 0.866}
const BOAT_SCALE = 0.42
const BOAT_ANCHOR = {x: 0.5, y: 0.8}
const HULL = {rx: 62, ry: 26, dy: -8}
const CRATE = {a: 26, r: 19}
const BOUNDS = {minX: 70, maxX: 550, minY: 230, maxY: 462}
const RIPPLE = {w: 300, h: 190}
const UNLOCK_KEY = 'drydock-iso-nav-unlocked'
const PATTERN = {left: -531, top: -302, w: 1682, h: 989}

type Mode = 'rules' | 'playing' | 'wrecked' | 'won'
type Crate = {el: SVGSVGElement; x: number; y: number; v: number}

function crateSvg(token: string) {
    const a = CRATE.a, w = a * 1.732, h = a * 2
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h))
    svg.style.cssText = 'position:absolute;left:0;top:0;will-change:transform;filter:drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color))'
    const faces: [string, string][] = [
        [`${w / 2},0 ${w},${a / 2} ${w / 2},${a} 0,${a / 2}`, `var(--dd-${token})`],
        [`0,${a / 2} ${w / 2},${a} ${w / 2},${h} 0,${h - a / 2}`, `color-mix(in srgb, var(--dd-${token}) 72%, var(--dd-unchanging-black))`],
        [`${w / 2},${a} ${w},${a / 2} ${w},${h - a / 2} ${w / 2},${h}`, `color-mix(in srgb, var(--dd-${token}) 52%, var(--dd-unchanging-black))`],
    ]
    for (const [points, fill] of faces) { const p = document.createElementNS(ns, 'polygon'); p.setAttribute('points', points); p.setAttribute('fill', fill); svg.appendChild(p) }
    return svg
}

/** The DRYDOCK pattern, flipped onto the boat's heading, tiled 3 × 3 along and across the current (one stray opaque
 * piece at the composition's foot, out of frame in the still template, is hidden here). */
function Pattern() {
    return (
        <>
            {[0, 1, 2].flatMap(k => [-1, 0, 1].map(m => (
                <OffsetDrydock
                    key={`${k}-${m}`}
                    className="absolute opacity-50"
                    style={{left: PATTERN.left + k * PERIOD * FLOW.x + m * ACROSS * ACROSS_DIR.x, top: PATTERN.top + k * PERIOD * FLOW.y + m * ACROSS * ACROSS_DIR.y, width: PATTERN.w, height: PATTERN.h, transform: 'scaleX(-1)'}}
                />
            )))}
        </>
    )
}

export function NavigationHero({className}: {className?: string}) {
    const scene = useRef<HTMLDivElement>(null)
    const field = useRef<HTMLDivElement>(null)
    const boat = useRef<SVGSVGElement>(null)
    const water = useRef<HTMLDivElement>(null)
    const grain = useRef<HTMLDivElement>(null)
    const ripple = useRef<HTMLDivElement>(null)
    const rippleInner = useRef<HTMLDivElement>(null)
    const [mode, setMode] = useState<Mode>('rules')
    const [dodges, setDodges] = useState(0)
    const [stage, setStage] = useState(0)
    const [unlocked, setUnlocked] = useState(false)
    useEffect(() => { try { setUnlocked(localStorage.getItem(UNLOCK_KEY) === '1') } catch { /* private mode */ } }, [])
    const g = useRef({x: 310, y: 400, tx: 310, ty: 400, crates: [] as Crate[], dodges: 0, nextSpawn: 0, last: 0, raf: 0, running: false, flow: 0})

    const paint = useCallback(() => {
        const s = g.current
        const ax = (BOAT.bleedX + BOAT.bodyW * BOAT_ANCHOR.x) * BOAT_SCALE, ay = (BOAT.bleedY + BOAT.bodyH * BOAT_ANCHOR.y) * BOAT_SCALE
        if (boat.current) boat.current.style.transform = `translate(${(s.x - ax).toFixed(1)}px, ${(s.y - ay).toFixed(1)}px)`
        // the current: the pattern scrolls one period along the flow and wraps; the grain rides along
        const fx = s.flow * PERIOD * FLOW.x, fy = s.flow * PERIOD * FLOW.y
        if (water.current) water.current.style.transform = `translate(${(-PERIOD * FLOW.x + fx).toFixed(1)}px, ${(-PERIOD * FLOW.y + fy).toFixed(1)}px)`
        if (grain.current) grain.current.style.backgroundPosition = `${fx.toFixed(1)}px ${fy.toFixed(1)}px`
        // the ripple window follows the boat and shows the same water, displaced
        if (ripple.current && rippleInner.current) {
            const wx = s.x - RIPPLE.w / 2, wy = s.y + HULL.dy - RIPPLE.h / 2
            ripple.current.style.transform = `translate(${wx.toFixed(1)}px, ${wy.toFixed(1)}px)`
            rippleInner.current.style.transform = `translate(${(-wx - PERIOD * FLOW.x + fx).toFixed(1)}px, ${(-wy - PERIOD * FLOW.y + fy).toFixed(1)}px)`
        }
    }, [])
    const clearField = useCallback(() => { for (const c of g.current.crates) c.el.remove(); g.current.crates = [] }, [])

    // the water always moves, gently before the game and at the stage's pace during it
    useEffect(() => {
        const s = g.current
        let raf = 0, last = 0
        const tick = (now: number) => {
            const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
            last = now
            const speed = s.running ? STAGES[stageOf(s.dodges)].speed : 40
            s.flow = (s.flow + (speed * dt) / PERIOD) % 1
            if (!s.running) paint()
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [paint])

    const start = useCallback(() => {
        const s = g.current
        clearField()
        s.dodges = 0; s.x = s.tx = 310; s.y = s.ty = 400; s.nextSpawn = 0; s.last = 0; s.running = true
        setDodges(0); setStage(0); setMode('playing'); paint()
        const tick = (now: number) => {
            if (!s.running) return
            if (!s.last) { s.last = now; s.nextSpawn = now + 700 }
            const dt = Math.min(0.05, (now - s.last) / 1000); s.last = now
            const st = STAGES[stageOf(s.dodges)]
            s.x += (s.tx - s.x) * Math.min(1, dt * 12); s.y += (s.ty - s.y) * Math.min(1, dt * 12)
            paint()
            if (now >= s.nextSpawn && field.current) {
                // containers enter along the top and left edges and ride the current
                const el = crateSvg(`${st.palette}-action`)
                field.current.appendChild(el)
                const t = Math.random() * (CARD_W + CARD_H)
                const [x, y] = t < CARD_W ? [t - 80, -70] : [-80, t - CARD_W - 40]
                s.crates.push({el, x, y, v: st.speed * (0.95 + Math.random() * 0.2)})
                s.nextSpawn = now + st.spawnMs * (0.85 + Math.random() * 0.3)
            }
            const hx = s.x, hy = s.y + HULL.dy
            for (let i = s.crates.length - 1; i >= 0; i--) {
                const c = s.crates[i]!
                c.x += FLOW.x * c.v * dt; c.y += FLOW.y * c.v * dt
                c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
                const cx = c.x + CRATE.a * 0.866, cy = c.y + CRATE.a
                const dx = cx - hx, dy = cy - hy
                if ((dx * dx) / ((HULL.rx + CRATE.r) ** 2) + (dy * dy) / ((HULL.ry + CRATE.r) ** 2) < 1) { s.running = false; setMode('wrecked'); return }
                if (c.y > CARD_H + 20 || c.x > CARD_W + 30) {
                    c.el.remove(); s.crates.splice(i, 1)
                    s.dodges += 1; setDodges(s.dodges); setStage(stageOf(Math.min(s.dodges, GOAL - 1)))
                    if (s.dodges >= GOAL) {
                        s.running = false; setMode('won'); setUnlocked(true)
                        try { localStorage.setItem(UNLOCK_KEY, '1') } catch { /* private mode */ }
                        return
                    }
                }
            }
            s.raf = requestAnimationFrame(tick)
        }
        s.raf = requestAnimationFrame(tick)
    }, [clearField, paint])

    useEffect(() => { paint(); const s = g.current; return () => { s.running = false; cancelAnimationFrame(s.raf) } }, [paint])
    useEffect(() => { if (import.meta.env.DEV) (window as unknown as {__ddNavGame?: unknown}).__ddNavGame = {win: () => { g.current.dodges = GOAL - 1; for (const c of g.current.crates) c.y = CARD_H + 30 }, set: (n: number) => { g.current.dodges = n; setDodges(n); setStage(stageOf(Math.min(n, GOAL - 1))) }} }, [])

    const onPointer = (e: PointerEvent<HTMLDivElement>) => {
        const box = scene.current; if (!box || !g.current.running) return
        const r = box.getBoundingClientRect()
        g.current.tx = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, ((e.clientX - r.left) / r.width) * CARD_W))
        g.current.ty = Math.min(BOUNDS.maxY, Math.max(BOUNDS.minY, ((e.clientY - r.top) / r.height) * CARD_H))
    }
    const palette = STAGES[stage].palette
    const stageClass = STAGE_CLASSES[palette]
    const download = async () => { const {downloadIsoNavPackage} = await import('./isoNavPackage'); downloadIsoNavPackage() }
    const shadow = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'

    return (
        <ComponentsHero backdrop="none" decorative={false} className={cn('transition-colors duration-700', stageClass.bg, mode === 'playing' && 'cursor-none touch-none select-none', className)}>
            <div className="absolute inset-0" onPointerMove={onPointer} onPointerDown={onPointer} role="application" aria-label="Dodge the Shipping Containers — a mini-game">
                {/* the scene, in card units, cover-scaled */}
                <div ref={scene} aria-hidden className={cn('dd-ocean absolute left-1/2 top-1/2 origin-top-left transition-colors duration-700', stageClass.ink)} style={{width: CARD_W, height: CARD_H, transform: `translate(calc(${-CARD_W / 2}px * var(--bgn)), calc(${-CARD_H / 2}px * var(--bgn))) scale(var(--bgn))`}}>
                    <div ref={water} className="pointer-events-none absolute inset-0 will-change-transform"><Pattern /></div>
                    <div ref={grain} className="pointer-events-none absolute inset-[-40%] opacity-20 mix-blend-color-dodge" style={{backgroundImage: `url(${dust2})`, backgroundSize: '1400px 897px', backgroundRepeat: 'repeat'}} />
                    {/* the ripple: a window onto the same water through a turbulence, masked to a soft ellipse */}
                    <div ref={ripple} className="pointer-events-none absolute left-0 top-0 overflow-hidden will-change-transform" style={{width: RIPPLE.w, height: RIPPLE.h, maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)'}}>
                        <div ref={rippleInner} className="absolute left-0 top-0" style={{width: CARD_W, height: CARD_H, filter: 'url(#dd-ripple)'}}>
                            <div className="absolute inset-0"><Pattern /></div>
                        </div>
                    </div>
                    <svg width="0" height="0" className="absolute" aria-hidden>
                        <defs>
                            <filter id="dd-ripple" x="-10%" y="-10%" width="120%" height="120%">
                                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" result="noise">
                                    <animate attributeName="baseFrequency" dur="7s" values="0.012 0.02;0.016 0.026;0.012 0.02" repeatCount="indefinite" />
                                </feTurbulence>
                                <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
                            </filter>
                        </defs>
                    </svg>
                    <div ref={field} className="pointer-events-none absolute inset-0" />
                    <BoatLayer ref={boat} className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{width: BOAT.w * BOAT_SCALE, height: BOAT.h * BOAT_SCALE, filter: shadow}} />
                </div>
                <div className={cn('absolute right-md top-md header-2xl-bold tabular-nums transition-colors duration-700', stageClass.ink)} aria-hidden>{Math.min(dodges, GOAL)}/{GOAL}</div>
                <p className="sr-only" aria-live="polite" aria-atomic>{mode === 'playing' ? `${Math.min(dodges, GOAL)} of ${GOAL} dodged` : ''}</p>
                <style>{'.dd-ocean [data-stray] { display: none; }'}</style>

                {(mode === 'rules' || mode === 'wrecked') && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-scrim-medium p-md">
                        <ModalCard
                            width="narrow"
                            icon={CompassRoseIcon}
                            title={mode === 'wrecked' ? `Wrecked at ${dodges}/${GOAL}` : 'Dodge the Shipping Containers'}
                            description={mode === 'wrecked'
                                ? 'The current is unforgiving. Steer around the containers and clear twenty-five to unlock the isometric navigation.'
                                : 'Steer the boat with your mouse, or your thumb, and dodge twenty-five shipping containers riding the current. The water gets faster every stage. Clear them all and you unlock the isometric navigation.'}
                            confirm={unlocked ? undefined : {label: mode === 'wrecked' ? 'Try Again' : 'Play', onClick: start}}
                            footer={unlocked ? (
                                <>
                                    <Button hierarchy="tertiary" size="md" leadingIcon={DownloadSimpleIcon} onClick={download}>Download the Package</Button>
                                    <Button hierarchy="primary" size="md" onClick={start}>{mode === 'wrecked' ? 'Try Again' : 'Play Again'}</Button>
                                </>
                            ) : undefined}
                            className="max-w-full"
                        />
                    </div>
                )}
            </div>

            <Modal
                open={mode === 'won'}
                onOpenChange={open => { if (!open) setMode('rules') }}
                width="wide"
                icon={TrophyIcon}
                title="You Unlocked the Isometric Navigation"
                description="Twenty-five dodges, clean. This is Drydock's isometric navigation — the column on the left of this site — and it's yours to use in any Drydock project."
                cancel={{label: 'Close'}}
                confirm={{label: 'Download the Package', onClick: download}}
            >
                <div className="flex flex-col gap-md md:flex-row md:items-start">
                    <IsoNavigationSvg className="mx-auto block w-[168px] shrink-0" aria-hidden />
                    <div className="flex flex-col gap-density-sm body-xl text-text-secondary">
                        <p>The download is a zip with the column, the four items, their vector paths, the Drydock mark, a static version for previews, and a README with the install steps and how to add your own items.</p>
                        <p>It colors itself with Drydock tokens, so it follows whatever brand, theme and density your project is set to.</p>
                    </div>
                </div>
            </Modal>
        </ComponentsHero>
    )
}
