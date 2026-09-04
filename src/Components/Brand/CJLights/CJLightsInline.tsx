import type {CSSProperties} from 'react'
import {cn} from '../../../lib/cn'

/* ── 6 uniform pills, single color via currentColor ──────────────── */

const COUNT   = 6
const STAGGER = 80
const SLIDE   = 500
const SPREAD  = (COUNT - 1) * STAGGER               // 400
const HOLD    = SPREAD                               // 400
const CYCLE   = SPREAD + 2 * SLIDE + HOLD            // 1800

const EASE_IN  = 'cubic-bezier(0.7, 0, 0.84, 0)'
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'

const PILL_W  = 4
const PILL_H  = 10
const GAP     = 3
const STEP    = PILL_W + GAP                         // 7
const SVG_W   = (COUNT - 1) * STEP + PILL_W          // 39
const SVG_H   = PILL_H                               // 10

const keyframes = Array.from({length: COUNT}, (_, i) => {
    const p = (ms: number) => (ms / CYCLE * 100).toFixed(2)
    const enterStart = i * STAGGER
    const enterEnd   = enterStart + SLIDE
    const exitStart  = enterEnd + HOLD
    const exitEnd    = exitStart + SLIDE

    const frames: string[] = []

    if (enterStart === 0) {
        frames.push(`0% { transform: translateX(50px); animation-timing-function: ${EASE_OUT}; }`)
    } else {
        frames.push(`0% { transform: translateX(50px); }`)
        frames.push(`${p(enterStart)}% { transform: translateX(50px); animation-timing-function: ${EASE_OUT}; }`)
    }

    frames.push(`${p(enterEnd)}% { transform: translateX(0); }`)
    frames.push(`${p(exitStart)}% { transform: translateX(0); animation-timing-function: ${EASE_IN}; }`)
    frames.push(`${p(exitEnd)}% { transform: translateX(-50px); }`)

    if (exitEnd < CYCLE) {
        frames.push(`100% { transform: translateX(-50px); }`)
    }

    return `@keyframes cj-inline-${i} { ${frames.join(' ')} }`
}).join('\n')


/* ── component ───────────────────────────────────────────────────── */

type CJLightsInlineProps = {
    className?: string
    style?: CSSProperties
}

export const CJLightsInline = ({className, style}: CJLightsInlineProps) => (
    <div className={cn("overflow-hidden inline-flex items-center", className)} style={style}>
        <style>{keyframes}</style>
        <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{overflow: 'visible', height: '100%', width: 'auto'}}
        >
            {Array.from({length: COUNT}, (_, i) => (
                <g
                    key={i}
                    style={{animation: `cj-inline-${i} ${CYCLE}ms infinite`}}
                >
                    <rect
                        x={i * STEP}
                        y={0}
                        width={PILL_W}
                        height={PILL_H}
                        rx={2}
                        fill="currentColor"
                    />
                </g>
            ))}
        </svg>
    </div>
)

CJLightsInline.displayName = 'CJLightsInline'
