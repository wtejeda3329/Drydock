import {CardsLayer, VIEW} from './CardsLayer'
import {ComponentsHero, cu} from './ComponentsHero'

/**
 * Cards hero — the Components template with the stack of three isometric cards (Figma 3360:11524) on top, each
 * card its own layer under Figma's Paper-Shadow-lg so the upper cards cast onto the ones below. Hover (Tej,
 * 2026-09-09: "increase the distance between the items in the stack"): the middle card lifts one step along the
 * stack's own direction and the top card two, then they settle back. Reduced motion: the move is instant.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 59 - 28, top: 72 - 36} // card units, the export's bleed taken off
/** Figma stacks the cards (-8, -30) apart; on hover each level opens by this much more, in card units. */
const STEP: [number, number] = [-6, -22]

export function CardsHero({className}: {className?: string}) {
    return (
        <ComponentsHero className={className}>
            {([0, 1, 2] as const).map(k => (
                <CardsLayer
                    key={k}
                    card={k}
                    className="absolute overflow-visible transition-transform duration-[450ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
                    style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(VIEW.w), height: cu(VIEW.h), filter: SHADOW, ['--lift' as string]: `translate(${cu(STEP[0] * k)}, ${cu(STEP[1] * k)})`}}
                />
            ))}
            <style>{`
                .group\\/components:hover svg[style*="--lift"] { transform: var(--lift); }
            `}</style>
        </ComponentsHero>
    )
}
