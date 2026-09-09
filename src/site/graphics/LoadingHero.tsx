import {ComponentsHero, cu} from './ComponentsHero'
import {LoadingLayer, SLOTS} from './LoadingLayer'

/**
 * Loading hero — the Components template with the isometric spinner (Figma 3353:4423) on top, under Figma's
 * Paper-Shadow-lg. Motion, per Tej's comments ("animate a glow in a circle around these", "maybe using that offset
 * stroke"): a glow travels clockwise around the circle — each pill's primary-action offset stroke lights up and
 * casts a soft primary-action glow as the head passes, fading over the next few pills, with the empty slot keeping
 * the spinner's rhythm (eight slots, seven pills). Reduced motion: the still illustration.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const LAYER = {left: 53 - 24, top: 66 - 36, w: 561, h: 428}
const PERIOD_S = 1.6

export function LoadingHero({className}: {className?: string}) {
    return (
        <ComponentsHero className={className}>
            <LoadingLayer className="group/loading absolute overflow-visible" style={{left: cu(LAYER.left), top: cu(LAYER.top), width: cu(LAYER.w), height: cu(LAYER.h), filter: SHADOW}} />
            <style>{`
                @media (prefers-reduced-motion: no-preference) {
                    .group\\/loading [data-stroke] { animation: dd-loader-glow ${PERIOD_S}s linear infinite; }
                    .group\\/loading [data-top] { animation: dd-loader-top ${PERIOD_S}s linear infinite; }
                    ${Array.from({length: SLOTS}, (_, i) => `.group\\/loading [data-stroke="${i}"], .group\\/loading [data-top="${i}"] { animation-delay: ${(-(SLOTS - i) * PERIOD_S / SLOTS).toFixed(3)}s; }`).join('\n                    ')}
                }
                /* the head: bright with a glow, then a fall-off over the next three slots */
                @keyframes dd-loader-glow {
                    0% { opacity: 1; filter: drop-shadow(0 0 3px var(--dd-primary-action)) drop-shadow(0 0 8px var(--dd-primary-action)); }
                    12.5% { opacity: 0.9; filter: drop-shadow(0 0 2px var(--dd-primary-action)) drop-shadow(0 0 5px var(--dd-primary-action)); }
                    37.5% { opacity: 0.45; filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent); }
                    87.5% { opacity: 0.45; filter: drop-shadow(0 0 0 transparent) drop-shadow(0 0 0 transparent); }
                    100% { opacity: 1; filter: drop-shadow(0 0 3px var(--dd-primary-action)) drop-shadow(0 0 8px var(--dd-primary-action)); }
                }
                @keyframes dd-loader-top {
                    0% { filter: brightness(1.35); }
                    25% { filter: brightness(1); }
                    100% { filter: brightness(1); }
                }
            `}</style>
        </ComponentsHero>
    )
}
