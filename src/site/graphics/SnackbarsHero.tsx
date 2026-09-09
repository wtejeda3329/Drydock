import {useEffect, useRef, useState, type MouseEvent} from 'react'
import {ComponentsHero, cu} from './ComponentsHero'
import {SnackbarLayer, VIEW} from './SnackbarLayer'
import {useReducedMotion} from './useReducedMotion'

/**
 * Snackbars hero — the Components template (with its upright-DRYDOCK backdrop, as this card has in Figma) and Tej's
 * snackbar illustration (Figma 3372:8601, 541×63 at (40, 421)) in the page layer, under Figma's Paper-Shadow-lg.
 * Motion, per his comment ("going up bouncy animation"): the snackbar rises from below the card with a bounce,
 * holds, drops away, and comes back; pressing its × drops it early. Reduced motion: it just sits there. Only runs
 * while on screen.
 */
const SHADOW = 'drop-shadow(0 4px 3px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 12px 8px var(--dd-shadow-colors-themed-shadow-color)) drop-shadow(0 -12px 12px var(--dd-shadow-colors-themed-shadow-color))'
const AT = {left: 40 - VIEW.shapeX, top: 421 - VIEW.shapeY} // card units, the export's bleed taken off
const RISE_MS = 720
const HOLD_MS = 2600
const DROP_MS = 320
const GONE_MS = 1100

export function SnackbarsHero({className}: {className?: string}) {
    const still = useReducedMotion()
    const root = useRef<HTMLDivElement>(null)
    const [up, setUp] = useState(false)
    const [running, setRunning] = useState(false)
    const timer = useRef(0)
    useEffect(() => {
        const el = root.current
        if (!el || still) return
        const io = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting), {threshold: 0.2})
        io.observe(el)
        return () => io.disconnect()
    }, [still])
    useEffect(() => {
        if (!running) return
        let isUp = false
        const step = () => {
            isUp = !isUp
            setUp(isUp)
            timer.current = window.setTimeout(step, isUp ? RISE_MS + HOLD_MS : DROP_MS + GONE_MS)
        }
        timer.current = window.setTimeout(step, 500)
        return () => window.clearTimeout(timer.current)
    }, [running])
    const dismiss = () => {
        if (still) return
        window.clearTimeout(timer.current)
        setUp(false)
        timer.current = window.setTimeout(() => { setUp(true); timer.current = window.setTimeout(() => setUp(false), RISE_MS + HOLD_MS) }, DROP_MS + GONE_MS)
    }
    const shown = still || (running && up)
    return (
        <ComponentsHero className={className} backdrop="vertical">
            <div ref={root} className="absolute inset-0">
                <SnackbarLayer
                    className="group/snackbar absolute overflow-visible"
                    style={{
                        left: cu(AT.left), top: cu(AT.top), width: cu(VIEW.w), height: cu(VIEW.h), filter: SHADOW,
                        transform: shown ? 'translateY(0)' : `translateY(${cu(150)})`,
                        transition: still ? 'none' : shown ? `transform ${RISE_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1)` : `transform ${DROP_MS}ms cubic-bezier(0.4, 0, 1, 1)`,
                    }}
                    onClick={(e: MouseEvent<SVGSVGElement>) => { if ((e.target as Element).closest('[data-part="close"]')) dismiss() }}
                />
                <style>{`
                    .group\\/snackbar { pointer-events: none; }
                    .group\\/snackbar [data-part="close"] { pointer-events: all; cursor: pointer; }
                `}</style>
            </div>
        </ComponentsHero>
    )
}
