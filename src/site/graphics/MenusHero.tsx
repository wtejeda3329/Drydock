import {useState, type MouseEvent} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {DRAWN_ROW, MenusLayer, ROW_PITCH} from './MenusLayer'
import {useReducedMotion} from './useReducedMotion'

/**
 * Menus hero — the Components template with the isometric menu (Figma 3364:3874) on top, under Figma's
 * Paper-Shadow-lg. Interactive (Tej, 2026-09-09): hovering a row shows a flat 2D highlight on it (the menu item's
 * hover token); clicking a row moves the whole 3D selection there — the raised slab (and its ↵) slides along the
 * panel's axis and the rows' text swaps between primary-contrast and secondary-contrast — and it stays. The rows
 * sit a little further down the panel than Figma's so the slab fits on row 1. Reduced motion: the move is instant.
 * Starts on row 3 as drawn.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 46 - 24, top: 84 - 36, w: 576, h: 393}
const SLIDE_MS = 380

export function MenusHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const [row, setRow] = useState(DRAWN_ROW)
    const dx = (row - DRAWN_ROW) * ROW_PITCH[0], dy = (row - DRAWN_ROW) * ROW_PITCH[1]
    return (
        <ComponentsHero className={className}>
            <MenusLayer
                data-row={row}
                className="group/menus absolute overflow-visible"
                style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h), filter: SHADOW, ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`}}
                onClick={(e: MouseEvent<SVGSVGElement>) => { const r = (e.target as Element).getAttribute('data-row-hit'); if (r !== null) setRow(Number(r)) }}
            />
            <style>{`
                .group\\/menus { pointer-events: none; }
                .group\\/menus [data-row-hit] { pointer-events: all; cursor: pointer; opacity: 0; transition: opacity 150ms ease; }
                .group\\/menus [data-row-hit]:hover { opacity: 1; }
                .group\\/menus [data-part="highlight"], .group\\/menus [data-part="enter"] { transform: translate(var(--dx), var(--dy)); transition: transform ${still ? 0 : SLIDE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1); }
                .group\\/menus [data-item] path { transition: fill ${still ? 0 : 220}ms ease; }
                .group\\/menus [data-item] path[fill="var(--dd-secondary-contrast)"] { fill: var(--dd-primary-contrast); }
                ${[0, 1, 2, 3].map(r => `.group\\/menus[data-row="${r}"] [data-item="${r}"] path { fill: var(--dd-secondary-contrast); }`).join('\n                ')}
            `}</style>
        </ComponentsHero>
    )
}
