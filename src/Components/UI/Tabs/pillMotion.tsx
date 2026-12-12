import {Component, type ReactNode} from 'react'
import {cn} from '../../../lib/cn'
import {type TabValue, useActiveTabValue} from './Tabs'

/**
 * The Pill Tab Bar's motion (Tej, 2026-12-10: "improve both vastly", the bar's smoothness and its animation).
 *
 * ONE pill moves. The active fill is not painted by the tabs but by an indicator in the tray, and on a change of tab
 * it slides and stretches from the old tab to the new one while the tabs between glide to their new places and the
 * tray grows or shrinks to its new width; the new label fades in as the pill arrives, the old one fades out where it
 * was.
 *
 * ★ Nothing animates layout. The bar takes its new layout at once (the new label open, the old one shut) and every
 * piece is played from where it WAS drawn to where it now is (FLIP) with `transform` and `opacity` only, through the
 * Web Animations API, so the browser runs the motion off the main thread: a page that renders under a change of tab
 * (a router swapping the page, the usual reason to change tab) can't stall it. It used to animate
 * `grid-template-columns`, padding, margins and widths, a layout every frame on the main thread, and any work there
 * froze the bar mid-move.
 *
 * Shapes that change length can't be one scaled box: scaling a pill squashes its round ends. So, only while it moves:
 * - the pill is three pieces, two half discs and a bar between, each moved or stretched by a transform, painted
 *   opaque with the fill's alpha on the group, so a see-through fill shows no seam where they meet;
 * - the tray is two copies of itself (its computed look, whatever a caller styled it with), each cut at a seam in
 *   its straight middle, the left one moving with the left end and the right one with the right end.
 * At rest both are plain again: the pill one rounded box, the tray the list's own background.
 *
 * Where the move starts is read BEFORE the change reaches the page (`getSnapshotBeforeUpdate`, which is why this is a
 * class) and from what is on screen, transforms included, so a second click mid-move carries on from where things
 * are. With reduced motion everything goes straight to its new place.
 *
 * ⚠️ What is on screen is SCALED when a box around the bar is (a Modal or Popover opening from 95 %), and the pill is
 * placed in the list's own, unscaled pixels: so every distance read on screen is divided by the list's scale (`local`).
 * Applied as it was read, the pill came out about 5 % short and off its tab until the tab changed (2026-12-11).
 */

/** What a move covers on the list itself (its look goes to the tray copies), put back at rest. */
const LIST_PAINT = ["background-color", "box-shadow", "backdrop-filter", "-webkit-backdrop-filter", "outline-color", "border-color"]
/** What the move covers each with while it runs (the rest are `transparent`). */
const COVERED_WITH: Record<string, string> = {"box-shadow": "none", "backdrop-filter": "none", "-webkit-backdrop-filter": "none"}

/** The move: a spring, damping 0.8 (a 1.5 % overshoot, so it settles rather than stops). */
const DURATION = 460
/** The new label: in once the pill is most of the way there. The old label: out before the pill has left it. */
const LABEL_IN = {delay: 110, duration: 250}
const LABEL_OUT = 120
const LABEL_SLIDE = 6
/** A stand-in curve for browsers without `linear()` (Safari before 17.2). */
const FALLBACK_EASING = "cubic-bezier(0.2, 0, 0, 1)"
const EASE_OUT = "cubic-bezier(0.2, 0, 0, 1)"
/** Room in a tray copy's cut for its shadow (Mist Shadow md reaches ~35px). */
const SHADOW_ROOM = 48
/** The pill's middle piece is this wide and scaled to length. */
const BAR = 100

