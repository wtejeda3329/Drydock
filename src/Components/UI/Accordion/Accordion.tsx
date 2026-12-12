import {type CSSProperties, type MouseEvent, type ReactNode, useLayoutEffect, useRef, useState} from 'react'
import {Accordion as BaseAccordion} from '@base-ui/react/accordion'
import {PlusIcon} from '@phosphor-icons/react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {AccordionConnector} from './AccordionConnector'

/**
 * Accordion — mirrors the Figma `Accordion` set 1:1 (State × Size).
 *
 * Closed: a pill (label + icon) beside a circle button, separated by a 24px gap.
 * Hover:  both step up one surface elevation and the organic connector bridges the gap.
 * Open:   the pill becomes a card (corner-sm / md / xl per size) with body copy
 *         indented under the title; the + rotates into ×. Padding never changes.
 *
 * The pill radius at rest is the rendered radius (half the closed height), not
 * the 500px `corner-pill` token: a transition from 500px is invisible until the
 * last few pixels, so the corners would only appear to change once the panel
 * had finished expanding. Measuring keeps corners and height in lockstep.
 *
 * Sizes (Figma Small / Medium / Large): 48 / 70 / 124px minimum rows. The circle
 * always matches the pill's closed height, so when the title's line box makes
 * the pill taller (Large at normal density is 128) the circle grows with it.
 *
 * Semantics come from Base UI Accordion: the icon + title is an `<h3>` heading
 * wrapping a `<button aria-expanded aria-controls>`, the body is a labeled
 * `region`, and Enter / Space toggle it from the keyboard. The whole row stays
 * clickable and the circle is a purely visual echo of the trigger.
 */
interface AccordionProps {
    icon: Icon
    title: string
    children: ReactNode
    isOpen: boolean
    onToggle: () => void
    /** Base surface elevation (1–5). Hover uses the next elevation up. */
    elevation?: number
    /**
     * Which surface RAMP the rows sit on. `brand` (default) is
     * `surface-primary-elevation-*`; `neutral` is the generic
     * `surface-elevation-*`.
     *
     * ⚠️ There was no way to ask for the generic one — the elevation was a
     * step on a ramp the component had already chosen. A wall of branded
     * pills reads as decoration rather than as a list of questions, which is
     * what an FAQ wants, so products were re-pointing
     * `--dd-surface-primary-elevation-N` on a wrapper to change the
     * component's mind. That works only because the pill, its hover step and
     * the connector all resolve the same variables — and a product should
     * not be reaching into a component's tokens at all.
     */
    tint?: "brand" | "neutral"
    /**
     * The colour of the pill, the card it opens into and the circle, as a colour token name:
     * `surface-transparent-neutral-10` (Tej, 2026-10-31). Overrides `tint` and `elevation`. Hover lays a 10 % neutral
     * overlay over it instead of stepping up a ramp, so a translucent fill keeps taking on the page under it — the
     * neutral ramp is an opaque grey that reads as grey-on-blue on a tinted page.
     */
    fill?: string
    size?: 'sm' | 'md' | 'lg'
    /** Step down to a size that fits when the accordion itself is narrow (default true); `false` pins `size`. */
    responsive?: boolean
    /** Hold the hover state (for static exhibits of the three states). */
    forceHover?: boolean
    /** Hold the pressed state, as `forceHover` does the hover (a static exhibit). */
    forcePressed?: boolean
}

