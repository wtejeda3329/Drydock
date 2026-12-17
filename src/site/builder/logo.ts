/**
 * The uploaded brand mark, made a Drydock mark: every fill and stroke becomes `currentColor`, so it renders in
 * primary-action on the example page, follows the theme, and ships in the export as an SVG that themes in code the
 * same way (Drydock's rule: logos are one color on currentColor). A multicolor logo becomes a silhouette on purpose.
 *
 * The file is untrusted: it's rendered inline on drydock.design and ships in the export as `logo.svg`, which apps
 * inline too. So none of it is kept as it came. It's parsed as XML and a NEW mark is built from it, element by
 * element: only shape, grouping, text, clip, mask and filter-effect elements; only geometry and paint attributes,
 * under their own SVG names; values in a plain character set; links only to `#ids` inside the file, renamed so they
 * can't reach the page's. Scripts, handlers, `<style>`, `class`, `<foreignObject>`, `<image>`, animation, outside URLs,
 * and `<title>` / `<desc>` (text an agent reading `logo.svg` could take for instructions) don't survive. A `<style>`
 * block's rules (how Illustrator exports) are applied to the shapes they match first, so a class-styled outline stays
 * an outline. Then the result is parsed again the way the page will parse it, as HTML, and refused unless every
 * element and attribute there is on the lists.
 * (2026-12-17, the security pass before the repo went public: the regexes this replaced kept unquoted handlers, and
 * the first allowlist, which cleaned attributes in place, let one spelled `Style` through unfiltered.)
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

/** Numbers, lengths and lists of them, and transform functions: path data, points, matrices. No quotes, colons or slashes. */
const GEOMETRY = (v: string) => /^[\w\s.,()%+-]*$/.test(v) && !/url|image|var|attr|env/i.test(v)
/** Everything else: keywords, numbers, quoted font names, colors (#hex, rgb(), hsl()) and `url(#id)`; nothing else in parentheses. */
const FUNCTIONS = /(?:rgba?|hsla?)\([\d\s.,%/+-]*\)|url\(\s*['"]?#[\w-]+['"]?\s*\)/gi
const PLAIN = (v: string) => /^[\w\s.,%#'"+-]*$/.test(v.replace(FUNCTIONS, ''))
const LOCAL_REF = /^url\(\s*['"]?#([\w-]+)['"]?\s*\)$/i

/** Ids are renamed so a mark can't collide with, or point at, the page's own elements; a mark already renamed keeps its names. */
const PREFIX = 'dd-mark-'
const renamed = (id: string) => (id.startsWith(PREFIX) ? id : PREFIX + id)
const relink = (v: string) => v.replace(/url\(\s*['"]?#([\w-]+)['"]?\s*\)/gi, (_, id: string) => `url(#${renamed(id)})`)

/** Paint: anything but none / transparent becomes currentColor (`none` stays none, so outlines stay outlines). */
const paint = (v: string) => (/^\s*(none|transparent)\s*$/i.test(v) ? 'none' : 'currentColor')

type Rule = {name: string; ok: (v: string) => boolean; out?: (v: string) => string}
const rules = (names: string[], ok: Rule['ok']): Rule[] => names.map((name) => ({name, ok}))
/** The attributes kept, by their SVG names, each with the check its value must pass and what it's written as. */
const ATTRIBUTES = new Map(
    ([
        ...rules(['viewBox', 'width', 'height', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points', 'transform', 'dx', 'dy',
            'stroke-width', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity', 'flood-opacity',
            'values', 'stdDeviation', 'k1', 'k2', 'k3', 'k4', 'radius', 'font-size', 'letter-spacing'], GEOMETRY),
        ...rules(['version', 'preserveAspectRatio', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'clip-rule', 'display', 'visibility',
            'vector-effect', 'clipPathUnits', 'maskUnits', 'maskContentUnits', 'mask-type', 'paint-order', 'shape-rendering', 'filterUnits',
            'primitiveUnits', 'color-interpolation-filters', 'flood-color', 'result', 'in', 'in2', 'type', 'operator', 'mode', 'mix-blend-mode',
            'font-family', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline'], PLAIN),
        ...rules(['clip-path', 'mask', 'filter'], (v) => v.trim() === 'none' || LOCAL_REF.test(v.trim())).map((r) => ({...r, out: relink})),
        ...rules(['fill', 'stroke'], () => true).map((r) => ({...r, out: paint})),
        {name: 'id', ok: (v) => /^[\w-]+$/.test(v), out: renamed},
        {name: 'href', ok: (v) => /^#[\w-]+$/.test(v.trim()), out: (v) => `#${renamed(v.trim().slice(1))}`},
        {name: 'style', ok: () => true}, // filtered declaration by declaration
    ] as Rule[]).map((r) => [r.name.toLowerCase(), r]),
)

/** CSS properties kept from `style` attributes and `<style>` rules: paint, opacity and type only; nothing loads a file. */
const PROPERTIES = new Set([
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
    'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility', 'mask-type', 'mix-blend-mode', 'isolation',
    'paint-order', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor',
])

function declarations(css: string): [string, string][] {
    return css.split(';').flatMap((d) => {
        const i = d.indexOf(':')
        if (i < 0) return []
        const prop = d.slice(0, i).trim().toLowerCase()
        const value = d.slice(i + 1).replace(/!important/gi, '').trim()
        if (!PROPERTIES.has(prop) || !value || !PLAIN(value)) return []
        return [[prop, prop === 'fill' || prop === 'stroke' ? paint(value) : relink(value)]]
    })
}
const styleText = (d: [string, string][]) => d.map(([p, v]) => `${p}:${v}`).join(';')

/** The page parses the mark as HTML (BrandMark's innerHTML, an app's inline SVG): what it ends up with must all be on the lists. */
function parsesClean(markup: string): boolean {
    const t = document.createElement('template')
    t.innerHTML = markup
    const top = Array.from(t.content.childNodes)
    if (top.length !== 1 || !(top[0] instanceof Element)) return false
    const ok = (el: Element, inText: boolean): boolean => {
        if (el.namespaceURI !== SVG_NS || ELEMENTS.get(el.localName.toLowerCase()) !== el.localName) return false
        for (const a of Array.from(el.attributes)) {
            const known =
                a.namespaceURI === XLINK_NS ? a.localName === 'href' :
                a.namespaceURI === XML_NS ? a.localName === 'space' :
                a.namespaceURI === 'http://www.w3.org/2000/xmlns/' ? true :
                !a.namespaceURI && ATTRIBUTES.get(a.name.toLowerCase())?.name === a.name
            if (!known) return false
        }
        const text = inText || TEXT_ELEMENTS.has(el.localName)
        return Array.from(el.childNodes).every((n) =>
            n.nodeType === Node.ELEMENT_NODE ? ok(n as Element, text) : n.nodeType === Node.TEXT_NODE && (text || !n.textContent?.trim()),
        )
    }
    return top[0].localName === 'svg' && ok(top[0], false)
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
            const value = rule.out ? rule.out(attr.value) : attr.value
            if (rule.name === 'style') {
                const kept = declarations(value)
                if (kept.length) el.setAttribute('style', styleText(kept))
            } else if (xlink) el.setAttributeNS(XLINK_NS, 'xlink:href', value)
            else el.setAttribute(rule.name, value)
        }
        const fromRules = ruled.get(src)
        if (fromRules?.length) {
            // An inline style still beats the stylesheet, as in CSS.
            el.setAttribute('style', styleText([...new Map([...fromRules, ...declarations(el.getAttribute('style') ?? '')])]))
        }
        for (const node of Array.from(src.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE && known(node as Element)) el.append(build(node as Element, text))
            else if (text && (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.CDATA_SECTION_NODE)) el.append(out.createTextNode(node.textContent ?? ''))
        }
        return el
    }
    const mark = build(root, false)
    // The root paints currentColor by default so unattributed shapes pick it up too.
    if (!mark.hasAttribute('fill')) mark.setAttribute('fill', 'currentColor')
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
