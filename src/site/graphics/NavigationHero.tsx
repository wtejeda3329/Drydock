import {CompassRoseIcon, DownloadSimpleIcon, PauseIcon, TrophyIcon} from '@phosphor-icons/react'
import {useCallback, useEffect, useRef, useState, type PointerEvent} from 'react'
import {IsoNavigationSvg} from '../../Components/DDWebsiteComponents/IsoNavigationSvg'
import {Button} from '../../Components/UI/Button/Button'
import {Modal, ModalCard} from '../../Components/UI/Modal/Modal'
import {AlertDialogueCard} from '../../Components/UI/Notifications/AlertDialogue'
import {cn} from '../../lib/cn'
import {track} from '../analytics'
import {BOAT, BoatLayer} from './BoatLayer'
import {NeptuneXEyesIcon} from './NeptuneXEyesIcon'
import {CARD_H, CARD_W, ComponentsHero} from './ComponentsHero'
import {OCEAN, OceanField} from './OceanField'
import dust2 from './textures/dust-scratches-2.jpg'

/**
 * Navigation hero — Tej's mini-game "Dodge the Shipping Containers" (2026-09-09), on the Components template with
 * the Figma boat (3356:4012):
 *
 *   rules    a card over the graphic explains the game; Play starts it
 *   playing  the pointer (mouse, or a thumb on mobile) steers the boat; shipping containers ride the current from
 *            the top left to the bottom right and must be dodged; the counter reads x/100; every stage (three of
 *            them) the current runs faster and the containers, the DRYDOCK pattern and the water change palette —
 *            secondary → primary → tertiary; the boat and the grain keep their own colors
 *   paused   a click inside the card stops the run where it stands; a second click picks it back up
 *   wrecked  a hit stops the game: the error Alert Dialogue with Tej's Neptune-with-X-eyes icon, "Wrecked at x/100", Try Again
 *   won      100 dodges open a full-screen modal showing the isometric navigation, with the package download (see
 *            isoNavPackage.ts); the unlock is remembered, so the rules card offers the download afterwards
 *
 * The ocean: a seamless DRYDOCK field built from the template illustration's letters (OceanField — one row per
 * letter, touching, all wrapping on one period), flipped so the letters run with the boat's heading and scrolled with
 * the grain to read as the current; under the boat a small window shows the same water through an animated
 * turbulence, a subtle ripple. The scene is laid out in the card's 620×500 units and cover-scaled to the card. The loop runs on
 * requestAnimationFrame and paints the boat, containers, water and ripple directly (no React renders per frame).
 */
const GOAL = 100
const STAGES = [
    {until: 34, palette: 'secondary', speed: 190, spawnMs: 280},
    {until: 67, palette: 'primary', speed: 250, spawnMs: 210},
    {until: GOAL, palette: 'tertiary', speed: 320, spawnMs: 160},
] as const
const stageOf = (dodges: number) => (dodges < STAGES[0].until ? 0 : dodges < STAGES[1].until ? 1 : 2)
/** Literal class names per stage — Tailwind only generates what it can read. */
const STAGE_CLASSES = {
    secondary: {bg: 'bg-surface-secondary-elevation-2', ink: 'text-secondary-action'},
    primary: {bg: 'bg-surface-primary-elevation-2', ink: 'text-primary-action'},
    tertiary: {bg: 'bg-surface-tertiary-elevation-2', ink: 'text-tertiary-action'},
} as const
/** The current: the flipped field's letter axis, top left → bottom right. */
const FLOW = {x: 0.866, y: 0.5}
/** The distance the current travels before the flow counter wraps (each row wraps on its own multiple of its letter pitch). */
const PERIOD = 1440
const BOAT_SCALE = 0.42
const BOAT_ANCHOR = {x: 0.5, y: 0.8}
const HULL = {rx: 72, ry: 31, dy: -8} // the hull footprint: an isometric ellipse; a container touching the bow or stern counts
const CRATE = {a: 26, r: 19}