const sizeConfig = {
    sm: {
        paddingY: 'var(--dd-space-sm)',    // 12
        paddingX: 'var(--dd-space-md)',    // 16
        buttonSize: 48,
        iconSize: 20,
        plusSize: 20,
        titleClass: 'header-md-medium',    // 16
        bodyClass: 'body-sm',              // 14
        cardRadius: 'var(--dd-corner-sm)',
    },
    md: {
        paddingY: 'var(--dd-space-lg)',    // 20
        paddingX: 'var(--dd-space-4xl)',   // 36
        buttonSize: 70,
        iconSize: 28,
        plusSize: 28,
        titleClass: 'header-xl-medium',    // 20
        bodyClass: 'body-md',              // 16
        cardRadius: 'var(--dd-corner-md)',
    },
    lg: {
        paddingY: 'var(--dd-space-5xl)',   // 40
        paddingX: 'var(--dd-space-4xl)',   // 36
        buttonSize: 124,
        iconSize: 48,
        plusSize: 40,
        titleClass: 'header-4xl-medium',   // 32
        bodyClass: 'body-lg',             // 18
        cardRadius: 'var(--dd-corner-xl)',
    },
} as const

const ROW_GAP = 'var(--dd-space-xl)'        // 24 between pill and button
/** Hover over a `fill`: a 10 % neutral layer on top of it. */
const HOVER_OVERLAY = 'var(--dd-surface-transparent-primary-10-inverted)'
/** Held down over a `fill`: the next rung, 25 % (src/styles/base.css's pressed rule). */
const PRESS_OVERLAY = 'var(--dd-surface-transparent-primary-25-inverted)'

type Rgba = [number, number, number, number]

function parseColor(css: string): Rgba | null {
    const match = /rgba?\(([^)]+)\)/.exec(css)
    if (!match) return null
    const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    if (parts.length < 3 || parts.some(Number.isNaN)) return null
    return [parts[0], parts[1], parts[2], parts[3] ?? 1]
}

/** `top` laid over an opaque `under`. */
const over = (top: Rgba, under: Rgba): Rgba => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) as Rgba

/**
 * The solid colour a translucent `fill`, with the hover layer on it, makes over whatever is painted behind `el`: the
 * ancestors' backgrounds, from the first opaque one up. Tokens are read back through a probe so any CSS colour works.
 * Null when it can't tell (no opaque ancestor, a colour space it doesn't parse); the hover then stays translucent.
 */
