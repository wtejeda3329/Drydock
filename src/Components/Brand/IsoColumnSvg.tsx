import {useState, useEffect} from 'react'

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
const LOGO_ICON = "M248.566 152.928V139.134C248.566 138.365 248.16 137.653 247.498 137.269L187.353 102.272C186.697 101.89 185.888 101.89 185.231 102.272L65.5046 171.537C64.9336 171.867 64.5445 172.447 64.4536 173.107C64.4365 173.224 64.4337 173.342 64.4365 173.457V225.35C64.4365 226.102 64.8257 226.802 65.4648 227.192L125.127 263.65C125.476 263.888 125.891 264.014 126.314 264.014H150.587C151.05 264.014 151.479 263.862 151.828 263.604L247.506 207.498C248.163 207.114 248.566 206.405 248.566 205.636V153.006C248.566 152.98 248.563 152.951 248.563 152.925L248.566 152.928ZM68.6974 177.187C69.2059 177.491 69.7882 177.841 70.4586 178.243L82.7301 185.601C89.4397 189.624 97.5184 194.468 104.825 198.849L68.6974 221.206V177.187ZM108.969 201.332C116.062 205.584 121.902 209.088 124.186 210.457V258.043L70.4189 225.189L108.966 201.335L108.969 201.332ZM128.444 211.384H148.457V259.71H128.444V211.384ZM152.718 210.471L173.579 198.233L200.568 182.401L203.278 180.811L242.811 205.277L152.715 258.109V210.471H152.718ZM207.471 178.355L233.079 163.333L244.311 156.745V201.154L207.471 178.355ZM244.305 141.025V151.123C244.305 151.519 244.098 151.886 243.76 152.087L234.411 157.571L150.442 206.812C150.101 206.979 149.729 207.074 149.351 207.076H127.572C127.132 207.074 126.703 206.953 126.322 206.729L112.389 198.373L96.0584 188.582C95.8141 188.436 95.8112 188.08 96.0555 187.931L114.778 176.464C114.895 176.392 115.042 176.39 115.162 176.461L137.242 189.317C137.571 189.509 137.938 189.604 138.304 189.604C138.671 189.604 139.026 189.512 139.35 189.328L211.822 148.124C212.487 147.746 212.902 147.037 212.908 146.268C212.913 145.496 212.513 144.781 211.854 144.391L191.072 132.101C190.827 131.957 190.822 131.602 191.063 131.449L209.036 120.086C209.152 120.011 209.303 120.009 209.422 120.08L243.751 140.055C244.095 140.256 244.308 140.626 244.308 141.025H244.305ZM186.135 134.503C186.308 134.399 186.524 134.402 186.697 134.503L205.658 145.714C206.03 145.935 206.025 146.477 205.65 146.693L138.591 184.817C138.421 184.915 138.21 184.915 138.04 184.815L120.025 174.326C119.653 174.111 119.653 173.569 120.025 173.351L186.138 134.5L186.135 134.503ZM71.8704 172.817L185.515 107.064C185.993 106.789 186.581 106.789 187.058 107.064L204.499 117.214C204.746 117.357 204.752 117.713 204.511 117.865L185.317 130L113.866 171.988C113.866 171.988 113.846 172.002 113.835 172.011L91.556 185.652C91.4367 185.724 91.289 185.727 91.1697 185.652L71.8534 174.071C71.3847 173.781 71.3904 173.09 71.8704 172.814V172.817Z"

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
