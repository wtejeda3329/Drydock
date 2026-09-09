import {useState, type PointerEvent} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {TabsLayer} from './TabsLayer'

/**
 * Tabs & Toolbars hero — the Components template with the isometric tool tab bar (Figma 3354:3828) on top, under
 * Figma's Paper-Shadow-lg. No animation; like the Buttons hero, hover is the only behaviour (Tej, 2026-09-09):
 * an isometric circle appears under each unselected icon on hover — the Tool Tab's own hover, primary-action at
 * 10% with the icon turning primary-contrast. The rings are the hit areas (icons pass pointer events through), so
 * the hover never flickers between an icon's parts.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const ring = (e: PointerEvent<SVGSVGElement>) => (e.target as Element).getAttribute('data-ring')

export function TabsHero({className}: {className?: string}) {
    const [hover, setHover] = useState<string | null>(null)
    return (
        <ComponentsHero className={className}>
            <TabsLayer
                data-hover={hover ?? undefined}
                className="absolute overflow-visible"
                style={{left: cu(49 - 24), top: cu(93 - 36), width: cu(571), height: cu(374), filter: SHADOW}}
                onPointerOver={e => { const r = ring(e); if (r !== null) setHover(r) }}
                onPointerOut={e => { const r = ring(e); if (r !== null) setHover(h => (h === r ? null : h)) }}
            />
            <style>{`
                .group\\/components svg[data-hover], .group\\/components svg:not([data-hover]) { pointer-events: none; }
                .group\\/components [data-ring] { pointer-events: all; opacity: 0; transition: opacity 150ms ease; }
                .group\\/components [data-icon] path { transition: fill 150ms ease; }
                ${[0, 1, 2, 3].map(i => `
                .group\\/components svg[data-hover="${i}"] [data-ring="${i}"] { opacity: 1; }
                .group\\/components svg[data-hover="${i}"] [data-icon="${i}"] path[fill="var(--dd-primary-action)"] { fill: var(--dd-primary-contrast); }`).join('')}
            `}</style>
        </ComponentsHero>
    )
}
