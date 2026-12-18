import type {CSSProperties} from 'react'
import {cn} from '../../lib/cn'
import dust from './textures/dust-scratches.jpg'
import dust2 from './textures/dust-scratches-2.jpg'

// The crumpled paper is a licensed stock photo, so it isn't in git (scripts/licensed-pictures.mjs): found through a
// glob, a clone without it builds and draws no paper.
const crumpled = Object.values(import.meta.glob<string>('./textures/crumpled.jpg', {eager: true, import: 'default'}))[0]

/**
 * Figma's grain layers over the hero cards. `dust` is the "D&S 1" dust-and-scratches image (color-dodge); `crumpled`
 * is the Elevation page's "crumpled 1" paper (soft-light 75% in Figma); `dust2` is "D&S 2", the Components-page
 * template's grain (color-dodge 20%). Every page
 * that uses a texture shows it in its own orientation and crop (Tej, 2026-09-09) — pass `flip` / `turn` for the
 * orientation and `focus` / `zoom` for the crop, so the same 86KB file never reads as the same texture twice.
 */
const SRC = {dust, crumpled, dust2}
const BLEND = {dust: 'mix-blend-color-dodge', crumpled: 'mix-blend-soft-light', dust2: 'mix-blend-color-dodge'}

export function Texture({
    kind = 'dust',
    opacity = 0.4,
    flip,
    turn = false,
    focus = '50% 50%',
    zoom = 1,
    className,
}: {
    kind?: keyof typeof SRC
    /** Layer opacity — the comp's 20% read as nothing on the site, so the default is heavier. */
    opacity?: number
    /** Mirror horizontally, vertically, or both. */
    flip?: 'x' | 'y' | 'xy'
    /** Rotate a half turn. */
    turn?: boolean
    /** Which part of the image the crop centres on (object-position). */
    focus?: string
    /** Crop in by scaling the image (1 = show it all). */
    zoom?: number
    className?: string
}) {
    const transform = [turn ? 'rotate(180deg)' : '', flip === 'x' || flip === 'xy' ? 'scaleX(-1)' : '', flip === 'y' || flip === 'xy' ? 'scaleY(-1)' : '', zoom !== 1 ? `scale(${zoom})` : ''].filter(Boolean).join(' ') || undefined
    const style: CSSProperties = {opacity, objectPosition: focus, transform}
    const src = SRC[kind]
    if (!src) return null
    return <img src={src} alt="" aria-hidden className={cn('pointer-events-none absolute inset-0 size-full object-cover', BLEND[kind], className)} style={style} />
}
