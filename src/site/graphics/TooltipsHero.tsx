import {useEffect, useRef, useState, type PointerEvent} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {GEOM, InfoButtonLayer, TooltipLayer, VIEW} from './TooltipsLayer'
import {useReducedMotion} from './useReducedMotion'

/**
 * Tooltips hero — the Components template with the isometric info button and its tooltip (Figma 3344:4319) on top,
 * each its own layer under Figma's Paper-Shadow-lg. Behaviour (agreed with Tej, 2026-09-09): the tooltip rises out
 * of the info button — from the button's centre, scaling up about its own nub with an overshoot — once on its own
 * when the card comes into view, and whenever the button is hovered; it sinks back when the pointer leaves the
 * card. The button shows a hover tint (primary-action-25) while the pointer is on it. Reduced motion: the tooltip
 * is simply there.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const RISE_MS = 520
const DEMO_DELAY_MS = 450
const HIDE_DELAY_MS = 250

export function TooltipsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [shown, setShown] = useState(false)
    const [hover, setHover] = useState(false)
    const hideTimer = useRef(0)
    useEffect(() => {
        const el = root.current
        if (!el || still) return
        let demo = 0
        const io = new IntersectionObserver(([e]) => { window.clearTimeout(demo); if (e?.isIntersecting) demo = window.setTimeout(() => setShown(true), DEMO_DELAY_MS) }, {threshold: 0.35})
        io.observe(el)
        return () => { io.disconnect(); window.clearTimeout(demo) }
    }, [still])
    const onOver = (e: PointerEvent<SVGSVGElement>) => { if ((e.target as Element).getAttribute('data-hit') === 'button') { window.clearTimeout(hideTimer.current); setHover(true); setShown(true) } }
    const onOut = (e: PointerEvent<SVGSVGElement>) => { if ((e.target as Element).getAttribute('data-hit') === 'button') setHover(false) }
    const onLeaveCard = () => { if (still) return; window.clearTimeout(hideTimer.current); hideTimer.current = window.setTimeout(() => setShown(false), HIDE_DELAY_MS) }
    const onEnterCard = () => window.clearTimeout(hideTimer.current)
    const up = still || shown
    const [bx, by] = GEOM.button, [tx, ty] = GEOM.tip
    const layerStyle = {left: cu(VIEW.left), top: cu(VIEW.top), width: cu(VIEW.w), height: cu(VIEW.h), filter: SHADOW}
    return (
        <ComponentsHero className={className}>
            <div ref={root} className="absolute inset-0" onPointerEnter={onEnterCard} onPointerLeave={onLeaveCard}>
                <InfoButtonLayer
                    data-hover={hover || undefined}
                    className="group/info absolute overflow-visible"
                    style={layerStyle}
                    onPointerOver={onOver}
                    onPointerOut={onOut}
                />
                <TooltipLayer
                    className="pointer-events-none absolute overflow-visible"
                    style={{
                        ...layerStyle,
                        transformOrigin: `${((tx / VIEW.w) * 100).toFixed(2)}% ${((ty / VIEW.h) * 100).toFixed(2)}%`,
                        transform: up ? 'translate(0, 0) scale(1)' : `translate(${cu(bx - tx)}, ${cu(by - ty)}) scale(0.25)`,
                        opacity: up ? 1 : 0,
                        transition: still ? 'none' : up ? `transform ${RISE_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 180ms ease` : 'transform 260ms cubic-bezier(0.4, 0, 1, 1), opacity 200ms ease 60ms',
                    }}
                />
                <style>{`
                    .group\\/info { pointer-events: none; }
                    .group\\/info [data-hit] { pointer-events: all; cursor: pointer; }
                    .group\\/info [data-part="disc-hover"] { opacity: 0; transition: opacity 150ms ease; }
                    .group\\/info[data-hover] [data-part="disc-hover"] { opacity: 1; }
                `}</style>
            </div>
        </ComponentsHero>
    )
}
