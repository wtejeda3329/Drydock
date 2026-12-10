import {
    BackpackIcon,
    BarnIcon,
    BirdIcon,
    BlueprintIcon,
    BombIcon,
    BookBookmarkIcon,
    BookmarkIcon,
    BriefcaseIcon,
    BroomIcon,
    BugDroidIcon,
    CheersIcon,
    CityIcon,
    DogIcon,
    FarmIcon,
    FileZipIcon,
    GhostIcon,
    GiftIcon,
    HandEyeIcon,
    HockeyIcon,
    JeepIcon,
    JoystickIcon,
    KnifeIcon,
    LaptopIcon,
    MailboxIcon,
    MaskSadIcon,
    MeteorIcon,
    MoneyWavyIcon,
    NuclearPlantIcon,
    PaletteIcon,
    PanoramaIcon,
    ParachuteIcon,
    PawPrintIcon,
    PenIcon,
    PencilLineIcon,
    PhoneIncomingIcon,
    PianoKeysIcon,
    PiggyBankIcon,
    PingPongIcon,
    PinwheelIcon,
    PipeIcon,
    PipeWrenchIcon,
    PlanetIcon,
    PlantIcon,
    PlayCircleIcon,
    PlaylistIcon,
    PlugIcon,
    PlugsConnectedIcon,
    PopcornIcon,
    PopsicleIcon,
    PottedPlantIcon,
    PowerIcon,
    PrinterIcon,
    QrCodeIcon,
    RadioIcon,
    ReceiptIcon,
    RocketLaunchIcon,
    RowsPlusBottomIcon,
    RssIcon,
    SailboatIcon,
    ScalesIcon,
    ScanIcon,
    ScanSmileyIcon,
    ScissorsIcon,
    ScooterIcon,
    ScrewdriverIcon,
    ScribbleIcon,
    ScrollIcon,
    SealCheckIcon,
    SecurityCameraIcon,
    SelectionSlashIcon,
    ShapesIcon,
    ShareFatIcon,
    ShareNetworkIcon,
    ShirtFoldedIcon,
    ShootingStarIcon,
    ShowerIcon,
    ShuffleAngularIcon,
    SketchLogoIcon,
    SkullIcon,
    SmileyMeltingIcon,
    SneakerIcon,
    SolarPanelIcon,
    SparkleIcon,
    SpinnerBallIcon,
    StorefrontIcon,
    StrategyIcon,
    SubwayIcon,
    VirusIcon,
    YarnIcon,
    YinYangIcon,
} from '@phosphor-icons/react'
import type {Icon as IconComponent} from '@phosphor-icons/react/dist/lib/types'
import {useEffect, useRef} from 'react'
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
const COLUMNS: IconComponent[][] = [
    [BombIcon, SailboatIcon, ScanSmileyIcon, ScalesIcon, ScribbleIcon, RocketLaunchIcon, PlantIcon, PinwheelIcon, PopsicleIcon, ShapesIcon],
    [BookBookmarkIcon, GhostIcon, HandEyeIcon, HockeyIcon, MailboxIcon, ParachuteIcon, MoneyWavyIcon, PanoramaIcon, QrCodeIcon, CityIcon],
    [BirdIcon, SubwayIcon, PiggyBankIcon, YarnIcon, YinYangIcon, BarnIcon, BackpackIcon, JeepIcon, JoystickIcon, KnifeIcon],
    [BlueprintIcon, FileZipIcon, PenIcon, DogIcon, VirusIcon, LaptopIcon, PawPrintIcon, FarmIcon, GiftIcon, NuclearPlantIcon],
    [BroomIcon, SolarPanelIcon, PhoneIncomingIcon, PrinterIcon, SpinnerBallIcon, PencilLineIcon, MaskSadIcon, PianoKeysIcon, MeteorIcon, PaletteIcon],
    [CheersIcon, StrategyIcon, StorefrontIcon, SparkleIcon, ScrollIcon, RowsPlusBottomIcon, ReceiptIcon, PingPongIcon, PopcornIcon, SecurityCameraIcon],
    [BookmarkIcon, ShirtFoldedIcon, ShuffleAngularIcon, SkullIcon, SneakerIcon, SmileyMeltingIcon, PlugIcon, PipeIcon, PottedPlantIcon, SelectionSlashIcon],
    [BugDroidIcon, ScooterIcon, ScissorsIcon, ShowerIcon, SketchLogoIcon, SealCheckIcon, PlayCircleIcon, PipeWrenchIcon, PowerIcon, ShareFatIcon],
    [BriefcaseIcon, ScanIcon, ScrewdriverIcon, PlugsConnectedIcon, ShootingStarIcon, RssIcon, PlaylistIcon, PlanetIcon, RadioIcon, ShareNetworkIcon],
]
/** Figma column offsets: 0 / -46 / -23 px (heights 718 / 672 / 695), and loop durations that never sync up. */
const OFFSET = [0, -46, -23]
const DURATION = [30, 72, 44, 90, 26, 58, 38, 80, 50] // seconds per loop — a ~3.5× spread, no two alike (Tej, 2026-09-09: "more variation in speed")
/** Which way each column ticks: a fixed shuffle rather than alternating (Tej), so the same layout every load. */
const DIRECTION = [1, -1, -1, 1, -1, 1, 1, -1, 1]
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
            // Every height read before any transform is written: reading one after a write forced a style pass per
            // column, nine a frame (found in the tab bar's performance pass, 2026-12-10).
            const loops = tracks.current.map((el) => (el ? el.scrollHeight / 2 : 0))
            tracks.current.forEach((el, i) => {
                const loop = loops[i]
                if (!el || !loop) return
                const target = hovered.current === i ? HOVER_BOOST : 1
                boost[i] = boost[i]! + (target - boost[i]!) * Math.min(1, dt * 4)
                const dir = DIRECTION[i]!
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
                {COLUMNS.map((icons, col) => (
                    <div
                        key={col}
                        className="relative w-[46px] shrink-0 overflow-hidden"
                        style={{marginTop: OFFSET[col % 3]}}
                        onPointerEnter={() => { hovered.current = col }}
                        onPointerLeave={() => { if (hovered.current === col) hovered.current = -1 }}
                    >
                        {/* Two copies back to back; the track moves by half its height for a seamless loop. */}
                        <div ref={(el) => { tracks.current[col] = el }} className="flex flex-col gap-[23px] will-change-transform">
                            {[...icons, ...icons].map((Icon, i) => (
                                <Icon key={i} size={46} weight="light" className="shrink-0" style={{opacity: OPACITY[col]![i % icons.length]}} aria-hidden />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            {/* Figma "D&S 1": dust and scratches over the card — the Icons crop: turned, zoomed on the lower right. */}
            <Texture turn zoom={1.35} focus="70% 65%" />
        </div>
    )
}