/** A damped spring sampled into a CSS `linear()` curve. */
function springEasing(damping = 0.8, samples = 48): string {
    // Settled (the envelope under 0.2 %) at the end of the duration.
    const omega = 6.2 / damping
    const wd = omega * Math.sqrt(1 - damping * damping)
    const points: string[] = []
    for (let i = 0; i <= samples; i++) {
        const t = i / samples
        const x = i === samples ? 1 : 1 - Math.exp(-damping * omega * t) * (Math.cos(wd * t) + ((damping * omega) / wd) * Math.sin(wd * t))
        points.push(x.toFixed(4))
    }
    return `linear(${points.join(", ")})`
}

let easing: string | null = null
function pillEasing(): string {
    if (easing == null) easing = typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)") ? springEasing() : FALLBACK_EASING
    return easing
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/** Left and right edges on screen (transforms included). */
type Span = {left: number; right: number}
const spanOf = (el: Element): Span => {
    const r = el.getBoundingClientRect()
    return {left: r.left, right: r.right}
}

type Snapshot = {
    tabs: {el: HTMLElement; span: Span; icon: Span | null}[]
    /** The pill and the tray as drawn. */
    pill: Span | null
    tray: Span
    /** The tab that was active: its label as drawn and its ink, for the copy that fades out where it was. */
    oldActive: {el: HTMLElement; top: number; label: DOMRect | null; labelEl: HTMLElement | null; color: string} | null
}

const tabsOf = (list: HTMLElement) => Array.from(list.querySelectorAll<HTMLElement>(":scope > [role=tab], :scope > * > [role=tab]"))
const iconOf = (tab: HTMLElement) => tab.querySelector<HTMLElement | SVGElement>("[data-pill-icon]")
const labelOf = (tab: HTMLElement) => tab.querySelector<HTMLElement>("[data-pill-label]")
const activeOf = (list: HTMLElement) => list.querySelector<HTMLElement>(":scope > [role=tab][data-active], :scope > * > [role=tab][data-active]")

type Run = (el: Element, keyframes: Keyframe[], options?: KeyframeAnimationOptions) => Animation
/** Screen → the list's own pixels: points (`x`, `y`) and lengths across (`w`) and down (`h`). */
type Local = {x: (x: number) => number; y: (y: number) => number; w: (w: number) => number; h: (h: number) => number}

/** How much a box is scaled on screen (a transform on it or around it): drawn size over laid-out size. 1 when it isn't. */
function scaleOf(drawn: number, laidOut: number): number {
    // Within half a pixel is no scale at all (layout rounds), so a bar that isn't scaled is placed exactly as it was.
    return laidOut > 0 && Math.abs(drawn - laidOut) >= 0.5 ? drawn / laidOut : 1
}

type Props = {
    active: TabValue | null
    /** Labels show on the active tab only: the new one fades in, the old one fades out. */
    labelsActive: boolean
    generic: boolean
    /** The pill's own look (fill, border) when a bar's design calls for one; the brand or generic fill otherwise. */
    pillClassName?: string
    children: ReactNode
}

class PillMotion extends Component<Props> {
    private indicator: HTMLSpanElement | null = null
    private rest: HTMLSpanElement | null = null
    private pieces: HTMLSpanElement | null = null
    private capL: HTMLSpanElement | null = null
    private bar: HTMLSpanElement | null = null
    private capR: HTMLSpanElement | null = null
    private trayL: HTMLSpanElement | null = null
    private trayR: HTMLSpanElement | null = null
    private running: Animation[] = []
    private ghosts: HTMLElement[] = []
    private observer: ResizeObserver | null = null
    /** Mid-move: the pill is in pieces (and the tray in halves, if its width changes). */
    private moving = false
    /**
     * The list's own inline paint, kept while a move covers it and put back after. ⚠️ Put back, never removed: the
     * bar sets its own `fill` inline (PillTabBar's `style`), and clearing `background-color` at rest wiped it, so a
     * bar with `fill` lost its tray from the first render (Fleet's Set Up and Help, 0.7.2; fixed 2026-12-10).
     */
    private listPaint: Map<string, [string, string]> | null = null

