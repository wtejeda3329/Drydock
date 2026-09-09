import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {useReducedMotion} from './useReducedMotion'

/**
 * Colors hero — Figma 3280:2892: a mosaic of 36px rounded tiles (gap 12) in the seven semantic colours — primary,
 * secondary and tertiary action, splash 1–4 — every row a shuffle with primary appearing twice as often, a tile or so
 * per row at 50%, on a `primary-accent` card, bleeding past its edges. Tej: "each of these grow and change color on
 * hover" / "do the hover heatmap on colors only" — tiles near the pointer scale up and shift to the next semantic
 * colour, falling off with distance, easing back when the pointer leaves.
 */
const TOKENS = ['primary-action', 'secondary-action', 'tertiary-action', 'splash-1', 'splash-2', 'splash-3', 'splash-4'] as const
/** One Figma row: 4 primary + 2 of each other colour = 16 tiles. */
const ROW_TEMPLATE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]
const COLS = 18
const ROWS = 12
const RADIUS = 150 // px — how far the heat reaches

/** Deterministic shuffle so the mosaic is the same on every visit. */
function seeded(seed: number) {
    let s = seed
    return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}
const TILES = (() => {
    const rand = seeded(7)
    const out: {token: (typeof TOKENS)[number]; next: (typeof TOKENS)[number]; dim: boolean}[] = []
    for (let r = 0; r < ROWS; r++) {
        const row = [...ROW_TEMPLATE, ...ROW_TEMPLATE.slice(0, COLS - ROW_TEMPLATE.length)]
        for (let i = row.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [row[i], row[j]] = [row[j]!, row[i]!] }
        const dimAt = Math.floor(rand() * COLS)
        row.forEach((t, c) => out.push({token: TOKENS[t]!, next: TOKENS[(t + 1 + Math.floor(rand() * 5)) % TOKENS.length]!, dim: c === dimAt}))
    }
    return out
})()

export function ColorsHero({className}: {className?: string}) {
    const grid = useRef<HTMLDivElement>(null)
    const still = useReducedMotion()
    useEffect(() => {
        const el = grid.current
        if (!el || still) return
        const tiles = Array.from(el.children) as HTMLElement[]
        let frame = 0
        let pointer: {x: number; y: number} | null = null
        const paint = () => {
            frame = 0
            for (const t of tiles) {
                let heat = 0
                if (pointer) {
                    const b = t.getBoundingClientRect()
                    const d = Math.hypot(b.left + b.width / 2 - pointer.x, b.top + b.height / 2 - pointer.y)
                    heat = Math.max(0, 1 - d / RADIUS)
                    heat = heat * heat // ease: hot centre, soft edge
                }
                t.style.setProperty('--heat', heat.toFixed(3))
            }
        }
        const schedule = () => { if (!frame) frame = requestAnimationFrame(paint) }
        const move = (e: PointerEvent) => { pointer = {x: e.clientX, y: e.clientY}; schedule() }
        const leave = () => { pointer = null; schedule() }
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', leave)
        return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); if (frame) cancelAnimationFrame(frame) }
    }, [still])
    return (
        <div aria-hidden className={cn('relative min-h-[420px] w-full overflow-hidden rounded-lg bg-primary-accent', className)}>
            <div
                ref={grid}
                className="absolute inset-[-24px] grid content-start justify-center gap-[12px] p-md"
                style={{gridTemplateColumns: `repeat(${COLS}, 36px)`}}
            >
                {TILES.map((t, i) => (
                    <span
                        key={i}
                        className={cn('size-[36px] rounded-2xs transition-[transform,background-color] duration-300 ease-out will-change-transform', t.dim && 'opacity-50')}
                        style={{
                            ['--heat' as string]: 0,
                            ['--base' as string]: `var(--dd-${t.token})`,
                            ['--next' as string]: `var(--dd-${t.next})`,
                            background: 'color-mix(in oklab, var(--base) calc(100% - var(--heat) * 100%), var(--next))',
                            transform: 'scale(calc(1 + var(--heat) * 0.45))',
                            zIndex: 'calc(1 + var(--heat) * 10)' as unknown as number,
                        }}
                    />
                ))}
            </div>
        </div>
    )
}
