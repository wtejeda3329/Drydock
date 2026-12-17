/**
 * The uploaded brand mark, made a Drydock mark: every fill and stroke becomes `currentColor`, so it renders in
 * primary-action on the example page, follows the theme, and ships in the export as an SVG that themes in code the
 * same way (Drydock's rule: logos are one color on currentColor). A multicolor logo becomes a silhouette on purpose.
 *
 * The file is untrusted: it's rendered inline on drydock.design and ships in the export as `logo.svg`, which apps
 * inline too. So it's parsed as XML and rebuilt from an allowlist: only shape, grouping and text elements, only
 * geometry and paint attributes, and links only to `#ids` inside the file. Scripts, event handlers, `<foreignObject>`,
 * `<image>`, animation, outside URLs and `<style>` don't survive. A `<style>` block's fill and stroke rules (how
 * Illustrator exports) are applied to the shapes they match first, so a class-styled outline stays an outline; then
 * `class` goes too, so a file can't borrow the page's own classes (`fixed inset-0` would cover the site).
 * (2026-12-17, the security pass before the repo went public: the regexes this replaced kept unquoted handlers.)
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const ELEMENTS = new Set([
    'svg', 'g', 'switch', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'defs', 'clippath', 'mask', 'use', 'symbol',
    'title', 'desc', 'text', 'tspan',
    // Figma's drop shadows and Illustrator's effects: filter primitives that draw from the shapes only (no feImage).
    'filter', 'feflood', 'fecolormatrix', 'feoffset', 'fegaussianblur', 'fecomposite', 'feblend', 'femerge', 'femergenode', 'femorphology', 'fedropshadow',
])

const ATTRIBUTES = new Set([
    'xmlns', 'xmlns:xlink', 'version', 'id', 'viewbox', 'width', 'height', 'preserveaspectratio',
    'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points', 'transform', 'dx', 'dy',
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
    'fill-rule', 'clip-rule', 'clip-path', 'mask', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility', 'vector-effect',
    'clippathunits', 'maskunits', 'maskcontentunits', 'mask-type', 'href', 'xlink:href', 'style', 'xml:space', 'paint-order', 'shape-rendering',
    'filter', 'filterunits', 'primitiveunits', 'color-interpolation-filters', 'flood-color', 'flood-opacity', 'result', 'in', 'in2', 'type', 'values',
    'stddeviation', 'operator', 'k1', 'k2', 'k3', 'k4', 'mode', 'radius', 'mix-blend-mode',
    'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor', 'dominant-baseline',
])

/** CSS properties kept from `style` attributes and `<style>` rules: geometry-free paint and type only. */
const PROPERTIES = new Set([
    'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
    'fill-rule', 'clip-rule', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility', 'mask-type', 'mix-blend-mode', 'isolation',
    'paint-order', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor',
])

/** A value that can't reach outside the file or run anything: no url() but a local #id, no escapes, no at-rules. */
const safeValue = (v: string) => !/[\\<>@]|expression|javascript:|url\((?!\s*['"]?#[\w-]+['"]?\s*\))/i.test(v)

/** Paint: anything but none / transparent becomes currentColor (`none` stays none, so outlines stay outlines). */
const paint = (v: string) => (/^\s*(none|transparent)\s*$/i.test(v) ? 'none' : 'currentColor')

function declarations(css: string): [string, string][] {
    return css.split(';').flatMap((d) => {
        const i = d.indexOf(':')
        if (i < 0) return []
        const prop = d.slice(0, i).trim().toLowerCase()
        const value = d.slice(i + 1).replace(/!important/gi, '').trim()
        if (!PROPERTIES.has(prop) || !value || !safeValue(value)) return []
        return [[prop, prop === 'fill' || prop === 'stroke' ? paint(value) : value]]
    })
}

export function toBrandMark(svgText: string): string | null {
    if (typeof DOMParser === 'undefined' || !/<svg[\s>]/i.test(svgText)) return null
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml')
    const root = doc.documentElement
    if (root.localName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null
    // An SVG namespace, or none (a hand-written file; inline, the page puts it in SVG's): an element from any other
    // namespace is dropped even when its name is on the list.
    const svgElement = (el: Element) => (el.namespaceURI === SVG_NS || el.namespaceURI === null) && ELEMENTS.has(el.localName.toLowerCase())
    if (!svgElement(root)) return null

    // <style> blocks first: their paint rules become presentation attributes on the shapes they match, then they go.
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
            for (const el of matches) for (const [prop, value] of declarations(body)) el.setAttribute(prop, value)
        }
        style.remove()
    }

    const clean = (el: Element) => {
        for (const node of Array.from(el.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (svgElement(node as Element)) clean(node as Element)
                else node.remove()
            } else if (node.nodeType === Node.CDATA_SECTION_NODE) {
                node.replaceWith(doc.createTextNode(node.textContent ?? ''))
            } else if (node.nodeType !== Node.TEXT_NODE) {
                node.remove() // comments, processing instructions
            }
        }
        for (const attr of Array.from(el.attributes)) {
            const name = attr.name.toLowerCase()
            const value = attr.value
            const keep =
                ATTRIBUTES.has(name) &&
                // A namespaced attribute counts only in its own namespace (an `onload` in another one is still a handler).
                (!attr.namespaceURI || attr.namespaceURI === 'http://www.w3.org/1999/xlink' || attr.namespaceURI === 'http://www.w3.org/XML/1998/namespace' || attr.namespaceURI === 'http://www.w3.org/2000/xmlns/') &&
                (name === 'href' || name === 'xlink:href' ? /^#[\w-]+$/.test(value.trim()) : safeValue(value))
            if (!keep) {
                el.removeAttribute(attr.name)
                continue
            }
            if (name === 'fill' || name === 'stroke') el.setAttribute(attr.name, paint(value))
            if (name === 'style') {
                const kept = declarations(value).map(([p, v]) => `${p}:${v}`).join(';')
                if (kept) el.setAttribute('style', kept)
                else el.removeAttribute('style')
            }
        }
    }
    clean(root)
    // The root paints currentColor by default so unattributed shapes pick it up too.
    if (!root.hasAttribute('fill')) root.setAttribute('fill', 'currentColor')
    return new XMLSerializer().serializeToString(root)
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
