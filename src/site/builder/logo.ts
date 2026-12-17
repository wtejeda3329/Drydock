/**
 * The uploaded brand mark, made a Drydock mark: every fill and stroke becomes `currentColor`, so it renders in
 * primary-action on the example page, follows the theme, and ships in the export as an SVG that themes in code the
 * same way (Drydock's rule: logos are one color on currentColor). A multicolor logo becomes a silhouette on purpose.
 *
 * The file is untrusted: it's rendered inline on drydock.design and ships in the export as `logo.svg`, which apps
 * inline too. So none of it is kept as it came. It's parsed as XML and a NEW mark is built from it, element by
 * element: only shape, grouping, text, clip, mask and filter-effect elements; only geometry and paint attributes, under
 * their own SVG names, each value in its own format (numbers, path data, a keyword from a list); links only to ids
 * inside the file, renumbered so they can't meet the page's. The outer `<svg>` keeps only its size and color and clips
 * what it holds (`overflow:hidden`): its transform, filter and the rest move onto a group inside it, because on the
 * outer element they act on the page's box and could paint over the whole page. Scripts, handlers, `<style>`, `class`,
 * `<foreignObject>`, `<image>`, animation, outside URLs and `<title>` / `<desc>` (text an agent reading `logo.svg`
 * could take for instructions) don't survive; a `<style>` block's rules (how Illustrator exports) are applied to the
 * shapes they match first, so a class-styled outline stays an outline. A file that would make the browser draw too
 * much (`<use>` of `<use>` of …, a huge blur) is refused or tamed. Then the result is parsed again the way the page
 * will parse it, as HTML, and refused unless every element and attribute there is on the lists.
 * (2026-12-17, the security pass and the reviews before the repo went public: the regexes this replaced kept unquoted
 * handlers; the first allowlist let an attribute spelled `Style` through; a root `transform` or `filter` covered the page.)
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'
const XML_NS = 'http://www.w3.org/XML/1998/namespace'

/** The elements kept, by their SVG names (an upload's casing is ignored; the mark is built with these). */
const ELEMENTS = new Map(
    [
        'svg', 'g', 'switch', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'defs', 'clipPath', 'mask', 'use', 'symbol',
        'text', 'tspan',
        // Figma's drop shadows and Illustrator's effects: filter primitives that draw from the shapes only (no feImage).
        'filter', 'feFlood', 'feColorMatrix', 'feOffset', 'feGaussianBlur', 'feComposite', 'feBlend', 'feMerge', 'feMergeNode', 'feMorphology', 'feDropShadow',
    ].map((n) => [n.toLowerCase(), n]),
)
const TEXT_ELEMENTS = new Set(['text', 'tspan'])
/** What the outer `<svg>` keeps; everything else it carried goes on a group inside it. */
const ROOT_ATTRIBUTES = new Set(['viewBox', 'width', 'height', 'preserveAspectRatio', 'fill'])
/** A mark that would draw more than this many elements, counting each `<use>` as what it copies, is refused. */
const MAX_DRAWN = 20000
/** A logo's words: a wordmark fits; a page of text doesn't. */
const MAX_TEXT = 300

