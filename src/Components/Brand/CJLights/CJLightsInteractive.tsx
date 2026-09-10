import {brandLight} from './CJLights'
import {type CSSProperties, useState} from 'react'
import {cn} from '../../../lib/cn'

/* ── hover-driven opacity + glow ─────────────────────────────────── */

const REST_OPACITY    = 0.8
const HOVER_OPACITIES = [1, 0.95, 0.9]                 // hovered, ±1, ±2

const REST_GLOW       = {opacity: 0.25, blur: 3}
const HOVER_GLOWS     = [
    {opacity: 0.8, blur: 7},                            // hovered
    {opacity: 0.55, blur: 5},                           // ±1
    {opacity: 0.4, blur: 4},                            // ±2
]

function getPillOpacity(i: number, hovered: number | null): number {
    if (hovered === null) return REST_OPACITY
    const dist = Math.abs(i - hovered)
    return dist < HOVER_OPACITIES.length ? HOVER_OPACITIES[dist] : REST_OPACITY
}

function getGlowStyle(i: number, hovered: number | null) {
    if (hovered === null) return {opacity: REST_GLOW.opacity, filter: `blur(${REST_GLOW.blur}px)`}
    const dist = Math.abs(i - hovered)
    const g = dist < HOVER_GLOWS.length ? HOVER_GLOWS[dist] : REST_GLOW
    return {opacity: g.opacity, filter: `blur(${g.blur}px)`}
}

const pills: {d: string; fill: string}[] = [
    {d: "M0 5.16288L0 11.8371C0 14.0631 1.87691 15.8677 4.19219 15.8677H4.80781C7.12309 15.8677 9 14.0631 9 11.8371V5.16288C9 2.93688 7.12309 1.13234 4.80781 1.13234H4.19219C1.87691 1.13234 0 2.93688 0 5.16288Z", fill: "#153E90"},
    {d: "M20 4.87646V12.1235C20 14.5406 21.8769 16.5 24.1922 16.5H24.8078C27.1231 16.5 29 14.5406 29 12.1235V4.87646C29 2.45941 27.1231 0.5 24.8078 0.5H24.1922C21.8769 0.5 20 2.45941 20 4.87646Z", fill: "#1256DD"},
    {d: "M40 4.64999V12.35C40 14.9181 41.8769 17 44.1922 17H44.8078C47.1231 17 49 14.9181 49 12.35V4.64999C49 2.08187 47.1231 0 44.8078 0H44.1922C41.8769 0 40 2.08187 40 4.64999Z", fill: "#0084FF"},
    {d: "M60 4.64999V12.35C60 14.9181 61.8769 17 64.1922 17H64.8078C67.1231 17 69 14.9181 69 12.35V4.64999C69 2.08187 67.1231 0 64.8078 0H64.1922C61.8769 0 60 2.08187 60 4.64999Z", fill: "#0084FF"},
    {d: "M80 4.87646V12.1235C80 14.5406 81.8769 16.5 84.1922 16.5H84.8078C87.1231 16.5 89 14.5406 89 12.1235V4.87646C89 2.45941 87.1231 0.5 84.8078 0.5H84.1922C81.8769 0.5 80 2.45941 80 4.87646Z", fill: "#1256DD"},
    {d: "M100 5.16288V11.8371C100 14.0631 101.877 15.8677 104.192 15.8677H104.808C107.123 15.8677 109 14.0631 109 11.8371V5.16288C109 2.93688 107.123 1.13234 104.808 1.13234H104.192C101.877 1.13234 100 2.93688 100 5.16288Z", fill: "#153E90"},
    {d: "M120 4.87646V12.1235C120 14.5406 121.877 16.5 124.192 16.5H124.808C127.123 16.5 129 14.5406 129 12.1235V4.87646C129 2.45941 127.123 0.5 124.808 0.5H124.192C121.877 0.5 120 2.45941 120 4.87646Z", fill: "#8A2B4D"},
    {d: "M140 4.64999V12.35C140 14.9181 141.877 17 144.192 17H144.808C147.123 17 149 14.9181 149 12.35V4.64999C149 2.08187 147.123 0 144.808 0H144.192C141.877 0 140 2.08187 140 4.64999Z", fill: "#FF317B"},
    {d: "M160 4.64999V12.35C160 14.9181 161.877 17 164.192 17H164.808C167.123 17 169 14.9181 169 12.35V4.64999C169 2.08187 167.123 0 164.808 0H164.192C161.877 0 160 2.08187 160 4.64999Z", fill: "#FF317B"},
    {d: "M180 4.87646V12.1235C180 14.5406 181.877 16.5 184.192 16.5H184.808C187.123 16.5 189 14.5406 189 12.1235V4.87646C189 2.45941 187.123 0.5 184.808 0.5H184.192C181.877 0.5 180 2.45941 180 4.87646Z", fill: "#8A2B4D"},
    {d: "M200 5.21617V11.7838C200 13.9743 201.877 15.75 204.192 15.75H204.808C207.123 15.75 209 13.9743 209 11.7838V5.21617C209 3.02571 207.123 1.25 204.808 1.25H204.192C201.877 1.25 200 3.02571 200 5.21617Z", fill: "#FA9551"},
    {d: "M220 5.16288V11.8371C220 14.0631 221.877 15.8677 224.192 15.8677H224.808C227.123 15.8677 229 14.0631 229 11.8371V5.16288C229 2.93688 227.123 1.13234 224.808 1.13234H224.192C221.877 1.13234 220 2.93688 220 5.16288Z", fill: "#FDB022"},
    {d: "M240 5.16288V11.8371C240 14.0631 241.877 15.8677 244.192 15.8677H244.808C247.123 15.8677 249 14.0631 249 11.8371V5.16288C249 2.93688 247.123 1.13234 244.808 1.13234H244.192C241.877 1.13234 240 2.93688 240 5.16288Z", fill: "#365637"},
    {d: "M260 4.87646V12.1235C260 14.5406 261.877 16.5 264.192 16.5H264.808C267.123 16.5 269 14.5406 269 12.1235V4.87646C269 2.45941 267.123 0.5 264.808 0.5H264.192C261.877 0.5 260 2.45941 260 4.87646Z", fill: "#2D8D30"},
    {d: "M280 4.64999V12.35C280 14.9181 281.877 17 284.192 17H284.808C287.123 17 289 14.9181 289 12.35V4.64999C289 2.08187 287.123 0 284.808 0H284.192C281.877 0 280 2.08187 280 4.64999Z", fill: "#19FF20"},
    {d: "M300 4.64999V12.35C300 14.9181 301.877 17 304.192 17H304.808C307.123 17 309 14.9181 309 12.35V4.64999C309 2.08187 307.123 0 304.808 0H304.192C301.877 0 300 2.08187 300 4.64999Z", fill: "#19FF20"},
    {d: "M320 4.87646V12.1235C320 14.5406 321.877 16.5 324.192 16.5H324.808C327.123 16.5 329 14.5406 329 12.1235V4.87646C329 2.45941 327.123 0.5 324.808 0.5H324.192C321.877 0.5 320 2.45941 320 4.87646Z", fill: "#2D8D30"},
    {d: "M340 5.16288V11.8371C340 14.0631 341.877 15.8677 344.192 15.8677H344.808C347.123 15.8677 349 14.0631 349 11.8371V5.16288C349 2.93688 347.123 1.13234 344.808 1.13234H344.192C341.877 1.13234 340 2.93688 340 5.16288Z", fill: "#365637"},
]

