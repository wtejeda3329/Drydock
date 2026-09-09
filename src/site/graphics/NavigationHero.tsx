import {CompassRoseIcon, DownloadSimpleIcon, TrophyIcon} from '@phosphor-icons/react'
import {useCallback, useEffect, useRef, useState, type PointerEvent} from 'react'
import {IsoNavigationSvg} from '../../Components/DDWebsiteComponents/IsoNavigationSvg'
import {Button} from '../../Components/UI/Button/Button'
import {Modal, ModalCard} from '../../Components/UI/Modal/Modal'
import {cn} from '../../lib/cn'
import {BOAT, BoatLayer} from './BoatLayer'
import {CARD_H, CARD_W, ComponentsHero, cu} from './ComponentsHero'

/**
 * Navigation hero — Tej's mini-game (2026-09-09), on the Components template with the Figma boat (3356:4012):
 *
 *   rules    a card over the graphic explains the game; Play starts it
 *   playing  the pointer (mouse, or a thumb on mobile) steers the boat; isometric crates drift down the water and
 *            must be dodged; the counter reads x/10; every three dodges it gets harder and the crates change shade —
 *            secondary → primary → tertiary for the last four
 *   wrecked  a hit stops the game: "Wrecked at x/10", Try again
 *   won      ten dodges open a full-screen modal showing the isometric navigation, with the package download
 *            (see isoNavPackage.ts); the unlock is remembered, so the rules card offers the download afterwards
 *
 * The scene is laid out in the card's 620×500 units and scaled with the template's fit scale. The loop runs on
 * requestAnimationFrame and paints the boat and crates directly (no React renders per frame).
 */