    /**
     * The tab list is the indicator's parent. (Not a ref handed down from the bar: a parent's ref is attached after its
     * children have mounted, so at mount it was still empty and the pill never found its tab.)
     */
    private get list(): HTMLElement | null {
        return this.indicator?.parentElement ?? null
    }

    /** Screen coordinates → coordinates inside the list, where its absolutely placed children are measured from. */
    private local(list: HTMLElement): Local {
        const r = list.getBoundingClientRect()
        const style = getComputedStyle(list)
        const sx = scaleOf(r.width, parseFloat(style.width))
        const sy = scaleOf(r.height, parseFloat(style.height))
        const dx = list.clientLeft - list.scrollLeft
        const dy = list.clientTop - list.scrollTop
        return {x: (x) => (x - r.left) / sx - dx, y: (y) => (y - r.top) / sy - dy, w: (w) => w / sx, h: (h) => h / sy}
    }

    componentDidMount() {
        this.place()
        const list = this.list
        if (list && typeof ResizeObserver !== "undefined") {
            // Fonts arriving, a resized window, a label that changes: the pill keeps to its tab, without a move.
            this.observer = new ResizeObserver(() => { if (!this.moving) this.place() })
            this.observer.observe(list)
            for (const tab of tabsOf(list)) this.observer.observe(tab)
        }
    }

    componentWillUnmount() {
        this.observer?.disconnect()
        this.stop()
    }

    getSnapshotBeforeUpdate(prev: Props): Snapshot | null {
        const list = this.list
        if (!list || prev.active === this.props.active || prev.active == null || reducedMotion()) return null
        const tabs = tabsOf(list).map((el) => {
            const icon = iconOf(el)
            return {el, span: spanOf(el), icon: icon ? spanOf(icon) : null}
        })
        const was = tabs.find((t) => t.el.hasAttribute("data-active"))
        let pill: Span | null = null
        let tray = spanOf(list)
        if (this.moving && this.capL && this.capR && this.pieces?.style.visibility === "visible") pill = {left: spanOf(this.capL).left, right: spanOf(this.capR).right}
        else if (this.rest?.dataset.placed) pill = spanOf(this.rest)
        const halfL = this.trayL?.firstElementChild
        const halfR = this.trayR?.firstElementChild
        if (this.moving && halfL && halfR && this.trayL?.style.visibility === "visible") tray = {left: spanOf(halfL).left, right: spanOf(halfR).right}
        // Never placed (nothing has laid it out yet): start from the tab that was active.
        if (!pill && was) pill = was.span
        const labelEl = was ? labelOf(was.el) : null
        return {
            tabs,
            pill,
            tray,
            oldActive: was ? {el: was.el, top: was.el.getBoundingClientRect().top, label: labelEl?.getBoundingClientRect() ?? null, labelEl, color: getComputedStyle(was.el).color} : null,
        }
    }

    componentDidUpdate(prev: Props, _state: unknown, snap: Snapshot | null) {
        if (prev.active === this.props.active) return
        if (snap) this.play(snap)
        else this.place()
    }

    /** The pill, at rest, on the active tab. Returns where, in the list. */
    private place(): {left: number; top: number; width: number; height: number} | null {
        const list = this.list
        const rest = this.rest
        if (!list || !rest) return null
        const tab = activeOf(list)
        if (!tab) {
            rest.style.opacity = "0"
            return null
        }
        const at = this.local(list)
        const r = tab.getBoundingClientRect()
        const box = {left: at.x(r.left), top: at.y(r.top), width: at.w(r.width), height: at.h(r.height)}
        rest.style.width = `${box.width}px`
        rest.style.height = `${box.height}px`
        rest.style.transform = `translate(${box.left}px, ${box.top}px)`
        rest.style.opacity = "1"
        rest.dataset.placed = "1"
        return box
    }