function solidOver(el: HTMLElement | null, fill: string, layer: string = HOVER_OVERLAY): string | null {
    if (!el) return null
    const probe = document.createElement('span')
    el.appendChild(probe)
    const read = (css: string) => {
        probe.style.backgroundColor = css
        return parseColor(getComputedStyle(probe).backgroundColor)
    }
    const top = read(fill)
    const hover = read(layer)
    probe.remove()
    const behind: Rgba[] = []
    for (let node = el.parentElement; node; node = node.parentElement) {
        const colour = parseColor(getComputedStyle(node).backgroundColor)
        if (!colour || colour[3] === 0) continue
        behind.push(colour)
        if (colour[3] >= 1) break
    }
    const base = behind.pop()
    if (!top || !hover || !base || base[3] < 1) return null
    let page = base
    while (behind.length) page = over(behind.pop()!, page)
    const [r, g, b] = over(hover, over(top, page))
    return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`
}
const INNER_GAP = 'var(--dd-space-xs)'      // 8 between icon and title / body
/** Under this width an accordion drops to the small size: below it the title has no room left to read. */
const NARROW_WIDTH = 480
const ITEM = 'panel'

export function Accordion({
                              icon: IconComponent,
                              title,
                              children,
                              isOpen,
                              onToggle,
                              elevation = 2,
                              tint = "brand",
                              fill: fillToken,
                              size = 'lg',
                              responsive = true,
                              forceHover = false,
                              forcePressed = false,
                          }: AccordionProps) {
    const [pointerHovered, setHovered] = useState(false)
    const hovered = forceHover || pointerHovered
    // Held down (Tej, 2026-12-11: pressed states for everything): a pointer pressed on the row, or Space held on its
    // button. The JS twin of the `pressed:` variant, because the row's colours are computed here, not in classes.
    // Which held it: a blur ends a key's press only, since focus moving inside the row (a press on the title moves it to
    // the trigger) must not end a pointer's.
    const [pressedBy, setPressed] = useState<'pointer' | 'key' | null>(null)
    const pressed = forcePressed || pressedBy !== null
    const triggerRef = useRef<HTMLButtonElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)
    const itemRef = useRef<HTMLDivElement>(null)
    const rowRef = useRef<HTMLDivElement>(null)
    // The requested size is a ceiling, not a promise: an accordion in a narrow column steps down to the size that
    // actually fits, so a phone gets the small one without the page having to know (Tej 2026-09-14). `responsive={false}`
    // pins it. Measured off the element, not the viewport, so it holds in a sidebar or a split too.
    const [narrow, setNarrow] = useState(false)
    useLayoutEffect(() => {
        const el = rowRef.current
        if (!el || !responsive || typeof ResizeObserver === 'undefined') return
        const ro = new ResizeObserver(([entry]) => setNarrow((entry?.contentRect.width ?? 0) < NARROW_WIDTH))
        ro.observe(el)
        return () => ro.disconnect()
    }, [responsive])
    const s = sizeConfig[responsive && narrow && size !== 'sm' ? 'sm' : size]
    // The pill's closed height: it sizes the circle and gives the pill's rendered
    // corner radius (see note above). Derived from the title row + padding rather
    // than the card's live height, so it stays put while the card animates and
    // the close transition has one target. Measured while open too: the title and
    // the padding are the same open or closed, and an accordion that stepped down a
    // size while open kept the old size's height (a 16px title in a ~100px band)
    // until it was closed and opened again.
    const [closedHeight, setClosedHeight] = useState<number>(s.buttonSize)

    useLayoutEffect(() => {
        const item = itemRef.current
        const trigger = triggerRef.current
        if (!item || !trigger) return
        // ⚠️ Measure the TRIGGER (the title's own content), never the header.
        // The header's min-height is set FROM closedHeight, so measuring it
        // was a ratchet: the height could grow but never shrink. One tall
        // moment — a title wrapping a word per line while the page was still
        // laying out at zero width — left every row a giant oval on a phone
        // (Fleet's Help, 2026-10-31).
        const measure = () => {
            const cs = getComputedStyle(item)
            setClosedHeight(Math.max(s.buttonSize, trigger.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)))
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(item)
        observer.observe(trigger)
        return () => observer.disconnect()
    }, [s.buttonSize])

    // Hover steps up one elevation (Figma). Elevation 5 has nowhere to go, so it
    // takes the same overlay the transparent-primary-action-10 token would lay over it: a 10% tint of primary-action.
    // (Mixing the alpha token itself 50/50 with the surface came out far darker than a one-step hover.)
    const ramp = tint === "neutral" ? "surface-elevation" : "surface-primary-elevation"
    const custom = fillToken ? `var(--dd-${fillToken})` : null
    const bg = custom ?? `var(--dd-${ramp}-${elevation})`
    const hoverBg = custom
        ? HOVER_OVERLAY
        : elevation < 5
            ? `var(--dd-${ramp}-${elevation + 1})`
            : `color-mix(in srgb, var(--dd-primary-action) 10%, ${bg})`
    // Held, one rung past hover: two elevations up; past elevation 5, the 10 % primary-action tint and then 25 %.
    const pressBg = custom
        ? PRESS_OVERLAY
        : elevation < 4
            ? `var(--dd-${ramp}-${elevation + 2})`
            : `color-mix(in srgb, var(--dd-primary-action) ${elevation < 5 ? 10 : 25}%, var(--dd-${ramp}-5))`
    const lit = (hovered || pressed) && !isOpen
    // The connector joins the pill and the circle whenever they are lit: hovered, or held by a key or a touch.
    const showConnector = lit
    const litBg = pressed ? pressBg : hoverBg
    const litOverlay = pressed ? PRESS_OVERLAY : HOVER_OVERLAY
    // ⚠️ A translucent `fill` and the connector. The connector sits BEHIND the pill and the circle, overlapping both:
    // opaque, the overlap is hidden; translucent, it shows through as lenses at each end, and masking it out instead
    // leaves anti-aliased hairlines wherever two translucent edges meet (both tried, 2026-10-31). So while hovered the
    // three shapes are painted SOLID, in the colour the fill and the hover layer make over the page behind the
    // accordion: the same pixels, and solid shapes overlap without a seam. At rest the fill stays translucent and keeps
    // taking on whatever is behind it. The connector keeps the last solid colour so it fades out clean.
    const [solidHover, setSolidHover] = useState<string | null>(null)
    useLayoutEffect(() => {
        if (!custom || !lit) return
        const measure = () => setSolidHover(solidOver(rowRef.current, custom, litOverlay))
        measure()
    }, [custom, lit, litOverlay])
    const solid = custom && lit ? solidHover : null
    const surface: CSSProperties = solid
        ? {background: solid}
        : custom
            ? {backgroundColor: custom, backgroundImage: lit ? `linear-gradient(${litOverlay}, ${litOverlay})` : 'none'}
            : {background: lit ? litBg : bg}
    const connectorFill = custom && solidHover ? solidHover : bg
    const connectorHover = custom && solidHover ? undefined : litBg
    // ⚠️ The circle is CAPPED at its size's own button. It was sized to the
    // pill's closed height, so a question that ran to two lines grew the pill
    // AND ballooned the circle beside it, and that row bulged out of an even
    // list. Capped, a long question leaves a taller pill next to an ordinary
    // circle — which reads as a long question rather than as a mistake.
    const btn = `${Math.min(closedHeight, s.buttonSize)}px`
    const pillRadius = `${closedHeight / 2}px`
    const circleRadius = pillRadius

    // The whole row toggles, as it always has. Clicks that land on the trigger
    // are already handled by Base UI, so skip them to avoid a double toggle.
    // A click in the open answer is the reader's, never a toggle: selecting its
    // text, or pressing a link or a button an app put in it, used to fold it
    // shut. So is the click that ends a drag which selected text, wherever it
    // lets go.
    const handleRowClick = (event: MouseEvent<HTMLDivElement>) => {
        const target = event.target as Node
        if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return
        if (getSelection()?.isCollapsed === false) return
        onToggle()
    }

    return (
        <BaseAccordion.Root
            ref={rowRef}
            value={isOpen ? [ITEM] : []}
            onValueChange={onToggle}
            className="pressable relative flex items-start cursor-pointer select-auto"
            style={{gap: ROW_GAP}}
            // Hover is a pointer's that hovers: a finger's tap sends a mouse-enter too, which left the row lit after it.
            onPointerEnter={(event) => event.pointerType !== 'touch' && setHovered(true)}
            onPointerLeave={() => {
                setHovered(false)
                setPressed(null)
            }}
            onPointerDown={(event) => event.isPrimary && event.button === 0 && setPressed('pointer')}
            onPointerUp={() => setPressed(null)}
            onPointerCancel={() => setPressed(null)}
            onContextMenu={() => setPressed(null)}
            onKeyDown={(event) => event.key === ' ' && !event.repeat && setPressed('key')}
            onKeyUp={(event) => event.key === ' ' && setPressed(null)}
            onBlur={() => setPressed((by) => (by === 'key' ? null : by))}
            onClick={handleRowClick}
        >
            {/* Left: pill when closed, card when open */}
            <BaseAccordion.Item
                ref={itemRef}
                value={ITEM}
                className={`flex-1 min-w-0 overflow-hidden transition-all ${pressed ? 'duration-100' : 'duration-500'} ease-in-out relative z-10 flex flex-col`}
                style={{
                    ...surface,
                    borderRadius: isOpen ? s.cardRadius : pillRadius,
                    padding: `${s.paddingY} ${s.paddingX}`,
                    minHeight: s.buttonSize,
                    // ⚠️ PACKED TO THE TOP, not centred. Centring is right
                    // while the column holds only a title — a single line
                    // sits in the middle of the pill — and wrong the moment
                    // a panel joins it, because centring then re-centres the
                    // whole STACK and drags the title up with it. On a phone,
                    // opening a one-line question jumped its title 6px in a
                    // single frame while everything else eased over half a
                    // second, which reads as the row being shoved (Tej,
                    // 2026-09-22).
                    //
                    // The header below takes the closed content box as a
                    // minimum height instead, so it still centres its own
                    // line inside it: closed comes to the same pixel, and
                    // open leaves the title where it was.
                    justifyContent: 'flex-start',
                    gap: isOpen ? INNER_GAP : 0,
                }}
            >
                <BaseAccordion.Header
                    className="flex items-center shrink-0 relative min-w-0"
                    // The closed content box, so a one-line title centres
                    // inside exactly the space it used to centre inside.
                    style={{minHeight: `calc(${closedHeight}px - ${s.paddingY} - ${s.paddingY})`}}
                >
                    <BaseAccordion.Trigger
                        ref={triggerRef}
                        className="flex items-start min-w-0 max-w-full cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-ink"
                        style={{gap: INNER_GAP}}
                    >
                        {/* The icon sits on the title's FIRST line, in a box one title line tall: centred against a
                            two-line title it floated between the lines (Tej, 2026-10-31). */}
                        <span className={`${s.titleClass} flex h-[1lh] shrink-0 items-center`} aria-hidden>
                            <IconComponent
                                className="text-text-primary shrink-0"
                                weight="light"
                                style={{width: s.iconSize, height: s.iconSize}}
                            />
                        </span>
                        {/* The title wraps rather than truncating: a closed pill grows to hold it instead of cutting
                            it off, which is what a narrow screen mostly gets (Tej 2026-09-14). */}
                        <span className={`${s.titleClass} text-text-primary text-left text-balance`}>
                            {title}
                        </span>
                    </BaseAccordion.Trigger>
                </BaseAccordion.Header>

                {/* Base UI measures the panel into --accordion-panel-height; the
                    starting/ending styles animate it from and to 0. */}
                <BaseAccordion.Panel
                    ref={panelRef}
                    keepMounted
                    className="overflow-hidden relative h-(--accordion-panel-height) transition-[height,opacity] duration-500 ease-in-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0"
                >
                    {/* Body sits under the title, indented by the icon width + gap */}
                    {/* `tap-flash`: the row is `pressable`, which is inherited, so the app's own links and buttons in the
                        panel get the browser's tap flash back. */}
                    <div
                        className={`${s.bodyClass} text-text-secondary tap-flash`}
                        style={{paddingLeft: `calc(${s.iconSize}px + ${INNER_GAP})`}}
                    >
                        {children}
                    </div>
                </BaseAccordion.Panel>
            </BaseAccordion.Item>

            {/* Connector — centered in the gap, as tall as the button, only on hover while closed */}
            <AccordionConnector
                fill={connectorFill}
                hoverFill={connectorHover}
                showHover={showConnector}
                className="absolute pointer-events-none transition-all duration-500 ease-in-out z-0 hidden lg:block"
                style={{
                    right: `calc(${btn} + ${ROW_GAP} / 2)`,
                    top: `calc(${btn} / 2)`,
                    height: btn,
                    width: 'auto',
                    transform: `translate(50%, -50%) scale(${showConnector ? 1 : 0})`,
                    transformOrigin: 'center center',
                    opacity: showConnector ? 1 : 0,
                }}
            />

            {/* Right: circle when closed, rounded square when open — visual echo of the trigger */}
            <div
                aria-hidden
                className={`shrink-0 flex items-center justify-center transition-all ${pressed ? 'duration-100' : 'duration-500'} ease-in-out relative z-10 overflow-hidden`}
                style={{
                    ...surface,
                    width: btn,
                    height: btn,
                    borderRadius: isOpen ? s.cardRadius : circleRadius,
                }}
            >
                <PlusIcon
                    className="text-text-primary transition-transform duration-500 ease-in-out relative"
                    style={{
                        transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                        width: s.plusSize,
                        height: s.plusSize,
                    }}
                />
            </div>
        </BaseAccordion.Root>
    )
}
