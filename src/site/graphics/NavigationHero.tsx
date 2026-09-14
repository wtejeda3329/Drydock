import {CompassRoseIcon, DownloadSimpleIcon, TrophyIcon} from '@phosphor-icons/react'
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
 *            the top left to the bottom right and must be dodged; the counter reads x/50; every stage (three of
 *            them) the current runs faster and the containers, the DRYDOCK pattern and the water change palette —
 *            secondary → primary → tertiary; the boat and the grain keep their own colors
 *   wrecked  a hit stops the game: the error Alert Dialogue with Tej's Neptune-with-X-eyes icon, "Wrecked at x/50", Try Again
 *   won      50 dodges open a full-screen modal showing the isometric navigation, with the package download (see
 *            isoNavPackage.ts); the unlock is remembered, so the rules card offers the download afterwards
 *
 * The ocean: a seamless DRYDOCK field built from the template illustration's letters (OceanField — one row per
 * letter, touching, all wrapping on one period), flipped so the letters run with the boat's heading and scrolled with
 * the grain to read as the current; under the boat a small window shows the same water through an animated
 * turbulence, a subtle ripple. The scene is laid out in the card's 620×500 units and cover-scaled to the card. The loop runs on
 * requestAnimationFrame and paints the boat, containers, water and ripple directly (no React renders per frame).
 */
const GOAL = 50
const STAGES = [
    {until: 17, palette: 'secondary', speed: 190, spawnMs: 560},
    {until: 34, palette: 'primary', speed: 250, spawnMs: 420},
    {until: GOAL, palette: 'tertiary', speed: 320, spawnMs: 320},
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
/** The boat body's reach from its anchor, in card units (the export's shadow bleed excluded). */
const BOAT_REACH = {left: BOAT.bodyW * BOAT_ANCHOR.x * BOAT_SCALE, right: BOAT.bodyW * (1 - BOAT_ANCHOR.x) * BOAT_SCALE, top: BOAT.bodyH * BOAT_ANCHOR.y * BOAT_SCALE, bottom: BOAT.bodyH * (1 - BOAT_ANCHOR.y) * BOAT_SCALE}
/** The boat sails to within this many screen pixels of the card's edges (Tej 2026-09-09). */
const EDGE_PX = 12
const RIPPLE = {w: 340, h: 220}
const UNLOCK_KEY = 'drydock-iso-nav-unlocked'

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

    const start = useCallback(() => {
        const s = g.current
        clearField()
        s.dodges = 0; s.x = s.tx = 310; s.y = s.ty = 400; s.nextSpawn = 0; s.last = 0; s.running = true
        setDodges(0); setStage(0); setMode('playing'); paint()
        attempt.current += 1; startedAt.current = performance.now()
        track('game_started', {attempt: attempt.current, input: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse'})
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
    }, [clearField, paint])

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
        <ComponentsHero backdrop="none" decorative={false} layer="cover" className={cn('transition-colors duration-700', stageClass.bg, mode === 'playing' && 'cursor-none touch-none select-none',
                // The game is played in this card, so it stands taller than the other heroes' 420 (Tej 2026-09-14).
                'min-h-[560px] lg:min-h-[640px]', className)}>
            <div className="absolute inset-0" onPointerMove={onPointer} onPointerDown={onPointer} role="application" aria-label="Dodge the Shipping Containers — a mini-game">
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
                <div className={cn('absolute right-md top-md z-10 header-2xl-bold tabular-nums transition-colors duration-700', stageClass.ink)} aria-hidden>{Math.min(dodges, GOAL)}/{GOAL}</div>
                <p className="sr-only" aria-live="polite" aria-atomic>{mode === 'playing' ? `${Math.min(dodges, GOAL)} of ${GOAL} dodged` : ''}</p>

                {(mode === 'rules' || mode === 'wrecked') && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-scrim-medium p-md">
                        {mode === 'wrecked' ? (
                            <AlertDialogueCard
                                reason="error"
                                icon={NeptuneXEyesIcon}
                                title={`Wrecked at ${dodges}/${GOAL}`}
                                description="The current is unforgiving. Steer around the containers and clear fifty to unlock the isometric navigation."
                                cancel={unlocked ? {label: 'Download the Package', onClick: download} : undefined}
                                confirm={{label: 'Try Again', onClick: start}}
                                className="max-w-[598px]"
                            />
                        ) : (
                            <ModalCard
                                width="narrow"
                                icon={CompassRoseIcon}
                                title="Dodge the Shipping Containers"
                                description="Steer the boat with your mouse, or your thumb, and dodge fifty shipping containers riding the current. The water gets faster every stage. Clear them all and you unlock the isometric navigation."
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
                description="Fifty dodges, clean. This is Drydock's isometric navigation — the column on the left of this site — and it's yours to use in any Drydock project."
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
