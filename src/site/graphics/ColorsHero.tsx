import {useEffect, useRef} from 'react'
import {cn} from '../../lib/cn'
import {useReducedMotion} from './useReducedMotion'

/**
 * Colors hero — Figma 3280:2892: a mosaic of 36px tiles (gap 12) in the seven semantic colours — primary, secondary
 * and tertiary action, splash 1–4 — on a `primary-accent` card, bleeding past its edges. Tej (2026-09-09): no colour
 * dominant, a fully mixed grid; sharp corners; tiles rest at 50% and go to 100% on hover. Tej: "each of these grow and
 * change color on hover" / "do the hover heatmap on colors only" — tiles near the pointer scale up, turn opaque and
 * shift to another semantic colour, falling off with distance, easing back when the pointer leaves.
 */
const TOKENS = ['primary-action', 'secondary-action', 'tertiary-action', 'splash-1', 'splash-2', 'splash-3', 'splash-4'] as const
/** Every colour equally often: a row cycles the seven twice (plus a partial third pass), then shuffles. */
const ROW_TEMPLATE = [0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3]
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
    const out: {token: (typeof TOKENS)[number]; next: (typeof TOKENS)[number]}[] = []
    for (let r = 0; r < ROWS; r++) {
        // Rotate the start so the partial third pass doesn't favour the same colours every row, then shuffle.
        const row = ROW_TEMPLATE.map((t) => (t + r) % TOKENS.length).slice(0, COLS)
        for (let i = row.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [row[i], row[j]] = [row[j]!, row[i]!] }
        row.forEach((t) => out.push({token: TOKENS[t]!, next: TOKENS[(t + 1 + Math.floor(rand() * 5)) % TOKENS.length]!}))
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
                    const under = pointer.x >= b.left && pointer.x <= b.right && pointer.y >= b.top && pointer.y <= b.bottom
                    const d = Math.hypot(b.left + b.width / 2 - pointer.x, b.top + b.height / 2 - pointer.y)
                    heat = Math.max(0, 1 - d / RADIUS)
                    heat = under ? 1 : heat * heat // the tile under the pointer is fully lit; the rest fall off softly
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
                        className="size-[36px] transition-[transform,background-color,opacity] duration-300 ease-out will-change-transform"
                        style={{
                            ['--heat' as string]: 0,
                            ['--base' as string]: `var(--dd-${t.token})`,
                            ['--next' as string]: `var(--dd-${t.next})`,
                            background: 'color-mix(in oklab, var(--base) calc(100% - var(--heat) * 100%), var(--next))',
                            // Rest at 50%, fully opaque at the heat's centre.
                            opacity: 'calc(0.5 + var(--heat) * 0.5)',
                            transform: 'scale(calc(1 + var(--heat) * 0.225))',
                            zIndex: 'calc(1 + var(--heat) * 10)' as unknown as number,
                        }}
                    />
                ))}
            </div>
        </div>
    )
}
