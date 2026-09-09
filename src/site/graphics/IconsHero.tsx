import * as Phosphor from '@phosphor-icons/react'
import type {ComponentType} from 'react'
import {cn} from '../../lib/cn'
import {useReducedMotion} from './useReducedMotion'
import './graphics.css'

/**
 * Icons hero — Figma "Icons - Animation" (3275:2121): nine columns of ten Phosphor icons (46px, light weight) in
 * `surface-secondary-elevation-5` on a `surface-secondary-elevation-2` card, columns 67px apart with alternating
 * heights. Tej: "simple up down tickers" — every column ticks vertically, alternating direction, on its own slow
 * loop; hover pauses; reduced motion shows the resting grid.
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
type IconComponent = ComponentType<{size?: number; weight?: 'light'; className?: string; 'aria-hidden'?: boolean}>
const icon = (name: string) => (Phosphor as unknown as Record<string, IconComponent>)[`${name}Icon`]
/** Figma column offsets: 0 / -46 / -23 px (heights 718 / 672 / 695), and loop durations that never sync up. */
const OFFSET = [0, -46, -23]
const DURATION = [58, 46, 64, 52, 70, 48, 62, 44, 66]

export function IconsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    return (
        <div aria-hidden className={cn('group relative min-h-[420px] w-full overflow-hidden rounded-lg bg-surface-secondary-elevation-2 text-surface-secondary-elevation-5', className)}>
            <div className="absolute inset-0 flex justify-center gap-[21px] px-md">
                {COLUMNS.map((names, col) => (
                    <div key={col} className="relative w-[46px] shrink-0 overflow-hidden" style={{marginTop: OFFSET[col % 3]}}>
                        {/* Two copies back to back; the track moves by half its height for a seamless loop. */}
                        <div
                            className="flex flex-col gap-[23px] will-change-transform group-hover:[animation-play-state:paused]"
                            // Longhands, not the shorthand: the shorthand would also set play-state inline and beat the hover pause.
                            style={still ? undefined : {animationName: col % 2 ? 'dd-ticker-down' : 'dd-ticker-up', animationDuration: `${DURATION[col]}s`, animationTimingFunction: 'linear', animationIterationCount: 'infinite'}}
                        >
                            {[...names, ...names].map((name, i) => {
                                const Icon = icon(name)
                                return Icon ? <Icon key={`${name}-${i}`} size={46} weight="light" className="shrink-0" aria-hidden /> : null
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
