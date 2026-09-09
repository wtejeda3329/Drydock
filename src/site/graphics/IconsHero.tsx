import * as Phosphor from '@phosphor-icons/react'
import {useEffect, useRef, type ComponentType, type CSSProperties} from 'react'
import {cn} from '../../lib/cn'
import {useReducedMotion} from './useReducedMotion'
import {Texture} from './Texture'

/**
 * Icons hero — Figma "Icons - Animation" (3275:2121): nine columns of ten Phosphor icons (46px, light weight) in
 * `surface-secondary-elevation-5` on a `surface-secondary-elevation-2` card, columns 67px apart with alternating
 * heights. Every icon sits at its own opacity (Figma: some bright, some barely there — seeded, so stable) and the card
 * carries Figma's dust-and-scratches texture (color-dodge; see Texture for the per-page crop). Tej: "simple up down tickers" — every column ticks
 * vertically, alternating direction, on its own slow loop, and the column under the pointer speeds up (Tej,
 * 2026-09-09), easing back when it leaves. Driven by one requestAnimationFrame so speed changes never jump; reduced
 * motion shows the resting grid.
 */
const COLUMNS: string[][] = [
    ['Bomb', 'Sailboat', 'ScanSmiley', 'Scales', 'Scribble', 'RocketLaunch', 'Plant', 'Pinwheel', 'Popsicle', 'Shapes'],
    ['BookBookmark', 'Ghost', 'HandEye', 'Hockey', 'Mailbox', 'Parachute', 'MoneyWavy', 'Panorama', 'QrCode', 'City'],
    ['Bird', 'Subway', 'PiggyBank', 'Yarn', 'YinYang', 'Barn', 'Backpack', 'Jeep', 'Joystick', 'Knife'],
    ['Blueprint', 'FileZip', 'Pen', 'Dog', 'Virus', 'Laptop', 'PawPrint', 'Farm', 'Gift', 'NuclearPlant'],
    ['Broom', 'SolarPanel', 'PhoneIncoming', 'Printer', 'SpinnerBall', 'PencilLine', 'MaskSad', 'PianoKeys', 'Meteor', 'Palette'],
    ['Cheers', 'Strategy', 'Storefront', 'Sparkle', 'Scroll', 'RowsPlusBottom', 'Receipt', 'PingPong', 'Popcorn', 'SecurityCamera'],
    ['Bookmark', 'ShirtFolded', 'ShuffleAngular', 'Skull', 'Sneaker', 'SmileyMelting', 'Plug', 'Pipe', 'PottedPlant', 'SelectionSlash'],
    ['BugDroid', 'Scooter', 'Scissors', 'Shower', 'SketchLogo', 'SealCheck', 'PlayCircle', 'PipeWrench', 'Power', 'ShareFat'],
    ['Briefcase', 'Scan', 'Screwdriver', 'PlugsConnected', 'ShootingStar', 'Rss', 'Playlist', 'Planet', 'Radio', 'ShareNetwork'],
]
type IconComponent = ComponentType<{size?: number; weight?: 'light'; className?: string; style?: CSSProperties; 'aria-hidden'?: boolean}>
const icon = (name: string) => (Phosphor as unknown as Record<string, IconComponent>)[`${name}Icon`]
/** Figma column offsets: 0 / -46 / -23 px (heights 718 / 672 / 695), and loop durations that never sync up. */
const OFFSET = [0, -46, -23]
const DURATION = [40, 66, 48, 78, 36, 60, 52, 72, 44] // seconds per loop — neighbours alternate fast / slow across a ~2× range so the difference reads (Tej, 2026-09-09)
/** How much faster the hovered column runs. */
const HOVER_BOOST = 6
/** Per-icon opacity, 0.18–1, from a seeded generator (Figma's mix, without the mix changing on every render). */
const OPACITY = (() => {
    let seed = 11
    const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    return COLUMNS.map((names) => names.map(() => 0.18 + rand() ** 1.6 * 0.82))
})()

export function IconsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const tracks = useRef<(HTMLDivElement | null)[]>([])
    const hovered = useRef<number>(-1)
    useEffect(() => {
        if (still) return
        // Each track scrolls by half its height per loop (two copies of the column). Speed = that distance over the
        // column's duration, eased toward HOVER_BOOST× while the pointer is on it.
        const offset = COLUMNS.map(() => 0)
        const boost = COLUMNS.map(() => 1)
        let last = performance.now()
        let frame = 0
        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            tracks.current.forEach((el, i) => {
                if (!el) return
                const loop = el.scrollHeight / 2
                if (!loop) return
                const target = hovered.current === i ? HOVER_BOOST : 1
                boost[i] = boost[i]! + (target - boost[i]!) * Math.min(1, dt * 4)
                const dir = i % 2 ? -1 : 1
                offset[i] = (offset[i]! + (dir * loop * boost[i]! * dt) / DURATION[i]! + loop) % loop
                el.style.transform = `translate3d(0, ${-offset[i]!}px, 0)`
            })
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [still])
    return (
        <div aria-hidden className={cn('relative min-h-[420px] w-full overflow-hidden rounded-lg bg-surface-secondary-elevation-2 text-surface-secondary-elevation-5', className)}>
            <div className="absolute inset-0 flex justify-center gap-[21px] px-md">
                {COLUMNS.map((names, col) => (
                    <div
                        key={col}
                        className="relative w-[46px] shrink-0 overflow-hidden"
                        style={{marginTop: OFFSET[col % 3]}}
                        onPointerEnter={() => { hovered.current = col }}
                        onPointerLeave={() => { if (hovered.current === col) hovered.current = -1 }}
                    >
                        {/* Two copies back to back; the track moves by half its height for a seamless loop. */}
                        <div ref={(el) => { tracks.current[col] = el }} className="flex flex-col gap-[23px] will-change-transform">
                            {[...names, ...names].map((name, i) => {
                                const Icon = icon(name)
                                return Icon ? <Icon key={`${name}-${i}`} size={46} weight="light" className="shrink-0" style={{opacity: OPACITY[col]![i % names.length]}} aria-hidden /> : null
                            })}
                        </div>
                    </div>
                ))}
            </div>
            {/* Figma "D&S 1": dust and scratches over the card — the Icons crop: turned, zoomed on the lower right. */}
            <Texture turn zoom={1.35} focus="70% 65%" />
        </div>
    )
}