    private stop() {
        for (const a of this.running) a.cancel()
        this.running = []
        for (const g of this.ghosts) g.remove()
        this.ghosts = []
        this.moving = false
        if (this.pieces) this.pieces.style.visibility = "hidden"
        if (this.rest) this.rest.style.visibility = ""
        // Hidden AND sizeless: a hidden box still counts toward what can be scrolled to.
        for (const half of [this.trayL, this.trayR]) {
            if (!half) continue
            half.style.visibility = "hidden"
            half.style.clipPath = ""
            const inner = half.firstElementChild as HTMLElement | null
            if (inner) inner.style.width = "0px"
        }
        // The list paints its own tray again: exactly what it had inline before the move, which may be its `fill`.
        const list = this.list
        if (list && this.listPaint) {
            for (const [p, [value, priority]] of this.listPaint) {
                // Only what the move itself wrote: a `fill` React changed mid-move is already the new one.
                if (list.style.getPropertyValue(p) !== (COVERED_WITH[p] ?? "transparent")) continue
                if (value) list.style.setProperty(p, value, priority)
                else list.style.removeProperty(p)
            }
        }
        this.listPaint = null
    }

    /** Everything goes back to rest when this animation ends, unless a newer move has taken over. */
    private finishWith(last: Animation) {
        this.moving = true
        last.onfinish = () => {
            if (this.running.includes(last)) this.stop()
        }
    }

    private play(snap: Snapshot) {
        const list = this.list
        if (!list) return
        // Back to the plain layout first: what is measured next is where everything ends up.
        this.stop()
        const to = this.place()
        // Measure everything before anything moves: a running transform would be read as part of a box.
        const tabs = tabsOf(list).map((el) => {
            const icon = iconOf(el)
            return {el, span: spanOf(el), icon, iconSpan: icon ? spanOf(icon) : null}
        })
        const trayNow = spanOf(list)
        const at = this.local(list)
        const now = tabs.find((t) => t.el.hasAttribute("data-active")) ?? null
        const timing: KeyframeAnimationOptions = {duration: DURATION, easing: pillEasing()}
        const run: Run = (el, keyframes, options = timing) => {
            const animation = el.animate(keyframes, options)
            this.running.push(animation)
            return animation
        }
        const before = (el: HTMLElement) => snap.tabs.find((t) => t.el === el)
        const goal = to ? {left: to.left, right: to.left + to.width} : null
        const from = snap.pill ? {left: at.x(snap.pill.left), right: at.x(snap.pill.right)} : null
        // Which way the pill travels, for the way the new label slides in.
        const direction = goal && from ? Math.sign(goal.left - from.left) || 1 : 1

        // Every tab glides from where it was drawn; an icon whose place inside its tab changed (the old and new
        // active tabs) moves inside it too.
        for (const tab of tabs) {
            const was = before(tab.el)
            if (!was) continue
            const dx = at.w(was.span.left - tab.span.left)
            if (Math.abs(dx) > 0.5) run(tab.el, [{transform: `translateX(${dx}px)`}, {transform: "none"}])
            if (tab.icon && tab.iconSpan && was.icon) {
                const inside = at.w(was.icon.left - was.span.left - (tab.iconSpan.left - tab.span.left))
                if (Math.abs(inside) > 0.5) run(tab.icon, [{transform: `translateX(${inside}px)`}, {transform: "none"}])
            }
        }

        if (this.props.labelsActive) this.playLabels(snap, tabs, now, direction, run, at)

        // The tray, in two halves, when its width changed (not for a bar that scrolls: its tray is its viewport).
        const trayMoved = Math.abs(snap.tray.left - trayNow.left) > 0.5 || Math.abs(snap.tray.right - trayNow.right) > 0.5
        if (trayMoved && getComputedStyle(list).overflowX === "visible") this.playTray(list, snap.tray, trayNow, at, run, timing)

        // The pill: three pieces from the old edges to the new, then one plain pill again.
        const {rest, pieces, capL, bar, capR} = this
        const pillMoved = goal && from && (Math.abs(from.left - goal.left) > 0.5 || Math.abs(from.right - goal.right) > 0.5)
        if (!to || !goal || !from || !pillMoved || !rest || !pieces || !capL || !bar || !capR) {
            // Rest again when the longest of what did move ends (not the old label's short fade).
            const end = (a: Animation) => Number(a.effect?.getComputedTiming().endTime ?? 0)
            const last = this.running.reduce<Animation | null>((longest, a) => (!longest || end(a) > end(longest) ? a : longest), null)
            if (last) this.finishWith(last)
            return
        }
        const h = to.height
        const half = h / 2
        const y = to.top
        // Opaque pieces, the fill's alpha on the group: no seam where they meet, whatever the fill. A border keeps its
        // own strength by carrying its alpha divided by the group's; the bar draws only its top and bottom edges.
        const look = getComputedStyle(rest)
        const {solid, alpha} = splitAlpha(look.backgroundColor)
        const edge = splitAlpha(look.borderTopColor)
        const width = parseFloat(look.borderTopWidth) || 0
        const line = width > 0 && look.borderTopStyle !== "none" ? `${width}px ${look.borderTopStyle} ${withAlpha(edge.solid, alpha > 0 ? Math.min(1, edge.alpha / alpha) : 0)}` : "none"
        for (const piece of [capL, bar, capR]) {
            piece.style.backgroundColor = solid
            piece.style.height = `${h}px`
            piece.style.borderTop = line
            piece.style.borderBottom = line
        }
        capL.style.borderLeft = line
        capR.style.borderRight = line
        capL.style.width = `${half}px`
        capR.style.width = `${half}px`
        pieces.style.opacity = String(alpha)
        pieces.style.visibility = "visible"
        rest.style.visibility = "hidden"
        const pose = (edge: Span) => ({
            l: `translate(${edge.left}px, ${y}px)`,
            r: `translate(${edge.right - half}px, ${y}px)`,
            // The bar overlaps each cap by half a pixel, which the group's single alpha hides.
            b: `translate(${edge.left + half - 0.5}px, ${y}px) scaleX(${Math.max(0, edge.right - edge.left - h + 1) / BAR})`,
        })
        const a = pose(from)
        const b = pose(goal)
        run(capL, [{transform: a.l}, {transform: b.l}], {...timing, fill: "forwards"})
        run(capR, [{transform: a.r}, {transform: b.r}], {...timing, fill: "forwards"})
        this.finishWith(run(bar, [{transform: a.b}, {transform: b.b}], {...timing, fill: "forwards"}))
    }

