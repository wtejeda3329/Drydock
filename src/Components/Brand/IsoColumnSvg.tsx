import {useState, useEffect} from 'react'
import {DRYDOCK_MARK_PATH} from './logoPaths'

interface Props {
    className?: string
    style?: React.CSSProperties
    bottomOffsetVh?: number
    topBarHeight?: number
}

// Original bottom vertex Y values from the SVG (viewBox 279x955)
const ORIGINAL_VB_HEIGHT = 955

// Side face: M45.6953 152.156 L47.2051 901.361 L47.3066 953.877 L2.95117 927.643 L0.501953 126.391 L45.6953 152.156 Z
const SIDE_TOP = 'M45.6953 152.156L'
const SIDE_BOTTOM_ORIG = { a: 901.361, b: 953.877, c: 927.643 }
const SIDE_FIXED = 'L0.501953 126.391L45.6953 152.156Z'

// Front face: M268 26.0271 L265.561 826.595 L47.8083 954.756 L47.7051 901.36 L46.1953 151.865 L221.688 52.2993 L268 26.0271 Z
const FRONT_TOP = 'M268 26.0271L'
const FRONT_BOTTOM_ORIG = { a: 826.595, b: 954.756, c: 901.36 }
const FRONT_FIXED = 'L46.1953 151.865L221.688 52.2993L268 26.0271Z'

function buildSidePath(delta: number) {
    const a = SIDE_BOTTOM_ORIG.a + delta
    const b = SIDE_BOTTOM_ORIG.b + delta
    const c = SIDE_BOTTOM_ORIG.c + delta
    return `${SIDE_TOP}47.2051 ${a}L47.3066 ${b}L2.95117 ${c}${SIDE_FIXED}`
}

function buildFrontPath(delta: number) {
    const a = FRONT_BOTTOM_ORIG.a + delta
    const b = FRONT_BOTTOM_ORIG.b + delta
    const c = FRONT_BOTTOM_ORIG.c + delta
    return `${FRONT_TOP}265.561 ${a}L47.8083 ${b}L47.7051 ${c}${FRONT_FIXED}`
}

// Top face — fixed, never changes
const TOP_FACE = "M268 26.0271L221.688 52.2993L46.1958 151.865L0 125.529L221.791 0L268 26.0271Z"

// Logo icon — fixed
const LOGO_ICON = DRYDOCK_MARK_PATH

export function IsoColumnSvg({ className, style, bottomOffsetVh = 10, topBarHeight = 56 }: Props) {
    const [delta, setDelta] = useState(0)

    useEffect(() => {
        function calc() {
            const availableHeight = window.innerHeight * (1 - bottomOffsetVh / 100) - topBarHeight
            // Convert pixel height to SVG units: rendered width is determined by CSS (268px)
            // but we need the ratio. The SVG viewBox width is 279.
            // At 268px rendered width, 1 SVG unit = 268/279 px
            // So desired SVG height = availableHeight / (268/279) = availableHeight * 279/268
            const desiredSvgH = availableHeight * (279 / 268)
            setDelta(desiredSvgH - ORIGINAL_VB_HEIGHT)
        }
        calc()
        window.addEventListener('resize', calc)
        return () => window.removeEventListener('resize', calc)
    }, [bottomOffsetVh, topBarHeight])

    // Never below the traced height — a zero-height frame (docs iframes measuring) would yield a negative viewBox.
    const vbHeight = Math.max(ORIGINAL_VB_HEIGHT, ORIGINAL_VB_HEIGHT + delta)

    return (
        <svg className={className} style={style} viewBox={`0 0 279 ${vbHeight}`} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d={TOP_FACE} style={{fill: "var(--dd-surface-primary-elevation-3)"}}/>
            <path d={buildSidePath(delta)} style={{fill: "var(--dd-surface-primary-elevation-1)"}} stroke="var(--dd-surface-primary-elevation-4)"/>
            <path d={buildFrontPath(delta)} style={{fill: "var(--dd-surface-primary-elevation-2)"}}/>
            <path d={LOGO_ICON} style={{fill: "var(--dd-primary-action)"}}/>
        </svg>
    )
}
