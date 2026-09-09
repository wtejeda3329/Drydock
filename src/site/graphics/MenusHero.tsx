import {useEffect, useState} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {DRAWN_ROW, MenusLayer, ROW_PITCH} from './MenusLayer'
import {useReducedMotion} from './useReducedMotion'

/**
 * Menus hero — the Components template with the isometric menu (Figma 3364:3874) on top, under Figma's
 * Paper-Shadow-lg. Motion, per Tej's comment ("animate different selections?"): the selection moves between rows —
 * the raised slab (and its ↵) slides one row along the panel's axis and the rows' text swaps between
 * primary-contrast and secondary-contrast as it lands — holding on each row like someone walking a menu:
 * 3 → 4 → 3 → 2 → 3 … (row 1's slab would poke past the panel's top edge, so it stays out). Reduced motion: row 3.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 46 - 24, top: 84 - 36, w: 576, h: 393}
const SEQUENCE = [2, 3, 2, 1] // 0-based rows: Item 3, Item 4, Item 3, Item 2
const HOLD_MS = 1300
const SLIDE_MS = 380

export function MenusHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const [step, setStep] = useState(0)
    useEffect(() => {
        if (still) return
        const t = window.setInterval(() => setStep(k => (k + 1) % SEQUENCE.length), HOLD_MS + SLIDE_MS)
        return () => window.clearInterval(t)
    }, [still])
    const row = still ? DRAWN_ROW : SEQUENCE[step]!
    const dx = (row - DRAWN_ROW) * ROW_PITCH[0], dy = (row - DRAWN_ROW) * ROW_PITCH[1]
    return (
        <ComponentsHero className={className}>
            <MenusLayer
                data-row={row}
                className="group/menus absolute overflow-visible"
                style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h), filter: SHADOW, ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`}}
            />
            <style>{`
                .group\\/menus [data-part="highlight"], .group\\/menus [data-part="enter"] { transform: translate(var(--dx), var(--dy)); transition: transform ${SLIDE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1); }
                .group\\/menus [data-item] path { transition: fill 220ms ease; }
                .group\\/menus [data-item] path[fill="var(--dd-secondary-contrast)"] { fill: var(--dd-primary-contrast); }
                ${[0, 1, 2, 3].map(r => `.group\\/menus[data-row="${r}"] [data-item="${r}"] path { fill: var(--dd-secondary-contrast); }`).join('\n                ')}
            `}</style>
        </ComponentsHero>
    )
}