    /** The new label fades in as the pill reaches it; a copy of the old one fades out where it was. */
    private playLabels(snap: Snapshot, tabs: {el: HTMLElement; span: Span; iconSpan: Span | null}[], now: {el: HTMLElement} | null, direction: number, run: Run, at: Local) {
        // Sliding in the way the pill came.
        const label = now ? labelOf(now.el) : null
        if (label) run(label, [{opacity: 0, transform: `translateX(${-direction * LABEL_SLIDE}px)`}, {opacity: 1, transform: "none"}], {...LABEL_IN, easing: EASE_OUT, fill: "backwards"})
        // The old label is shut in the new layout; a copy fades out where it was drawn, riding with its icon.
        const old = snap.oldActive
        const oldTab = old ? tabs.find((t) => t.el === old.el) : undefined
        const was = old ? snap.tabs.find((t) => t.el === old.el) : undefined
        if (!old?.label || !old.labelEl || !oldTab || !was || oldTab.el === now?.el) return
        const ghost = (old.labelEl.firstElementChild ?? old.labelEl).cloneNode(true) as HTMLElement
        ghost.setAttribute("aria-hidden", "true")
        ghost.removeAttribute("class")
        // Placed inside the tab, which starts its move where it was: so, relative to where it was.
        Object.assign(ghost.style, {
            position: "absolute",
            left: `${at.w(old.label.left - was.span.left)}px`,
            top: `${at.h(old.label.top - old.top)}px`,
            width: `${at.w(old.label.width)}px`,
            height: `${at.h(old.label.height)}px`,
            color: old.color,
            pointerEvents: "none",
            overflow: "hidden",
        })
        old.el.appendChild(ghost)
        this.ghosts.push(ghost)
        const travel = oldTab.iconSpan && was.icon ? at.w(oldTab.iconSpan.left - oldTab.span.left - (was.icon.left - was.span.left)) : 0
        const fade = run(ghost, [{opacity: 1, transform: "none"}, {opacity: 0, transform: `translateX(${travel}px)`}], {duration: LABEL_OUT, easing: EASE_OUT, fill: "forwards"})
        fade.onfinish = () => ghost.remove()
    }