type Check = (v: string) => boolean
/** Numbers with units, alone or in a list: lengths, points, a viewBox, a matrix's values. Nothing a sentence fits in. */
const NUMBERS: Check = (v) => /^(?:[\d\s.,eE+-]|px|em|ex|pt|pc|cm|mm|in|%)*$/.test(v)
/** Path data: numbers and the path commands. */
const PATH: Check = (v) => /^[MmLlHhVvCcSsQqTtAaZz\d\s.,eE+-]*$/.test(v)
/** A transform list. */
const TRANSFORM: Check = (v) => /^(?:[\d\s.,eE+()-]|matrix|translate|scale|rotate|skewX|skewY)*$/.test(v)
const oneOf = (...words: string[]): Check => {
    const set = new Set(words)
    return (v) => set.has(v.trim())
}
/** A filter result's name (`in`, `in2`, `result`). */
const NAME: Check = (v) => /^[A-Za-z][\w-]{0,31}$/.test(v.trim())
/** A font stack: names, quotes, commas. */
const FONT: Check = (v) => /^[\w\s,'"-]{1,64}$/.test(v)
const BLEND = oneOf('normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity', 'plus-lighter')
const UNITS = oneOf('userSpaceOnUse', 'objectBoundingBox')
const LOCAL_REF = /^url\(\s*['"]?#([\w-]+)['"]?\s*\)$/i

/** Paint: anything but none / transparent becomes currentColor (`none` stays none, so outlines stay outlines). */
const paint = (v: string) => (/^\s*(none|transparent)\s*$/i.test(v) ? 'none' : 'currentColor')

type Rule = {name: string; ok: Check; kind?: 'paint' | 'ref' | 'id' | 'href' | 'style' | 'effect'}
const numbers = (...names: string[]): Rule[] => names.map((name) => ({name, ok: NUMBERS}))
/** The attributes kept, by their SVG names, each with the format its value must have. */
const ATTRIBUTES = new Map(
    (
        [
            ...numbers('viewBox', 'width', 'height', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'points', 'dx', 'dy',
                'stroke-width', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity',
                'flood-opacity', 'values', 'k1', 'k2', 'k3', 'k4', 'font-size', 'letter-spacing'),
            {name: 'd', ok: PATH},
            {name: 'transform', ok: TRANSFORM},
            {name: 'stdDeviation', ok: NUMBERS, kind: 'effect'},
            {name: 'radius', ok: NUMBERS, kind: 'effect'},
            {name: 'preserveAspectRatio', ok: (v) => /^\s*(none|x(Min|Mid|Max)Y(Min|Mid|Max))(\s+(meet|slice))?\s*$/.test(v)},
            {name: 'stroke-linecap', ok: oneOf('butt', 'round', 'square')},
            {name: 'stroke-linejoin', ok: oneOf('miter', 'round', 'bevel', 'miter-clip', 'arcs')},
            {name: 'fill-rule', ok: oneOf('nonzero', 'evenodd')},
            {name: 'clip-rule', ok: oneOf('nonzero', 'evenodd')},
            {name: 'display', ok: oneOf('inline', 'block', 'none', 'inherit')},
            {name: 'visibility', ok: oneOf('visible', 'hidden', 'collapse', 'inherit')},
            {name: 'vector-effect', ok: oneOf('none', 'non-scaling-stroke')},
            {name: 'clipPathUnits', ok: UNITS},
            {name: 'maskUnits', ok: UNITS},
            {name: 'maskContentUnits', ok: UNITS},
            {name: 'filterUnits', ok: UNITS},
            {name: 'primitiveUnits', ok: UNITS},
            {name: 'mask-type', ok: oneOf('luminance', 'alpha')},
            {name: 'paint-order', ok: (v) => /^\s*(normal|(fill|stroke|markers)(\s+(fill|stroke|markers)){0,2})\s*$/.test(v)},
            {name: 'shape-rendering', ok: oneOf('auto', 'optimizeSpeed', 'crispEdges', 'geometricPrecision')},
            {name: 'color-interpolation-filters', ok: oneOf('auto', 'sRGB', 'linearRGB')},
            {name: 'result', ok: NAME},
            {name: 'in', ok: NAME},
            {name: 'in2', ok: NAME},
            {name: 'type', ok: oneOf('matrix', 'saturate', 'hueRotate', 'luminanceToAlpha')},
            {name: 'operator', ok: oneOf('over', 'in', 'out', 'atop', 'xor', 'lighter', 'arithmetic', 'erode', 'dilate')},
            {name: 'mode', ok: BLEND},
            {name: 'mix-blend-mode', ok: BLEND},
            {name: 'font-family', ok: FONT},
            {name: 'font-weight', ok: oneOf('normal', 'bold', 'bolder', 'lighter', '100', '200', '300', '400', '500', '600', '700', '800', '900')},
            {name: 'font-style', ok: oneOf('normal', 'italic', 'oblique')},
            {name: 'text-anchor', ok: oneOf('start', 'middle', 'end')},
            {name: 'dominant-baseline', ok: oneOf('auto', 'alphabetic', 'ideographic', 'middle', 'central', 'mathematical', 'hanging', 'text-top', 'text-bottom')},
            {name: 'clip-path', ok: (v) => LOCAL_REF.test(v.trim()) || v.trim() === 'none', kind: 'ref'},
            {name: 'mask', ok: (v) => LOCAL_REF.test(v.trim()) || v.trim() === 'none', kind: 'ref'},
            {name: 'filter', ok: (v) => LOCAL_REF.test(v.trim()) || v.trim() === 'none', kind: 'ref'},
            {name: 'fill', ok: () => true, kind: 'paint'},
            {name: 'stroke', ok: () => true, kind: 'paint'},
            {name: 'flood-color', ok: () => true, kind: 'paint'},
            {name: 'id', ok: (v) => /^[\w-]{1,64}$/.test(v), kind: 'id'},
            {name: 'href', ok: (v) => /^#[\w-]{1,64}$/.test(v.trim()), kind: 'href'},
            {name: 'style', ok: () => true, kind: 'style'},
        ] as Rule[]
    ).map((r) => [r.name.toLowerCase(), r]),
)

/** CSS properties kept from `style` attributes and `<style>` rules: paint, opacity and type only; nothing loads a file. */
const PROPERTY_NAMES = [
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
    'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility', 'mask-type', 'mix-blend-mode',
    'paint-order', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor',
]
const PROPERTIES = new Map<string, Check>([...PROPERTY_NAMES.map((p): [string, Check] => [p, ATTRIBUTES.get(p)!.ok]), ['isolation', oneOf('auto', 'isolate')]])

function declarations(css: string): [string, string][] {
    return css.split(';').flatMap((d) => {
        const i = d.indexOf(':')
        if (i < 0) return []
        const prop = d.slice(0, i).trim().toLowerCase()
        const value = d.slice(i + 1).replace(/!important/gi, '').trim()
        const ok = PROPERTIES.get(prop)
        if (!ok || !value || !ok(value)) return []
        return [[prop, ATTRIBUTES.get(prop)?.kind === 'paint' ? paint(value) : value]]
    })
}
const styleText = (d: [string, string][]) => d.map(([p, v]) => `${p}:${v}`).join(';')

/** The page parses the mark as HTML (BrandMark's innerHTML, an app's inline SVG): what it ends up with must all be on the lists. */
function parsesClean(markup: string): boolean {
    const t = document.createElement('template')
    t.innerHTML = markup
    const top = Array.from(t.content.childNodes)
    if (top.length !== 1 || !(top[0] instanceof Element)) return false
    const ok = (el: Element, inText: boolean, root: boolean): boolean => {
        if (el.namespaceURI !== SVG_NS || ELEMENTS.get(el.localName.toLowerCase()) !== el.localName) return false
        for (const a of Array.from(el.attributes)) {
            const known =
                a.namespaceURI === XLINK_NS ? a.localName === 'href' :
                a.namespaceURI === XML_NS ? a.localName === 'space' :
                a.namespaceURI === 'http://www.w3.org/2000/xmlns/' ? true :
                !a.namespaceURI && (root ? ROOT_ATTRIBUTES.has(a.name) || (a.name === 'style' && a.value === 'overflow:hidden') : ATTRIBUTES.get(a.name.toLowerCase())?.name === a.name)
            if (!known) return false
        }
        const text = inText || TEXT_ELEMENTS.has(el.localName)
        return Array.from(el.childNodes).every((n) =>
            n.nodeType === Node.ELEMENT_NODE ? ok(n as Element, text, false) : n.nodeType === Node.TEXT_NODE && (text || !n.textContent?.trim()),
        )
    }
    return top[0].localName === 'svg' && ok(top[0], false, true)
}

/** How many elements the browser would draw, each `<use>` counting as what it copies; Infinity for a `<use>` loop. */
function drawnCount(root: Element): number {
    const byId = new Map<string, Element>()
    for (const el of Array.from(root.querySelectorAll('[id]'))) if (!byId.has(el.id)) byId.set(el.id, el)
    const memo = new Map<Element, number>()
    const open = new Set<Element>()
    const count = (el: Element): number => {
        const known = memo.get(el)
        if (known !== undefined) return known
        if (open.has(el)) return Infinity
        open.add(el)
        let n = 1
        for (const child of Array.from(el.children)) n += count(child)
        if (el.localName === 'use') {
            const target = byId.get((el.getAttribute('href') ?? el.getAttributeNS(XLINK_NS, 'href') ?? '').slice(1))
            if (target) n += count(target)
        }
        open.delete(el)
        memo.set(el, n)
        return n
    }
    return count(root)
}

export function toBrandMark(svgText: string): string | null {
    if (typeof DOMParser === 'undefined' || typeof document === 'undefined' || !/<svg[\s>]/i.test(svgText)) return null
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml')
    const root = doc.documentElement
    if (doc.getElementsByTagName('parsererror').length) return null
    // An SVG namespace, or none (a hand-written file; inline, the page puts it in SVG's): an element from any other
    // namespace is dropped even when its name is on the list.
    const known = (el: Element) => (el.namespaceURI === SVG_NS || el.namespaceURI === null) && ELEMENTS.has(el.localName.toLowerCase())
    if (root.localName.toLowerCase() !== 'svg' || !known(root)) return null

    // Blurs and outlines stay within a quarter of the drawing's size (a 3000 radius froze Firefox).
    const box = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
    const size = box.length === 4 && box.every(Number.isFinite) ? Math.max(box[2], box[3]) : 256
    const effect = (v: string) => v.trim().split(/[\s,]+/).map((n) => String(Math.min(Math.abs(Number(n)) || 0, Math.max(1, size / 4)))).join(' ')

    // Ids are renumbered in document order (`dd-mark-1`, …): no name of the file's own survives, and none can meet the
    // page's. A reference to an id the file doesn't keep is dropped.
    const ids = new Map<string, string>()
    const number = (el: Element) => {
        const id = el.getAttribute('id')
        if (id && /^[\w-]{1,64}$/.test(id) && !ids.has(id)) ids.set(id, `dd-mark-${ids.size + 1}`)
        for (const child of Array.from(el.children)) if (known(child)) number(child)
    }
    number(root)
    const relink = (v: string) => v.replace(/url\(\s*['"]?#([\w-]+)['"]?\s*\)/gi, (_, id: string) => (ids.has(id) ? `url(#${ids.get(id)})` : ''))

    // <style> blocks: each rule's declarations go on what it matches, after one another in order, under the element's own.
    const ruled = new Map<Element, [string, string][]>()
    for (const style of Array.from(doc.getElementsByTagNameNS('*', 'style'))) {
        const css = (style.textContent ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
        for (const rule of css.split('}')) {
            const [selector, body] = rule.split('{')
            if (!selector || !body || /[@\\<>]/.test(selector)) continue
            let matches: Element[] = []
            try {
                matches = Array.from(root.querySelectorAll(selector.trim()))
            } catch {
                continue
            }
            for (const el of matches) ruled.set(el, [...(ruled.get(el) ?? []), ...declarations(body)])
        }
    }

    const out = document.implementation.createDocument(SVG_NS, null, null)
    let textLength = 0
    const build = (src: Element, inText: boolean): Element => {
        const name = ELEMENTS.get(src.localName.toLowerCase())!
        const el = out.createElementNS(SVG_NS, name)
        const text = inText || TEXT_ELEMENTS.has(name)
        for (const attr of Array.from(src.attributes)) {
            // Whitespace in text keeps its meaning (Inkscape writes xml:space="preserve" on its text).
            if (attr.namespaceURI === XML_NS && attr.localName === 'space') {
                if (/^(default|preserve)$/.test(attr.value)) el.setAttributeNS(XML_NS, 'xml:space', attr.value)
                continue
            }
            // No namespace, or xlink:href. A name is matched whatever its case (a hand-written `viewbox` still works
            // inline) and written in SVG's; of two that differ only in case, the first is kept, as an HTML parser keeps it.
            const xlink = attr.namespaceURI === XLINK_NS && attr.localName === 'href'
            const rule = xlink ? ATTRIBUTES.get('href') : attr.namespaceURI ? undefined : ATTRIBUTES.get(attr.localName.toLowerCase())
            if (!rule || el.hasAttribute(rule.name) || (rule.name === 'href' && el.hasAttributeNS(XLINK_NS, 'href')) || !rule.ok(attr.value)) continue
            const v = attr.value
            if (rule.kind === 'style') {
                const kept = declarations(v).map(([p, value]): [string, string] => [p, relink(value)]).filter(([, value]) => value)
                if (kept.length) el.setAttribute('style', styleText(kept))
            } else if (rule.kind === 'paint') el.setAttribute(rule.name, paint(v))
            else if (rule.kind === 'effect') el.setAttribute(rule.name, effect(v))
            else if (rule.kind === 'id') el.setAttribute('id', ids.get(v)!)
            else if (rule.kind === 'ref') {
                const linked = v.trim() === 'none' ? 'none' : relink(v.trim())
                if (linked) el.setAttribute(rule.name, linked)
            } else if (rule.kind === 'href') {
                const target = ids.get(v.trim().slice(1))
                if (target && xlink) el.setAttributeNS(XLINK_NS, 'xlink:href', `#${target}`)
                else if (target) el.setAttribute('href', `#${target}`)
            } else el.setAttribute(rule.name, v)
        }
        const fromRules = ruled.get(src)
        if (fromRules?.length) {
            // An inline style still beats the stylesheet, as in CSS.
            el.setAttribute('style', styleText([...new Map([...fromRules, ...declarations(el.getAttribute('style') ?? '')])]))
        }
        for (const node of Array.from(src.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE && known(node as Element)) el.append(build(node as Element, text))
            else if (text && (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE)) {
                textLength += node.textContent?.length ?? 0
                el.append(out.createTextNode(node.textContent ?? ''))
            }
        }
        return el
    }
    const built = build(root, false)

    // The outer <svg> keeps its size and color only; anything else it carried acts on the page's box (a transform or
    // filter there painted over the whole page), so it moves onto a group that holds the drawing, inside the clip.
    const mark = out.createElementNS(SVG_NS, 'svg')
    const inner = out.createElementNS(SVG_NS, 'g')
    for (const attr of Array.from(built.attributes)) {
        if (ROOT_ATTRIBUTES.has(attr.localName) && !attr.namespaceURI) mark.setAttribute(attr.localName, attr.value)
        else if (attr.namespaceURI === XML_NS) inner.setAttributeNS(XML_NS, 'xml:space', attr.value)
        else if (attr.localName !== 'style' || attr.value !== 'overflow:hidden') inner.setAttribute(attr.localName, attr.value)
    }
    // The root paints currentColor by default so unattributed shapes pick it up too.
    if (!mark.hasAttribute('fill')) mark.setAttribute('fill', 'currentColor')
    mark.setAttribute('style', 'overflow:hidden')
    const holder = inner.attributes.length ? inner : mark
    holder.append(...Array.from(built.childNodes))
    if (holder === inner) mark.append(inner)

    if (textLength > MAX_TEXT || drawnCount(mark) > MAX_DRAWN) return null
    const markup = new XMLSerializer().serializeToString(mark)
    return parsesClean(markup) ? markup : null
}

/** A stored mark (a data URL from an older draft, or one written by hand) run through toBrandMark again; null if it isn't one. */
export function recheckLogo(logo: unknown): string | null {
    if (typeof logo !== 'string' || !/^data:image\/svg\+xml[^,]*,/.test(logo)) return null
    try {
        const mark = toBrandMark(fromDataUrl(logo))
        return mark ? toDataUrl(mark) : null
    } catch {
        return null
    }
}

export const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
export const fromDataUrl = (url: string) => decodeURIComponent(url.replace(/^data:image\/svg\+xml[^,]*,/, ''))