const GOAL = 10
const PHASES = [
    {until: 3, token: 'secondary-action', speed: 150, spawnMs: 1150},
    {until: 6, token: 'primary-action', speed: 205, spawnMs: 900},
    {until: GOAL, token: 'tertiary-action', speed: 270, spawnMs: 680},
] as const
const phaseOf = (dodges: number) => (dodges < PHASES[0].until ? 0 : dodges < PHASES[1].until ? 1 : 2)
const BOAT_SCALE = 0.42
const BOAT_ANCHOR = {x: 0.5, y: 0.8} // where the hull sits inside the boat's body box
const HULL = {rx: 62, ry: 26, dy: -8} // the hull's footprint (an isometric ellipse) around the anchor
const CRATE = {a: 26, r: 19} // an isometric cube with edge a, and its hit radius
const BOUNDS = {minX: 70, maxX: 550, minY: 230, maxY: 462}
const DRIFT = {x: -0.33, y: 0.944} // crates drift down and a little left, like the current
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
    const root = useRef<HTMLDivElement>(null)
    const scene = useRef<HTMLDivElement>(null)
    const field = useRef<HTMLDivElement>(null)
    const boat = useRef<SVGSVGElement>(null)
    const [mode, setMode] = useState<Mode>('rules')
    const [dodges, setDodges] = useState(0)
    const [unlocked, setUnlocked] = useState(false)
    useEffect(() => { try { setUnlocked(localStorage.getItem(UNLOCK_KEY) === '1') } catch { /* private mode */ } }, [])
    // the live game, outside React
    const g = useRef({x: 310, y: 400, tx: 310, ty: 400, crates: [] as Crate[], dodges: 0, nextSpawn: 0, last: 0, raf: 0, running: false})

    const paintBoat = useCallback(() => {
        const b = boat.current; if (!b) return
        const w = BOAT.w * BOAT_SCALE
        const ax = (BOAT.bleedX + BOAT.bodyW * BOAT_ANCHOR.x) * BOAT_SCALE, ay = (BOAT.bleedY + BOAT.bodyH * BOAT_ANCHOR.y) * BOAT_SCALE
        void w
        b.style.transform = `translate(${(g.current.x - ax).toFixed(1)}px, ${(g.current.y - ay).toFixed(1)}px)`
    }, [])

    const stop = useCallback(() => { g.current.running = false; cancelAnimationFrame(g.current.raf) }, [])
    const clearField = useCallback(() => { for (const c of g.current.crates) c.el.remove(); g.current.crates = [] }, [])

    const start = useCallback(() => {
        const s = g.current
        clearField()
        s.dodges = 0; s.x = s.tx = 310; s.y = s.ty = 400; s.nextSpawn = 0; s.last = 0; s.running = true
        setDodges(0); setMode('playing'); paintBoat()
        const tick = (now: number) => {
            if (!s.running) return
            if (!s.last) { s.last = now; s.nextSpawn = now + 600 }
            const dt = Math.min(0.05, (now - s.last) / 1000); s.last = now
            const phase = PHASES[phaseOf(s.dodges)]
            // the boat eases toward the pointer
            s.x += (s.tx - s.x) * Math.min(1, dt * 12); s.y += (s.ty - s.y) * Math.min(1, dt * 12)
            paintBoat()
            // spawn
            if (now >= s.nextSpawn && field.current) {
                const el = crateSvg(phase.token)
                field.current.appendChild(el)
                s.crates.push({el, x: 60 + Math.random() * 520, y: -70, v: phase.speed * (0.9 + Math.random() * 0.25)})
                s.nextSpawn = now + phase.spawnMs * (0.85 + Math.random() * 0.3)
            }
            // move, collide, count
            const hx = s.x, hy = s.y + HULL.dy
            for (let i = s.crates.length - 1; i >= 0; i--) {
                const c = s.crates[i]!
                c.x += DRIFT.x * c.v * dt; c.y += DRIFT.y * c.v * dt
                c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
                const cx = c.x + CRATE.a * 0.866, cy = c.y + CRATE.a // the cube's centre
                const dx = cx - hx, dy = cy - hy
                if ((dx * dx) / ((HULL.rx + CRATE.r) ** 2) + (dy * dy) / ((HULL.ry + CRATE.r) ** 2) < 1) { s.running = false; setMode('wrecked'); return }
                if (c.y > CARD_H + 20 || c.x < -80) {
                    c.el.remove(); s.crates.splice(i, 1)
                    s.dodges += 1; setDodges(s.dodges)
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
    }, [clearField, paintBoat])

    useEffect(() => { paintBoat(); return stop }, [paintBoat, stop])
    // dev hook for the playtest
    useEffect(() => { if (import.meta.env.DEV) (window as unknown as {__ddNavGame?: unknown}).__ddNavGame = {win: () => { g.current.dodges = GOAL - 1; for (const c of g.current.crates) c.y = CARD_H + 30 }} }, [])

    const onPointer = (e: PointerEvent<HTMLDivElement>) => {
        const box = scene.current; if (!box || !g.current.running) return
        const r = box.getBoundingClientRect()
        g.current.tx = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, ((e.clientX - r.left) / r.width) * CARD_W))
        g.current.ty = Math.min(BOUNDS.maxY, Math.max(BOUNDS.minY, ((e.clientY - r.top) / r.height) * CARD_H))
    }
    const phase = phaseOf(Math.min(dodges, GOAL - 1))
    const counterColor = ['text-secondary-action', 'text-primary-action', 'text-tertiary-action'][phase]
    const download = async () => { const {downloadIsoNavPackage} = await import('./isoNavPackage'); downloadIsoNavPackage() }

    return (
        <ComponentsHero decorative={false} className={cn(mode === 'playing' && 'cursor-none touch-none select-none', className)}>
            <div ref={root} className="absolute inset-0" onPointerMove={onPointer} onPointerDown={onPointer} role="application" aria-label="Dodge the cargo — a mini-game">
                {/* the scene, in card units */}
                <div ref={scene} aria-hidden className="absolute left-1/2 top-1/2 origin-top-left" style={{width: CARD_W, height: CARD_H, transform: `translate(calc(${cu(-CARD_W / 2)}), calc(${cu(-CARD_H / 2)})) scale(var(--sn))`}}>
                    <div ref={field} className="pointer-events-none absolute inset-0" aria-hidden />
                    <BoatLayer ref={boat} className="pointer-events-none absolute left-0 top-0 overflow-visible" style={{width: BOAT.w * BOAT_SCALE, height: BOAT.h * BOAT_SCALE, filter: 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'}} />
                    <div className={cn('absolute right-[24px] top-[20px] header-2xl-bold tabular-nums transition-colors duration-300', counterColor)}>{Math.min(dodges, GOAL)}/{GOAL}</div>
                </div>

                <p className="sr-only" aria-live="polite" aria-atomic>{mode === 'playing' ? `${Math.min(dodges, GOAL)} of ${GOAL} dodged` : ''}</p>
                {(mode === 'rules' || mode === 'wrecked') && (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface-scrim-medium p-md">
                        <ModalCard
                            width="narrow"
                            icon={CompassRoseIcon}
                            title={mode === 'wrecked' ? `Wrecked at ${dodges}/${GOAL}` : 'Dodge the cargo'}
                            description={mode === 'wrecked'
                                ? 'The current is unforgiving. Steer around the crates and clear ten to unlock the isometric navigation.'
                                : 'Steer the boat with your mouse, or your thumb, and dodge ten crates drifting down the water. It gets harder every three. Clear all ten and you unlock the isometric navigation.'}
                            confirm={unlocked ? undefined : {label: mode === 'wrecked' ? 'Try again' : 'Play', onClick: start}}
                            footer={unlocked ? (
                                <>
                                    <Button hierarchy="tertiary" size="md" leadingIcon={DownloadSimpleIcon} onClick={download}>Download the package</Button>
                                    <Button hierarchy="primary" size="md" onClick={start}>{mode === 'wrecked' ? 'Try again' : 'Play again'}</Button>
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
                title="You unlocked the isometric navigation"
                description="Ten dodges, clean. This is Drydock's isometric navigation — the column on the left of this site — and it's yours to use in any Drydock project."
                cancel={{label: 'Close'}}
                confirm={{label: 'Download the package', onClick: download}}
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