    /**
     * The tray from its old ends to its new ones: two copies of the list's own look, one for each end, each cut at a
     * seam in the straight part both share, while the list's own paint is off.
     *
     * ★ The cut is a `clip-path` on a box of no size, drawn in the list's coordinates, and each copy is only as long as
     * its side needs: so nothing here takes room in a layout. (Boxes wide enough to hold the shadow widened whatever
     * scrolls the bar, as on a phone, and the bar jumped back when they went.)
     */
    private playTray(list: HTMLElement, was: Span, now: Span, at: Local, run: Run, timing: KeyframeAnimationOptions) {
        const {trayL, trayR} = this
        const innerL = trayL?.firstElementChild as HTMLElement | null
        const innerR = trayR?.firstElementChild as HTMLElement | null
        if (!trayL || !trayR || !innerL || !innerR) return
        const look = getComputedStyle(list)
        const r = list.getBoundingClientRect()
        const height = at.h(r.height)
        const top = at.y(r.top)
        // In the list's coordinates: the old and new ends, and a seam in the straight middle of both.
        const oldL = at.x(was.left)
        const oldR = at.x(was.right)
        const newL = at.x(now.left)
        const newR = at.x(now.right)
        const seam = Math.round((Math.max(oldL, newL) + Math.min(oldR, newR)) / 2)
        // Too short to have a straight middle both share: the tray changes at once.
        if (seam - Math.max(oldL, newL) < height / 2 + 2 || Math.min(oldR, newR) - seam < height / 2 + 2) return
        // Long enough to reach past the seam wherever its end is, the spring's overshoot included.
        const reach = (d: number) => Math.abs(d) * 0.1 + 2 + height / 2
        const widthL = seam - Math.min(oldL, newL) + reach(newL - oldL)
        const widthR = Math.max(oldR, newR) - seam + reach(newR - oldR)
        for (const inner of [innerL, innerR]) {
            Object.assign(inner.style, {
                height: `${height}px`,
                top: `${top}px`,
                boxSizing: "border-box",
                backgroundColor: look.backgroundColor,
                boxShadow: look.boxShadow,
                backdropFilter: look.backdropFilter,
                borderRadius: look.borderTopLeftRadius,
                borderStyle: look.borderTopStyle,
                borderWidth: look.borderTopWidth,
                borderColor: look.borderTopColor,
                outlineStyle: look.outlineStyle,
                outlineWidth: look.outlineWidth,
                outlineColor: look.outlineColor,
                outlineOffset: look.outlineOffset,
            })
            inner.style.setProperty("-webkit-backdrop-filter", look.backdropFilter)
        }
        // Each copy sits where its new end is and plays from where the old end was.
        Object.assign(innerL.style, {left: `${newL}px`, width: `${widthL}px`})
        Object.assign(innerR.style, {left: `${newR - widthR}px`, width: `${widthR}px`})
        // Each side's cut: everything on its side of the seam, with room for the shadow above, below and beyond its end.
        const y0 = top - SHADOW_ROOM
        const y1 = top + height + SHADOW_ROOM
        const x0 = Math.min(oldL, newL) - reach(newL - oldL) - SHADOW_ROOM
        const x1 = Math.max(oldR, newR) + reach(newR - oldR) + SHADOW_ROOM
        trayL.style.clipPath = `polygon(${x0}px ${y0}px, ${seam}px ${y0}px, ${seam}px ${y1}px, ${x0}px ${y1}px)`
        trayR.style.clipPath = `polygon(${seam}px ${y0}px, ${x1}px ${y0}px, ${x1}px ${y1}px, ${seam}px ${y1}px)`
        // Keep the list's own inline paint (its `fill`) to put back at rest, then hand its look to the copies.
        this.listPaint ??= new Map(LIST_PAINT.map((p) => [p, [list.style.getPropertyValue(p), list.style.getPropertyPriority(p)]]))
        for (const p of ["background-color", "outline-color", "border-color"]) list.style.setProperty(p, "transparent")
        for (const p of ["box-shadow", "backdrop-filter", "-webkit-backdrop-filter"]) list.style.setProperty(p, "none")
        trayL.style.visibility = "visible"
        trayR.style.visibility = "visible"
        run(innerL, [{transform: `translateX(${oldL - newL}px)`}, {transform: "none"}], {...timing, fill: "forwards"})
        this.finishWith(run(innerR, [{transform: `translateX(${oldR - newR}px)`}, {transform: "none"}], {...timing, fill: "forwards"}))
    }