/* ── hover displacement (SVG user units) ─────────────────────────── */

const MAX_LIFT = 8                                      // peak displacement
const WEIGHTS = [0.75, 0.5, 0.25]                       // hovered, ±1, ±2

function getLift(i: number, hovered: number | null): number {
    if (hovered === null) return 0
    const dist = Math.abs(i - hovered)
    if (dist < WEIGHTS.length) return -(MAX_LIFT * WEIGHTS[dist])
    return 0
}

/* ── component ───────────────────────────────────────────────────── */

type CJLightsInteractiveProps = {
    /** Override the 18 pill colors (any CSS color, tokens included). Default: the CombJelly spectrum. */
    fills?: readonly string[]
    className?: string
    style?: CSSProperties
}

export const CJLightsInteractive = ({className, style, fills}: CJLightsInteractiveProps) => {
    const [hovered, setHovered] = useState<number | null>(null)

    return (
        <div className={cn(className)} style={style}>
            <svg
                viewBox="-12 -12 373 49"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{width: '100%', height: 'auto', overflow: 'visible'}}
                onMouseLeave={() => setHovered(null)}
            >
                <g transform="translate(0, 8)">
                    {pills.map((pill, i) => (
                        <g
                            key={i}
                            style={{
                                transform: `translateY(${getLift(i, hovered)}px)`,
                                transition: 'transform 250ms cubic-bezier(0.33, 1, 0.68, 1)',
                                cursor: 'default',
                            }}
                            onMouseEnter={() => setHovered(i)}
                        >
                            <path
                                className="cj-glow"
                                d={pill.d}
                                fill={pill.fill}
                                style={{
                                    fill: fills?.[i] ?? brandLight(i, pill.fill),
                                    ...getGlowStyle(i, hovered),
                                    transition: 'all 250ms cubic-bezier(0.33, 1, 0.68, 1)',
                                }}
                            />
                            <path
                                d={pill.d}
                                fill={pill.fill}
                                style={{
                                    fill: fills?.[i] ?? brandLight(i, pill.fill),
                                    opacity: getPillOpacity(i, hovered),
                                    transition: 'opacity 250ms cubic-bezier(0.33, 1, 0.68, 1)',
                                }}
                            />
                        </g>
                    ))}
                </g>
            </svg>
        </div>
    )
}

CJLightsInteractive.displayName = 'CJLightsInteractive'
