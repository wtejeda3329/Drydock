import {CheeseIcon} from '@phosphor-icons/react'
import {useEffect, useRef, useState} from 'react'
import {Snackbar} from '../../Components/UI/Notifications/Snackbar'
import {ComponentsHero, cu} from './ComponentsHero'
import {useReducedMotion} from './useReducedMotion'

/**
 * Snackbars hero — the Components template (with its upright-DRYDOCK backdrop, as this card has in Figma) and the
 * REAL Snackbar component in the page layer, where Figma's card has the vector snackbar (3372:8601, 541×63 at
 * (40, 421): cheese icon, "Snack time! This is a snackbar", an Action, the ×) — Tej's note on the card: "change to
 * real component". Motion, per his comment ("going up bouncy animation"): the snackbar rises from below the card
 * with a bounce, holds, drops away, and comes back; pressing its × drops it early. Its Action and × keep the real
 * component's hover states. Reduced motion: it just sits there. Only runs while on screen.
 */
const AT = {left: 40, top: 421, w: 541} // card units, from Figma
const NATURAL_W = 600 // the Snackbar's own width in px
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
                {/* the real component, scaled from its 600px into Figma's 541 card units */}
                <div className="absolute origin-top-left" style={{left: cu(AT.left), top: cu(AT.top), width: NATURAL_W, transform: `scale(calc(var(--sn) * ${AT.w / NATURAL_W}))`}}>
                    <div
                        style={{
                            transform: shown ? 'translateY(0)' : 'translateY(150px)',
                            transition: still ? 'none' : shown ? `transform ${RISE_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1)` : `transform ${DROP_MS}ms cubic-bezier(0.4, 0, 1, 1)`,
                        }}
                    >
                        <Snackbar icon={CheeseIcon} title="Snack time! This is a snackbar" action={{label: 'Action'}} onDismiss={dismiss} className="w-[600px]" />
                    </div>
                </div>
            </div>
        </ComponentsHero>
    )
}
