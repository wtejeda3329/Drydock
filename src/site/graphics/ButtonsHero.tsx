import {useState, type PointerEvent} from 'react'
import {cn} from '../../lib/cn'
import {ButtonsLayer} from './ButtonsLayer'
import {ComponentsHero, cu} from './ComponentsHero'

/**
 * Buttons hero — the Components template with the isometric "Create Account" slab (Figma 3333:3954) on top, under
 * Figma's Paper-Shadow-lg. No animation (Tej, 2026-09-09): hovering the button's top surface changes its color —
 * Drydock's hover convention, primary-action at 25% over the surface — and only the surface is hoverable, so the
 * letters and sides don't flicker it.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'

export function ButtonsHero({className}: {className?: string}) {
    const [hover, setHover] = useState(false)
    return (
        <ComponentsHero className={className}>
            <ButtonsLayer
                data-hover={hover || undefined}
                className={cn('absolute overflow-visible [pointer-events:none] [&_[data-part=surface]]:[pointer-events:visiblePainted] [&_[data-part=surface-hover]]:opacity-0 [&_[data-part=surface-hover]]:transition-opacity [&_[data-part=surface-hover]]:duration-150 data-hover:[&_[data-part=surface-hover]]:opacity-100')}
                style={{left: cu(65 - 24), top: cu(95 - 36), width: cu(564), height: cu(391), filter: SHADOW}}
                onPointerOver={(e: PointerEvent<SVGSVGElement>) => { if ((e.target as Element).getAttribute('data-part') === 'surface') setHover(true) }}
                onPointerOut={(e: PointerEvent<SVGSVGElement>) => { if ((e.target as Element).getAttribute('data-part') === 'surface') setHover(false) }}
            />
        </ComponentsHero>
    )
}