    render() {
        const {generic, pillClassName, children} = this.props
        return (
            <>
                {/* Behind the tabs (they come after it and are positioned), never read: the tab's own state carries the selection. */}
                <span ref={(el) => { this.indicator = el }} aria-hidden data-pill-indicator className="pointer-events-none absolute top-0 left-0">
                    <span ref={(el) => { this.trayL = el }} className="invisible absolute top-0 left-0">
                        <span className="absolute" />
                    </span>
                    <span ref={(el) => { this.trayR = el }} className="invisible absolute top-0 left-0">
                        <span className="absolute" />
                    </span>
                    <span
                        ref={(el) => { this.rest = el }}
                        className={cn("absolute top-0 left-0 rounded-pill opacity-0", generic ? "bg-surface-transparent-primary-25-inverted" : "bg-surface-transparent-primary-action-25", pillClassName)}
                    />
                    <span ref={(el) => { this.pieces = el }} className="invisible absolute top-0 left-0">
                        <span ref={(el) => { this.capL = el }} className="absolute top-0 left-0 rounded-l-pill" />
                        <span ref={(el) => { this.bar = el }} className="absolute top-0 left-0 w-[100px] origin-top-left" />
                        <span ref={(el) => { this.capR = el }} className="absolute top-0 left-0 rounded-r-pill" />
                    </span>
                </span>
                {children}
            </>
        )
    }
}

/** `rgba(r, g, b, a)` → an opaque colour and its alpha (anything else: as it is, opaque). */
function splitAlpha(color: string): {solid: string; alpha: number} {
    const parts = color.match(/rgba?\(([^)]+)\)/)?.[1]?.split(/[\s,/]+/).filter(Boolean).map(Number)
    if (!parts || parts.length < 3 || parts.some(Number.isNaN)) return {solid: color, alpha: 1}
    return {solid: `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`, alpha: parts[3] ?? 1}
}

/** `rgb(r, g, b)` at an alpha. */
function withAlpha(solid: string, alpha: number): string {
    const parts = solid.match(/rgba?\(([^)]+)\)/)?.[1]?.split(/[\s,/]+/).filter(Boolean)
    return parts && parts.length >= 3 ? `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})` : solid
}

/** The pill and its motion, inside a horizontal Pill Tab Bar's list. Reads the active tab from the bar. */
export function PillIndicator({labelsActive, generic, pillClassName, children}: Omit<Props, "active">) {
    const active = useActiveTabValue()
    return (
        <PillMotion active={active} labelsActive={labelsActive} generic={generic} pillClassName={pillClassName}>
            {children}
        </PillMotion>
    )
}