/**
 * A container never spawns where it would seal the last way through. Every container rides exactly along the current,
 * so its position ACROSS the current (its lane) never changes once it enters — only its distance along the current
 * does, at its own speed. So a wave of containers that arrives together can be read as a set of fixed lanes, and a
 * spawn is only allowed while that set still leaves a gap the boat fits through, at the edge of the water or between
 * two containers. When no entry point qualifies the spawn is skipped and tried again a moment later, which thins the
 * traffic exactly when it is thickest (Tej 2026-09-14: "make sure the game is never unwinnable").
 */
const lengthAt = (rx: number, ry: number, ux: number, uy: number) => Math.hypot(rx * ux, ry * uy)
/** The hull's half-width across the current, and its half-length along it. */
const BOAT_ACROSS = lengthAt(HULL.rx, HULL.ry, FLOW.y, FLOW.x)
const BOAT_ALONG = lengthAt(HULL.rx, HULL.ry, FLOW.x, FLOW.y)
/** Clearance the boat needs between two container centers, and between one container and the edge of the water. */
const CORRIDOR = 2 * (CRATE.r + BOAT_ACROSS) + 16
const EDGE_CORRIDOR = CRATE.r + BOAT_ACROSS + 8
/** Containers this close along the current arrive together, so they are one wave. */
const WAVE = 2 * BOAT_ALONG + 2 * CRATE.r
const centerOf = (x: number, y: number) => [x + CRATE.a * 0.866, y + CRATE.a] as const
/** Across the current (the lane) and along it (how soon it arrives). */
const laneOf = (x: number, y: number) => -FLOW.y * x + FLOW.x * y
const rankOf = (x: number, y: number) => FLOW.x * x + FLOW.y * y
const CARD_LANES = [laneOf(0, 0), laneOf(CARD_W, 0), laneOf(0, CARD_H), laneOf(CARD_W, CARD_H)]
const LANE_MIN = Math.min(...CARD_LANES), LANE_MAX = Math.max(...CARD_LANES)
/** The boat body's reach from its anchor, in card units (the export's shadow bleed excluded). */
const BOAT_REACH = {left: BOAT.bodyW * BOAT_ANCHOR.x * BOAT_SCALE, right: BOAT.bodyW * (1 - BOAT_ANCHOR.x) * BOAT_SCALE, top: BOAT.bodyH * BOAT_ANCHOR.y * BOAT_SCALE, bottom: BOAT.bodyH * (1 - BOAT_ANCHOR.y) * BOAT_SCALE}
/** The boat sails to within this many screen pixels of the card's edges (Tej 2026-09-09). */
const EDGE_PX = 12
const RIPPLE = {w: 340, h: 220}
/** Does a container entering here still leave the boat a way through its wave? */
function leavesAWayThrough(x: number, y: number, crates: Crate[]) {
    const [cx, cy] = centerOf(x, y)
    const rank = rankOf(cx, cy)
    const lanes = crates
        .map((c) => centerOf(c.x, c.y))
        .filter(([ox, oy]) => Math.abs(rankOf(ox, oy) - rank) < WAVE)
        .map(([ox, oy]) => laneOf(ox, oy))
    lanes.push(laneOf(cx, cy))
    lanes.sort((a, b) => a - b)
    if (lanes[0]! - LANE_MIN >= EDGE_CORRIDOR) return true
    if (LANE_MAX - lanes[lanes.length - 1]! >= EDGE_CORRIDOR) return true
    for (let i = 1; i < lanes.length; i++) if (lanes[i]! - lanes[i - 1]! >= CORRIDOR) return true
    return false
}

/** An entry point along the top and left edges that keeps the wave passable, or null to skip this spawn. */
function spawnPoint(crates: Crate[]) {
    for (let tries = 0; tries < 12; tries++) {
        const t = Math.random() * (CARD_W + CARD_H)
        const [x, y] = t < CARD_W ? [t - 80, -70] : [-80, t - CARD_W - 40]
        if (leavesAWayThrough(x, y, crates)) return [x, y] as const
    }
    return null
}

const UNLOCK_KEY = 'drydock-iso-nav-unlocked'

type Mode = 'rules' | 'playing' | 'paused' | 'wrecked' | 'won'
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

export function NavigationHero({className}: {className?: string}) {
    const scene = useRef<HTMLDivElement>(null)
    const field = useRef<HTMLDivElement>(null)
    const boat = useRef<SVGSVGElement>(null)
    const water = useRef<SVGGElement>(null)
    const rippleWater = useRef<SVGGElement>(null)
    const rowEls = useRef<SVGGElement[]>([])
    const grain = useRef<HTMLDivElement>(null)
    const ripple = useRef<HTMLDivElement>(null)
    const rippleInner = useRef<HTMLDivElement>(null)
    const [mode, setMode] = useState<Mode>('rules')
    const [dodges, setDodges] = useState(0)
    const [stage, setStage] = useState(0)
    const [unlocked, setUnlocked] = useState(false)
    useEffect(() => { try { setUnlocked(localStorage.getItem(UNLOCK_KEY) === '1') } catch { /* private mode */ } }, [])
    // Analytics: the rules card, each attempt, wrecks by stage, wins, and leaving mid-run.
    const attempt = useRef(0)
    const startedAt = useRef(0)
    useEffect(() => { let before = false; try { before = localStorage.getItem(UNLOCK_KEY) === '1' } catch { /* private mode */ } track('game_rules_viewed', {unlocked_before: before}) }, [])
    useEffect(() => () => { const s = g.current; if (s.running) track('game_abandoned', {dodges: s.dodges, stage: (stageOf(s.dodges) + 1) as 1 | 2 | 3}) }, [])
    const g = useRef({x: 310, y: 400, tx: 310, ty: 400, crates: [] as Crate[], dodges: 0, nextSpawn: 0, last: 0, raf: 0, running: false, flow: 0})

    const paint = useCallback(() => {
        const s = g.current
        const ax = (BOAT.bleedX + BOAT.bodyW * BOAT_ANCHOR.x) * BOAT_SCALE, ay = (BOAT.bleedY + BOAT.bodyH * BOAT_ANCHOR.y) * BOAT_SCALE
        if (boat.current) boat.current.style.transform = `translate(${(s.x - ax).toFixed(1)}px, ${(s.y - ay).toFixed(1)}px)`
        // the current: every row of the field scrolls along its (unflipped) axis and wraps on its own pitch — flipped,
        // that reads as top left → bottom right; the grain rides along in screen space
        const d = s.flow * PERIOD
        if (!rowEls.current.length) rowEls.current = [...(water.current?.querySelectorAll<SVGGElement>('[data-ocean-row]') ?? []), ...(rippleWater.current?.querySelectorAll<SVGGElement>('[data-ocean-row]') ?? [])]
        for (const row of rowEls.current) {
            const off = d % OCEAN.rowWrap[Number(row.dataset.oceanRow)]!
            row.setAttribute('transform', `translate(${(-off * OCEAN.u[0]).toFixed(1)} ${(-off * OCEAN.u[1]).toFixed(1)})`)
        }
        if (grain.current) grain.current.style.backgroundPosition = `${(d * FLOW.x).toFixed(1)}px ${(d * FLOW.y).toFixed(1)}px`
        // the ripple window follows the boat and shows the same water, displaced
        if (ripple.current && rippleInner.current) {
            const wx = s.x - RIPPLE.w / 2, wy = s.y + HULL.dy - RIPPLE.h / 2
            ripple.current.style.transform = `translate(${wx.toFixed(1)}px, ${wy.toFixed(1)}px)`
            rippleInner.current.style.transform = `translate(${(-wx).toFixed(1)}px, ${(-wy).toFixed(1)}px)`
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
            s.flow = (s.flow + (speed * dt) / PERIOD) % 1000
            if (!s.running) paint()
            raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [paint])

    /** Runs the loop from wherever the game currently stands — a fresh start and a resume both use it. */
    const run = useCallback(() => {
        const s = g.current
        s.last = 0; s.running = true
        const tick = (now: number) => {
            if (!s.running) return
            if (!s.last) { s.last = now; s.nextSpawn = now + 700 }
            const dt = Math.min(0.05, (now - s.last) / 1000); s.last = now
            const st = STAGES[stageOf(s.dodges)]
            s.x += (s.tx - s.x) * Math.min(1, dt * 12); s.y += (s.ty - s.y) * Math.min(1, dt * 12)
            paint()
            if (now >= s.nextSpawn && field.current) {
                // containers enter along the top and left edges and ride the current, but never where they would
                // seal the last way through (spawnPoint): a blocked cycle is skipped and tried again shortly.
                const at = spawnPoint(s.crates)
                if (at) {
                    const el = crateSvg(`${st.palette}-action`)
                    field.current.appendChild(el)
                    s.crates.push({el, x: at[0], y: at[1], v: st.speed * (0.95 + Math.random() * 0.2)})
                    s.nextSpawn = now + st.spawnMs * (0.85 + Math.random() * 0.3)
                } else {
                    s.nextSpawn = now + st.spawnMs * 0.5
                }
            }
            const hx = s.x, hy = s.y + HULL.dy
            for (let i = s.crates.length - 1; i >= 0; i--) {
                const c = s.crates[i]!
                c.x += FLOW.x * c.v * dt; c.y += FLOW.y * c.v * dt
                c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
                const cx = c.x + CRATE.a * 0.866, cy = c.y + CRATE.a
                const dx = cx - hx, dy = cy - hy
                if ((dx * dx) / ((HULL.rx + CRATE.r) ** 2) + (dy * dy) / ((HULL.ry + CRATE.r) ** 2) < 1) { s.running = false; setMode('wrecked'); track('game_wrecked', {dodges: s.dodges, stage: (stageOf(s.dodges) + 1) as 1 | 2 | 3, duration_s: Math.round((performance.now() - startedAt.current) / 100) / 10}); return }
                if (c.y > CARD_H + 20 || c.x > CARD_W + 30) {
                    c.el.remove(); s.crates.splice(i, 1)
                    s.dodges += 1; setDodges(s.dodges); setStage(stageOf(Math.min(s.dodges, GOAL - 1)))
                    if (s.dodges >= GOAL) {
                        s.running = false; setMode('won'); setUnlocked(true)
                        track('game_won', {duration_s: Math.round((performance.now() - startedAt.current) / 100) / 10, attempt: attempt.current})
                        try { localStorage.setItem(UNLOCK_KEY, '1') } catch { /* private mode */ }
                        return
                    }
                }
            }
            s.raf = requestAnimationFrame(tick)
        }
        s.raf = requestAnimationFrame(tick)
    }, [paint])

    const start = useCallback(() => {
        const s = g.current
        clearField()
        s.dodges = 0; s.x = s.tx = 310; s.y = s.ty = 400; s.nextSpawn = 0
        setDodges(0); setStage(0); setMode('playing'); paint()
        attempt.current += 1; startedAt.current = performance.now()
        track('game_started', {attempt: attempt.current, input: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'})
        run()
    }, [clearField, paint, run])

    /** A click inside the card pauses the run; a click anywhere on the paused card picks it back up (Tej 2026-09-14). */
    const pause = useCallback(() => {
        const s = g.current
        if (!s.running) return
        s.running = false
        cancelAnimationFrame(s.raf)
        setMode('paused')
    }, [])
    const resume = useCallback(() => {
        const s = g.current
        if (s.running) return
        // nextSpawn is a timestamp from before the pause, so the loop re-arms it on its first frame
        s.nextSpawn = 0
        setMode('playing')
        run()
    }, [run])

    useEffect(() => { paint(); const s = g.current; return () => { s.running = false; cancelAnimationFrame(s.raf) } }, [paint])
    useEffect(() => { if (import.meta.env.DEV) (window as unknown as {__ddNavGame?: unknown}).__ddNavGame = {win: () => { g.current.dodges = GOAL - 1; for (const c of g.current.crates) c.y = CARD_H + 30 }, set: (n: number) => { g.current.dodges = n; setDodges(n); setStage(stageOf(Math.min(n, GOAL - 1))) }} }, [])

    const onPointer = (e: PointerEvent<HTMLDivElement>) => {
        const box = scene.current; if (!box || !g.current.running) return
        // the scene is cover-scaled, so it can overflow the visible card; clamp the boat to the card (the game layer's box)
        const r = box.getBoundingClientRect(), v = e.currentTarget.getBoundingClientRect(), k = r.width / CARD_W, edge = EDGE_PX / k
        const left = (v.left - r.left) / k, right = (v.right - r.left) / k, top = (v.top - r.top) / k, bottom = (v.bottom - r.top) / k
        g.current.tx = Math.min(right - edge - BOAT_REACH.right, Math.max(left + edge + BOAT_REACH.left, (e.clientX - r.left) / k))
        g.current.ty = Math.min(bottom - edge - BOAT_REACH.bottom, Math.max(top + edge + BOAT_REACH.top, (e.clientY - r.top) / k))
    }
    const palette = STAGES[stage].palette
    const stageClass = STAGE_CLASSES[palette]
    const download = async () => { track('iso_nav_downloaded', {from: mode === 'won' ? 'win_modal' : mode === 'wrecked' ? 'wrecked_card' : 'rules_card'}); const {downloadIsoNavPackage} = await import('./isoNavPackage'); downloadIsoNavPackage() }
    const shadow = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'

    return (
        <ComponentsHero backdrop="none" decorative={false} layer="cover" className={cn('transition-colors duration-700', stageClass.bg, mode === 'playing' && 'cursor-none touch-none select-none', className)}>
            <div
                className="absolute inset-0"
                onPointerMove={onPointer}
                onPointerDown={onPointer}
                onClick={() => { if (mode === 'playing') pause() }}
                role="application"
                aria-label="Dodge the Shipping Containers — a mini-game"
            >
                {/* the scene, in card units, cover-scaled */}
                <div ref={scene} aria-hidden className={cn('dd-ocean absolute left-1/2 top-1/2 origin-top-left transition-colors duration-700', stageClass.ink)} style={{width: CARD_W, height: CARD_H, transform: `translate(calc(${-CARD_W / 2}px * var(--bgn)), calc(${-CARD_H / 2}px * var(--bgn))) scale(var(--bgn))`}}>
                    {/* the water: the field's origin at the card's centre, flipped onto the boat's heading */}
                    <svg className="pointer-events-none absolute inset-0 overflow-visible" viewBox={`${-CARD_W / 2} ${-CARD_H / 2} ${CARD_W} ${CARD_H}`} style={{transform: 'scaleX(-1)'}} aria-hidden>
                        <g ref={water}><OceanField /></g>
                    </svg>
                    <div ref={grain} className="pointer-events-none absolute inset-[-40%] opacity-20 mix-blend-color-dodge" style={{backgroundImage: `url(${dust2})`, backgroundSize: '1400px 897px', backgroundRepeat: 'repeat'}} />
                    {/* the ripple: a window onto the same water through a turbulence, masked to a soft ellipse */}
                    <div ref={ripple} className="pointer-events-none absolute left-0 top-0 overflow-hidden will-change-transform" style={{width: RIPPLE.w, height: RIPPLE.h, maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)'}}>
                        <div ref={rippleInner} className="absolute left-0 top-0" style={{width: CARD_W, height: CARD_H, filter: 'url(#dd-ripple)'}}>
                            <svg className="absolute inset-0 overflow-visible" viewBox={`${-CARD_W / 2} ${-CARD_H / 2} ${CARD_W} ${CARD_H}`} style={{transform: 'scaleX(-1)'}} aria-hidden>
                                <g ref={rippleWater}><OceanField /></g>
                            </svg>
                        </div>
                    </div>
                    <svg width="0" height="0" className="absolute" aria-hidden>
                        <defs>
                            <filter id="dd-ripple" x="-10%" y="-10%" width="120%" height="120%">
                                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" result="noise">
                                    <animate attributeName="baseFrequency" dur="7s" values="0.012 0.02;0.016 0.026;0.012 0.02" repeatCount="indefinite" />
                                </feTurbulence>
                                <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
                            </filter>
                        </defs>
                    </svg>
                    <div ref={field} className="pointer-events-none absolute inset-0" />
                    <BoatLayer ref={boat} data-boat className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{width: BOAT.w * BOAT_SCALE, height: BOAT.h * BOAT_SCALE, filter: shadow}} />
                </div>
                <div className={cn('absolute right-md top-md z-10 header-4xl-bold tabular-nums transition-colors duration-700', stageClass.ink)} aria-hidden>{Math.min(dodges, GOAL)}/{GOAL}</div>
                <p className="sr-only" aria-live="polite" aria-atomic>{mode === 'playing' ? `${Math.min(dodges, GOAL)} of ${GOAL} dodged` : mode === 'paused' ? 'Paused' : ''}</p>

                {mode === 'paused' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-scrim-medium p-md" onClick={resume}>
                        <ModalCard
                            width="narrow"
                            overlay
                            icon={PauseIcon}
                            title="Paused"
                            description="The water keeps moving. Pick it back up whenever you are ready."
                            confirm={{label: 'Resume', onClick: resume}}
                            className="max-w-full"
                        />
                    </div>
                )}

                {(mode === 'rules' || mode === 'wrecked') && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-scrim-medium p-md">
                        {mode === 'wrecked' ? (
                            <AlertDialogueCard
                                reason="error"
                                icon={NeptuneXEyesIcon}
                                title={`Wrecked at ${dodges}/${GOAL}`}
                                description="The current is unforgiving. Steer around the containers and clear one hundred to unlock the isometric navigation."
                                cancel={unlocked ? {label: 'Download the Package', onClick: download} : undefined}
                                confirm={{label: 'Try Again', onClick: start}}
                                className="max-w-[598px]"
                            />
                        ) : (
                            <ModalCard
                                width="narrow"
                                // Over the water — light theme especially — the bare glass leaves the copy under
                                // contrast; the same opaque base the Modal floats on fixes it (Tej 2026-09-14).
                                overlay
                                icon={CompassRoseIcon}
                                title="Dodge the Shipping Containers"
                                description="Steer the boat with your mouse, or your thumb, and dodge one hundred shipping containers riding the current. The water gets faster every stage. Clear them all and you unlock the isometric navigation."
                                confirm={unlocked ? undefined : {label: 'Play', onClick: start}}
                                footer={unlocked ? (
                                    <>
                                        <Button hierarchy="tertiary" size="md" leadingIcon={DownloadSimpleIcon} onClick={download}>Download the Package</Button>
                                        <Button hierarchy="primary" size="md" onClick={start}>Play Again</Button>
                                    </>
                                ) : undefined}
                                className="max-w-full"
                            />
                        )}
                    </div>
                )}
            </div>

            <Modal
                open={mode === 'won'}
                onOpenChange={open => { if (!open) setMode('rules') }}
                width="wide"
                icon={TrophyIcon}
                title="You Unlocked the Isometric Navigation"
                description="One hundred dodges, clean. This is Drydock's isometric navigation — the column on the left of this site — and it's yours to use in any Drydock project."
                cancel={{label: 'Close'}}
                confirm={{label: 'Download the Package', onClick: download}}
            >
                <div className="flex flex-col gap-md md:flex-row md:items-start">
                    <IsoNavigationSvg className="mx-auto block w-[168px] shrink-0" aria-hidden />
                    <div className="flex flex-col gap-density-sm body-md text-text-secondary">
                        <p>The download is a zip with the column, the four items, their vector paths, the Drydock mark, a static version for previews, and a README with the install steps and how to add your own items.</p>
                        <p>It colors itself with Drydock tokens, so it follows whatever brand, theme and density your project is set to.</p>
                    </div>
                </div>
            </Modal>
        </ComponentsHero>
    )
}
