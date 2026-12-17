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
 * much (`<use>` of `<use>` of …, masks of masks, a fine dash around a huge circle, a long filter, a huge blur) is
 * refused or tamed. Then the result is parsed again the way the page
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
/**
 * A mark that would draw more than this is refused: each element counts once, again for every `<use>`, mask, clip path
 * and filter that draws it again, and each dash of a dashed outline counts as one more.
 */
const MAX_DRAWN = 20000
/**
 * Path segments, points and characters drawn (a character counts as 20), every copy counted: elements alone undercount
 * (a 4,000-segment path drawn by 9,000 `<use>` was 9,000 elements, and no frame came in 20 s; round 4), and 200,000
 * segments took WebKit 4 s.
 */
const MAX_SEGMENTS = 50000
/**
 * Each path's segments squared, summed over every path drawn: WebKit fills or clips a path whose edges cross by the
 * even-odd rule in time that grows with the square (8,000 crossing segments took it 1.9 s; one path of 4,000, four of
 * 2,000 or sixty-four of 500 each come to this, and repaint in about half a second, the worst it gets). By the nonzero
 * rule, or stroked, a path counts a sixty-fourth: up to 32,000 segments in one path drew in a frame everywhere, and
 * 48,000 took Chromium 1.5 s. The largest path in a real logo we have is 926 segments.
 */
const MAX_PATH_WORK = 16e6
const NONZERO_SHARE = 1 / 64
/** Steps in one filter, a merge's inputs counted as steps: Figma's drop shadow uses 8; a chain of 3,000 froze Chromium (round 3). */
const MAX_PRIMITIVES = 32
/**
 * The times an engine runs a filter's steps: once for each later step that reads a step's result, since no engine
 * shares a result between them. 31 merges of three inputs each, all naming the merge before, were 32 steps, and no
 * engine drew a frame in 20 s (round 5). Figma's drop shadow runs 9 times, four of them on one shape 30.
 */
const MAX_RUNS = 64
/**
 * A filter's or mask's region, each side, in drawings. The browsers work over the whole region, visible or not, and a
 * region in the default units is a share of the shape's own box, however big the shape: 32 blurs on a shape ten
 * drawings wide took Firefox 15 s, and 40 masks on a big one took WebKit 8 s (round 4). The walk measures each shape a
 * filter or mask is on (see drawCost).
 */
const MAX_REGION = 5
/**
 * A filter's region in drawings times its steps: each step can hold a buffer the size of the region until the chain
 * is done. Figma's drop shadow comes to about 12, a blur on art that runs past Figma's frame to about the same.
 */
const MAX_FILTER_BUFFERS = 64
/**
 * Painting work, in milliseconds as measured at the slowest engine for each kind (the Builder's largest logo, 120 px
 * tall on a 2x screen), summed over every place it's drawn. A filter step costs its region's area in drawings, plus,
 * per drawing area, 40 for a blur and 1,800 for an outline (feMorphology), each times its radius over the drawing's
 * shorter side (WebKit outlines a whole region slowly: a tenth of the drawing over nine drawings took 1.5 s); a mask
 * costs 4 per drawing area it covers; a translucent or blended layer 0.125. Figma's drop shadow comes to about 17, one
 * with a spread to about 240.
 */
const MAX_PAINT = 250
const STEP_COST = 1
const BLUR_COST = 40
const OUTLINE_COST = 1800
const MASK_COST = 4
/**
 * A clip path WebKit can't use as one path (more than one shape, text, a `<use>`, a clip path of its own) is drawn as a
 * mask over the clipped element's box: 2,000 shapes clipped by two rects took 1.8 s, 100 ten drawings wide 5.5 s
 * (round 5), about 1 per drawing area each.
 */
const CLIP_COST = 1
const LAYER_COST = 0.125
/** The largest file read (Illustrator's older exports carry a private copy of the artwork) and the largest mark kept. */
export const MAX_FILE = 2 * 1024 * 1024
const MAX_MARK = 256 * 1024
/**
 * How deep elements nest: the HTML parser stops at 512 and hangs the rest on the element there, so the page drew a
 * different tree from the one measured (round 4).
 */
const MAX_DEPTH = 64
/**
 * A transform list's functions, a stylesheet's size and its rules' matches, an attribute's length (path data aside).
 * Each rule is a search of the whole file, so a file's elements times its rules is capped too: 16,000 rules over
 * 475,000 unknown elements held Chromium's main thread 25 s (round 5).
 */
const MAX_TRANSFORMS = 16
const MAX_STYLESHEET = 64 * 1024
const MAX_RULE_MATCHES = 20000
const MAX_RULE_WORK = 4e6
const MAX_VALUE = 512
const MAX_STYLE = 4096
/** A logo's words, its fonts' names included: a wordmark fits; a page of text doesn't. */
const MAX_TEXT = 300
/** The inputs a filter step can name without a `result` before it; every other name is renumbered. */
const FILTER_INPUTS = new Set(['SourceGraphic', 'SourceAlpha', 'BackgroundImage', 'BackgroundAlpha', 'FillPaint', 'StrokePaint'])

type Check = (v: string) => boolean
/**
 * Plain numbers, alone or in a list: lengths, points, a viewBox, a matrix's values. Nothing a sentence fits in, and no
 * unit but px: an em or an inch is a size the cost walk can't read (a 1em circle at font-size 200,000 drew 200,000 times
 * the dashes it counted; round 4).
 */
const NUMBERS: Check = (v) => /^(?:[\d\s.,eE+-]|px)*$/.test(v)
/** The outer `<svg>`'s own size may carry a unit (Inkscape writes mm); it sets how big the box is, not what's in it. */
const LENGTH: Check = (v) => /^\s*[\d.eE+-]+\s*(?:px|pt|pc|cm|mm|in|em|ex|%)?\s*$/.test(v)
/** A filter's or mask's region may be a percentage (of the shape's box). */
const REGION: Check = (v) => /^\s*[\d.eE+-]+\s*(?:px|%)?\s*$/.test(v)
const REGION_OWNERS = new Set(['filter', 'mask'])
const REGION_ATTRIBUTES = new Set(['x', 'y', 'width', 'height'])
/** Values that may run long: path data and point lists (the mark's size cap bounds them). */
const LONG_VALUES = new Set(['d', 'points'])
/** Path data: numbers and the path commands. */
const PATH: Check = (v) => /^[MmLlHhVvCcSsQqTtAaZz\d\s.,eE+-]*$/.test(v)
/**
 * A list of numbers as SVG reads one: apart by spaces and at most one comma, or by nothing where the next starts with a
 * sign or a point (SVGO writes `10-5` and `.5.5`); null if anything else is there.
 */
function numberList(v: string): number[] | null {
    const TOKEN = /\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(,)?/y
    const out: number[] = []
    let p = 0
    let comma = false
    for (let m; (TOKEN.lastIndex = p), (m = TOKEN.exec(v)); ) {
        out.push(Number(m[1]))
        p = TOKEN.lastIndex
        comma = !!m[2]
    }
    return !comma && /^\s*$/.test(v.slice(p)) && out.every(Number.isFinite) ? out : null
}
/** The numbers each transform function takes. */
const TRANSFORM_ARITY: Record<string, number[]> = {matrix: [6], translate: [1, 2], scale: [1, 2], rotate: [1, 3], skewX: [1], skewY: [1]}
/**
 * A transform list read the way the engines read one, or null for a list they ignore whole (they draw as if there were
 * none). The mark keeps it written out again (`transformText`), so every engine reads the same functions the walk did:
 * `scale()` read as a scale of 0 to the walk, and every engine drew it at 1 (round 5).
 */
function transformList(v: string): [string, number[]][] | null {
    const FN = /\s*(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^()]*)\)\s*(,)?/y
    const list: [string, number[]][] = []
    let p = 0
    let comma = false
    for (let m; (FN.lastIndex = p), (m = FN.exec(v)); ) {
        const args = numberList(m[2])
        if (!args || !TRANSFORM_ARITY[m[1]].includes(args.length)) return null
        list.push([m[1], args])
        p = FN.lastIndex
        comma = !!m[3]
    }
    return !comma && /^\s*$/.test(v.slice(p)) && list.length <= MAX_TRANSFORMS ? list : null
}
const transformText = (list: [string, number[]][]) => list.map(([fn, n]) => `${fn}(${n.join(' ')})`).join(' ')
/** A viewBox an engine uses: four numbers, the last two above 0; null otherwise (the engines ignore it). */
function viewBoxOf(v: string | null): [number, number, number, number] | null {
    const n = v == null ? null : numberList(v)
    return n?.length === 4 && n[2] > 0 && n[3] > 0 ? [n[0], n[1], n[2], n[3]] : null
}
const ONE_NUMBER = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(px|%)?\s*$/
/**
 * A nested `<svg>`'s, `<symbol>`'s or `<use>`'s width or height: one number, px at most, never below 0; null otherwise,
 * and the attribute is dropped, so every engine takes the default the walk takes (100% of the viewport it sits in).
 */
function viewportLength(v: string): string | null {
    const m = ONE_NUMBER.exec(v)
    const n = m && m[2] !== '%' ? Number(m[1]) : NaN
    return Number.isFinite(n) && n >= 0 ? String(n) : null
}
/** A filter's or mask's region value: one number, or a percentage; null otherwise (dropped: the engines take the default). */
function regionValue(v: string): string | null {
    const m = ONE_NUMBER.exec(v)
    const n = m ? Number(m[1]) : NaN
    return Number.isFinite(n) ? `${n}${m![2] === '%' ? '%' : ''}` : null
}
/** The elements whose own width and height make a viewport. */
const VIEWPORTS = new Set(['svg', 'symbol', 'use'])
/** A transform list. */
const TRANSFORM: Check = (v) => /^(?:[\d\s.,eE+()-]|matrix|translate|scale|rotate|skewX|skewY)*$/.test(v) && (v.match(/\(/g)?.length ?? 0) <= MAX_TRANSFORMS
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
                'stroke-width', 'stroke-miterlimit', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity',
                'flood-opacity', 'values', 'k1', 'k2', 'k3', 'k4', 'font-size', 'letter-spacing'),
            {name: 'd', ok: PATH},
            // Inkscape writes `stroke-dasharray:none` on solid lines.
            {name: 'stroke-dasharray', ok: (v) => NUMBERS(v) || /^\s*none\s*$/.test(v)},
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
/**
 * References written as CSS (Illustrator puts a clipping mask in a class: `.st0{clip-path:url(#SVGID_2_)}`): they're
 * kept as the attribute, which the walk reads, and win over one there, as CSS does.
 */
const REFERENCES = ['clip-path', 'mask', 'filter']
const PROPERTIES = new Map<string, Check>([
    ...[...PROPERTY_NAMES, ...REFERENCES].map((p): [string, Check] => [p, ATTRIBUTES.get(p)!.ok]),
    ['isolation', oneOf('auto', 'isolate')],
])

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

/**
 * The tree the page builds from the mark, which parses it as HTML (BrandMark's innerHTML, an app's inline SVG), or null
 * if anything in it is off the lists. The cost walk measures this tree, not the XML one it was written from.
 */
function asThePageParses(markup: string): Element | null {
    const t = document.createElement('template')
    t.innerHTML = markup
    const top = Array.from(t.content.childNodes)
    if (top.length !== 1 || !(top[0] instanceof Element)) return null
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
    return top[0].localName === 'svg' && ok(top[0], false, true) ? top[0] : null
}

/**
 * Each element's box (getBBox, in its own units), read from a hidden copy of the mark put in the page and taken out
 * before anything is painted. In the copy, definitions are plain groups and nothing is display:none, because Firefox
 * gives an element nothing draws in place a box of 0; every element keeps what it inherits.
 */
function measurer(mark: Element) {
    let twins: Map<Element, Element> | undefined
    let host: HTMLElement | undefined
    const box = (el: Element): [number, number] => {
        if (!twins) {
            const markup = new XMLSerializer()
                .serializeToString(mark)
                .replace(/<(\/?)(?:defs|mask|clipPath)(?=[\s/>])/g, '<$1g')
                .replace(/<(\/?)symbol(?=[\s/>])/g, '<$1svg')
                .replace(/display="none"/g, 'display="inline"')
                .replace(/display:none/g, 'display:inline')
                .replace(/dd-mark-(?=\d)/g, 'dd-measure-')
            const t = document.createElement('template')
            t.innerHTML = markup
            host = document.createElement('div')
            // A page's text is at most this big where a logo is shown, so text that takes the page's size is measured no smaller.
            host.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;contain:strict;pointer-events:none;font-size:64px'
            host.append(t.content)
            document.body.append(host)
            twins = new Map()
            const pair = (a: Element, b: Element | undefined) => {
                if (!b) return
                twins!.set(a, b)
                Array.from(a.children).forEach((child, i) => pair(child, b.children[i]))
            }
            pair(mark, host.firstElementChild ?? undefined)
        }
        const twin = twins.get(el)
        if (!twin || !('getBBox' in twin)) throw REFUSED
        const b = (twin as SVGGraphicsElement).getBBox()
        if (!Number.isFinite(b.width) || !Number.isFinite(b.height)) throw REFUSED
        return [b.width, b.height]
    }
    return {box, done: () => host?.remove()}
}

/** The most a transform list stretches any length by (1 for none): a scale's larger factor, a matrix's norm, a skew's slope. */
function stretch(transform: string | null): number {
    let s = 1
    // A list the engines ignore draws as none. The mark only holds lists written by transformText.
    for (const [fn, n] of transformList(transform ?? '') ?? []) {
        if (fn === 'scale') s *= Math.max(Math.abs(n[0]), Math.abs(n[1] ?? n[0]))
        else if (fn === 'matrix') s *= Math.hypot(n[0] ?? 1, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1)
        else if (fn === 'skewX' || fn === 'skewY') s *= 1 + Math.abs(Math.tan(((n[0] ?? 0) * Math.PI) / 180))
    }
    return s
}

/** At least the length of a path's outline: each segment's control polygon, which is never shorter than its curve. */
function pathLength(d: string): number {
    let p = 0
    const NUMBER = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y
    const skip = () => {
        while (p < d.length && /[\s,]/.test(d[p])) p++
    }
    const read = (count: number): number[] | null => {
        const out: number[] = []
        for (let k = 0; k < count; k++) {
            skip()
            NUMBER.lastIndex = p
            const m = NUMBER.exec(d)
            if (!m) return null
            p = NUMBER.lastIndex
            out.push(Number(m[0]))
        }
        return out
    }
    // An arc's flags are one digit each, and may run into the next number ("a5 5 0 015 5"), as browsers read them.
    const flag = () => {
        skip()
        return d[p] === '0' || d[p] === '1' ? Number(d[p++]) : null
    }
    let cmd = ''
    let [x, y, sx, sy, cx, cy, len] = [0, 0, 0, 0, 0, 0, 0]
    for (;;) {
        skip()
        if (p >= d.length) return len
        if (/[A-Za-z]/.test(d[p])) cmd = d[p++]
        else if (!cmd || /z/i.test(cmd)) return len // numbers with nothing to repeat: the browser stops drawing here
        const rel = cmd >= 'a'
        const C = cmd.toUpperCase()
        const to = (ax: number, ay: number): [number, number] => (rel ? [x + ax, y + ay] : [ax, ay])
        let pts: [number, number][]
        if (C === 'Z') {
            len += Math.hypot(sx - x, sy - y)
            ;[x, y, cx, cy] = [sx, sy, sx, sy]
            continue
        } else if (C === 'H' || C === 'V') {
            const v = read(1)
            if (!v) return len
            pts = [C === 'H' ? [rel ? x + v[0] : v[0], y] : [x, rel ? y + v[0] : v[0]]]
        } else if (C === 'A') {
            const r = read(3)
            const large = flag()
            const sweep = flag()
            const end = read(2)
            if (!r || large === null || sweep === null || !end) return len
            pts = [to(end[0], end[1])]
            // Never longer than its whole ellipse, once the browser has grown radii too small to reach the end point
            // (SVG's arc rules, F.6.6): a 5-unit arc to a point 10,000,000 away is a half ellipse that size.
            const [rx, ry] = [Math.abs(r[0]), Math.abs(r[1])]
            const [hx, hy] = [(x - pts[0][0]) / 2, (y - pts[0][1]) / 2]
            const phi = (r[2] * Math.PI) / 180
            const [ux, uy] = [Math.cos(phi) * hx + Math.sin(phi) * hy, -Math.sin(phi) * hx + Math.cos(phi) * hy]
            const grow = rx && ry ? Math.max(1, Math.sqrt((ux * ux) / (rx * rx) + (uy * uy) / (ry * ry))) : 0
            len += rx && ry ? 2 * Math.PI * Math.max(rx, ry) * grow : 2 * Math.hypot(hx, hy) // no radius: a straight line
        } else {
            const k = ({M: 2, L: 2, T: 2, S: 4, Q: 4, C: 6} as Record<string, number>)[C]
            if (!k) return Infinity
            const v = read(k)
            if (!v) return len
            pts = []
            // S and T start from the last control point turned about the current one.
            if (C === 'S' || C === 'T') pts.push([2 * x - cx, 2 * y - cy])
            for (let j = 0; j < k; j += 2) pts.push(to(v[j], v[j + 1]))
        }
        if (C !== 'M' && C !== 'A') for (let j = 0, [px, py] = [x, y]; j < pts.length; [px, py] = pts[j++]) len += Math.hypot(pts[j][0] - px, pts[j][1] - py)
        ;[x, y] = pts[pts.length - 1]
        ;[cx, cy] = /[CSQT]/.test(C) && pts.length > 1 ? pts[pts.length - 2] : [x, y]
        if (C === 'M') {
            ;[sx, sy] = [x, y]
            cmd = rel ? 'l' : 'L'
        }
    }
}

const at = (el: Element, name: string) => parseFloat(el.getAttribute(name) ?? '0') || 0
/** At least the length of a shape's outline, in its own units (0 for what has none). */
function outlineLength(el: Element): number {
    switch (el.localName) {
        case 'circle':
            return 2 * Math.PI * Math.abs(at(el, 'r'))
        case 'ellipse':
            return 2 * Math.PI * Math.max(Math.abs(at(el, 'rx')), Math.abs(at(el, 'ry')))
        case 'rect':
            return 2 * (Math.abs(at(el, 'width')) + Math.abs(at(el, 'height')))
        case 'line':
            return Math.hypot(at(el, 'x2') - at(el, 'x1'), at(el, 'y2') - at(el, 'y1'))
        case 'polyline':
        case 'polygon': {
            const n = (el.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number)
            let len = 0
            for (let j = 2; j + 1 < n.length; j += 2) len += Math.hypot(n[j] - n[j - 2], n[j + 1] - n[j - 1])
            return len + (el.localName === 'polygon' && n.length >= 4 ? Math.hypot(n[0] - n[n.length - 2], n[1] - n[n.length - 1]) : 0)
        }
        case 'path':
            return pathLength(el.getAttribute('d') ?? '')
        default:
            return 0
    }
}

/** One repeat of a dash pattern (0 for none or a pattern the browser ignores), or undefined when the element sets none. */
function dashPeriod(el: Element): number | undefined {
    const v = /(?:^|;)stroke-dasharray:([^;]*)/.exec(el.getAttribute('style') ?? '')?.[1] ?? el.getAttribute('stroke-dasharray')
    if (v == null) return undefined
    if (/^\s*none\s*$/i.test(v)) return 0
    const n = v.trim().split(/[\s,]+/).map(parseFloat)
    if (n.some((part) => !Number.isFinite(part) || part < 0)) return 0
    const sum = n.reduce((a, b) => a + b, 0) * (n.length % 2 ? 2 : 1)
    return sum > 0 ? sum : 0
}

/** The numbers in path data or a point list. */
const NUMBER_TOKENS = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g
/**
 * A path command's numbers per segment. An arc counts as five: its two flags may run into the next number ("a5 5 0 0110 10").
 */
const SEGMENT_NUMBERS: Record<string, number> = {m: 2, l: 2, t: 2, h: 1, v: 1, c: 6, s: 4, q: 4, a: 5}
/** A path's segments, read per command: by numbers alone, a run of `h` and `v` counted as half what it draws. */
function pathSegments(d: string): number {
    let n = 0
    for (const [, command, args] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
        const per = SEGMENT_NUMBERS[command.toLowerCase()]
        n += per ? Math.max(1, Math.ceil((args.match(NUMBER_TOKENS)?.length ?? 0) / per)) : 1
    }
    return n
}
/** Elements that draw only where something refers to them, never where they sit. */
const DEFINITIONS = new Set(['defs', 'filter', 'mask', 'clipPath', 'symbol'])
/** Path segments, points or characters an element draws itself (see MAX_SEGMENTS). */
function geometry(el: Element): number {
    switch (el.localName) {
        case 'path':
            return pathSegments(el.getAttribute('d') ?? '')
        case 'polyline':
        case 'polygon':
            return (el.getAttribute('points')?.match(NUMBER_TOKENS)?.length ?? 0) / 2
        case 'rect':
        case 'circle':
        case 'ellipse':
        case 'line':
            return 4
        case 'text':
        case 'tspan':
            return 20 * Array.from(el.childNodes).reduce((n, c) => n + (c.nodeType === Node.TEXT_NODE ? (c.textContent?.length ?? 0) : 0), 0)
        default:
            return 0
    }
}
/** The element's own value of an inherited property (its style first, then its attribute), or undefined. */
const ownValue = (name: string) => (el: Element) =>
    new RegExp(`(?:^|;)${name}:([^;]*)`).exec(el.getAttribute('style') ?? '')?.[1]?.trim() ?? el.getAttribute(name)?.trim() ?? undefined
/** What an element inherits that changes its cost: dashes, a stroke, and the fill and clip rules. */
type Inherited = {dash: number; stroke: string; fillRule: string; clipRule: string}

/**
 * How many times an engine runs each step of a filter (see MAX_RUNS): the last once, and every step once more for each
 * time a later step reads it (a merge's inputs and a composite's or blend's second input count; a drop shadow reads its
 * input twice). A step with no input named, or a name no earlier step gives, reads the step before it, as SVG says; one
 * nothing reads still runs once.
 */
function filterRuns(steps: Element[]): number[] {
    const runs = steps.map(() => 0)
    const source = (i: number, name: string | null): number => {
        const n = name?.trim()
        if (n && FILTER_INPUTS.has(n)) return -1
        if (n) for (let j = i - 1; j >= 0; j--) if (steps[j].getAttribute('result')?.trim() === n) return j
        return i - 1
    }
    for (let i = steps.length - 1; i >= 0; i--) {
        const step = steps[i]
        runs[i] = Math.max(runs[i], 1)
        const inputs =
            step.localName === 'feMerge' ? Array.from(step.children, (node) => node.getAttribute('in')) :
            step.localName === 'feFlood' ? [] :
            step.localName === 'feComposite' || step.localName === 'feBlend' ? [step.getAttribute('in'), step.getAttribute('in2')] :
            step.localName === 'feDropShadow' ? [step.getAttribute('in'), step.getAttribute('in')] :
            [step.getAttribute('in')]
        for (const name of inputs) {
            const j = source(i, name)
            if (j >= 0) runs[j] += runs[i]
        }
    }
    return runs
}
/** The shapes WebKit can clip with as one path, when a clip path holds just one of them (see CLIP_COST). */
const PLAIN_CLIP = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'])

const REFUSED = Symbol('refused')
/** True when the element is drawn on a layer of its own: translucent, blended or isolated. */
const layered = (el: Element) => {
    const style = el.getAttribute('style') ?? ''
    const opacity = /(?:^|;)opacity:([^;]*)/.exec(style)?.[1] ?? el.getAttribute('opacity')
    return (
        (opacity != null && parseFloat(opacity) < 1) ||
        /(?:^|;)mix-blend-mode:(?!normal)/.test(style) ||
        (el.hasAttribute('mix-blend-mode') && el.getAttribute('mix-blend-mode') !== 'normal') ||
        /(?:^|;)isolation:isolate/.test(style)
    )
}
type Anchor = {el: Element; scale: number} | null
/**
 * What the mark costs to draw (see MAX_DRAWN), or Infinity: a reference loop, too many elements or dashes, too many
 * segments (MAX_SEGMENTS, MAX_PATH_WORK), a filter of more than MAX_PRIMITIVES steps, a blur or outline that a transform
 * stretches past a quarter of the drawing (or a chain of them past half), a filter or mask region over MAX_REGION
 * drawings a side, or more painting work than MAX_PAINT. `mark` is the tree the page builds (asThePageParses). Each
 * element's own numbers are read once; the walk stops as soon as a budget is spent, so a file built to multiply can't
 * make the count itself slow (a 20,000-function transform read again at every copy took 16 s; round 4).
 */
function drawCost(mark: Element, size: number, [rootWidth, rootHeight]: [number, number]): number {
    const byId = new Map<string, Element>()
    for (const el of Array.from(mark.querySelectorAll('[id]'))) if (!byId.has(el.id)) byId.set(el.id, el)
    const target = (v: string | null) => (v ? byId.get(/#([\w-]+)/.exec(v)?.[1] ?? '') : undefined)
    const once = <T,>(fn: (el: Element) => T) => {
        const seen = new Map<Element, T>()
        return (el: Element): T => {
            if (seen.has(el)) return seen.get(el)!
            const v = fn(el)
            seen.set(el, v)
            return v
        }
    }
    const lengthOf = once(outlineLength)
    const segmentsOf = once(geometry)
    const dashOf = once(dashPeriod)
    const strokeOwn = once(ownValue('stroke'))
    const fillRuleOwn = once(ownValue('fill-rule'))
    const clipRuleOwn = once(ownValue('clip-rule'))
    const stretchOf = once((el) => stretch(el.getAttribute('transform')))
    const layerOf = once(layered)
    const measure = measurer(mark)
    const boxOf = once(measure.box)
    const own = (el: Element, from: Inherited): Inherited => ({
        dash: dashOf(el) ?? from.dash,
        stroke: strokeOwn(el) ?? from.stroke,
        fillRule: fillRuleOwn(el) ?? from.fillRule,
        clipRule: clipRuleOwn(el) ?? from.clipRule,
    })
    // The page can give the mark a stroke (Tailwind's `stroke-current`): a dash pattern counts unless the file says none
    // (40 circles dashed 0.00013 apart, with no stroke, took WebKit 15 s once the page added one; round 5).
    const ROOT: Inherited = {dash: 0, stroke: 'currentColor', fillRule: 'nonzero', clipRule: 'nonzero'}
    // A mask's or clip path's content inherits from where it sits, not from what uses it.
    const fromAncestors = once((el): Inherited => {
        const chain: Element[] = []
        for (let a = el.parentElement; a; a = a.parentElement) chain.unshift(a)
        return chain.reduce((from, a) => own(a, from), ROOT)
    })
    const effect = Math.max(1, size / 4)
    // A nested <svg>, or a <symbol> drawn by a <use>, scales what it holds from its viewBox to its size: the <use>'s,
    // else its own, else all of the viewport it sits in, as every engine draws one with no size (the logo's box let a
    // viewBox 100 times its size through; round 5). It is also the viewport a percentage is taken against: `vp` is that
    // viewport's size in its own units. Sizes and viewBoxes are as the cleaner wrote them (viewportLength, viewBoxOf).
    const viewport = (el: Element, sizer: Element, vp: [number, number]): [number, [number, number]] => {
        if (el === mark || (el.localName !== 'svg' && el.localName !== 'symbol')) return [1, vp]
        const dim = (name: string, i: 0 | 1) => {
            const v = sizer.getAttribute(name) ?? el.getAttribute(name)
            return v == null ? vp[i] : Number(v)
        }
        const [w, h] = [dim('width', 0), dim('height', 1)]
        const vb = viewBoxOf(el.getAttribute('viewBox'))
        return vb ? [Math.max(w / vb[2], h / vb[3]), [vb[2], vb[3]]] : [1, [w, h]]
    }
    // How big an element is on the logo, in the logo's units: its own box, or, inside a <use>'s copy, the <use>'s
    // (what the copy inherits there is the <use>'s, which the hidden copy of the mark can't show for the original).
    const extent = (el: Element, scale: number, anchor: Anchor): [number, number] => {
        const [w, h] = anchor ? boxOf(anchor.el) : boxOf(el)
        const k = anchor ? anchor.scale : scale
        return [w * k, h * k]
    }
    // A filter's or mask's region, in drawings: each side within MAX_REGION, and the area returned. Its units: a share
    // of the shape's box (the default), or the units of what it's on, where a percentage is of the viewport, in the
    // viewport's units, which the transforms between them stretch too (a percentage under a scale(20) counted once).
    const region = (el: Element, unitsName: string, scale: number, vp: [number, number], shape: () => [number, number]): number => {
        const user = el.getAttribute(unitsName) === 'userSpaceOnUse'
        const side = (name: string, i: 0 | 1, whole: number) => {
            const v = el.getAttribute(name)
            const share = v == null || v.endsWith('%')
            const n = v == null ? 1.2 : Math.abs(parseFloat(v)) / (share ? 100 : 1)
            return (user ? (share ? n * vp[i] * scale : n * scale) : n * shape()[i]) / whole
        }
        const w = side('width', 0, rootWidth)
        const h = side('height', 1, rootHeight)
        if (!(w <= MAX_REGION && h <= MAX_REGION)) throw REFUSED
        return w * h
    }
    let spent = 0
    let segments = 0
    let pathWork = 0
    let paint = 0
    const open = new Set<Element>()
    // `inClip`: inside a clip path's content, where the clip rule decides how a path is filled.
    const visit = (el: Element, from: Inherited, inheritedScale: number, vpOuter: [number, number], anchor: Anchor, inClip: boolean, sizer: Element = el): void => {
        if (open.has(el)) throw REFUSED
        const moved = stretchOf(el)
        const [fit, vp] = viewport(el, sizer, vpOuter)
        const scale = inheritedScale * moved * fit
        const here = own(el, from)
        const {dash, stroke} = here
        const dashed = dash > 0 && stroke !== 'none'
        // Text has no outline length to count dashes from (a huge font-size makes them uncountable), and a non-scaling
        // stroke lays its dashes out in screen pixels: a dashed outline on either is refused.
        if (dashed && TEXT_ELEMENTS.has(el.localName) && el.textContent?.trim()) throw REFUSED
        if (dashed && el.getAttribute('vector-effect') === 'non-scaling-stroke') throw REFUSED
        spent += 1 + (dashed ? lengthOf(el) / dash : 0)
        const drawn = segmentsOf(el)
        segments += drawn
        // Affinity writes clip-rule:evenodd on every export's root; it only matters in a clip path.
        if (!TEXT_ELEMENTS.has(el.localName)) pathWork += drawn * drawn * (here.fillRule === 'evenodd' || (inClip && here.clipRule === 'evenodd') ? 1 : NONZERO_SHARE)
        if (layerOf(el)) paint += LAYER_COST
        if (!(spent <= MAX_DRAWN && segments <= MAX_SEGMENTS && pathWork <= MAX_PATH_WORK && paint <= MAX_PAINT)) throw REFUSED
        open.add(el)
        for (const child of Array.from(el.children)) if (!DEFINITIONS.has(child.localName)) visit(child, here, scale, vp, anchor, inClip)
        if (el.localName === 'use') {
            const t = target(el.getAttribute('href') ?? el.getAttributeNS(XLINK_NS, 'href'))
            if (t) visit(t, here, scale, vp, anchor ?? {el, scale}, inClip, el)
        }
        const shape = () => extent(el, scale, anchor)
        // A viewport's own filter, mask or clip path works in the units around it, not the ones it sets up for what it
        // holds: no logo needs one there, so it's refused rather than counted twice.
        if (el !== mark && (el.localName === 'svg' || el.localName === 'symbol') && ['filter', 'mask', 'clip-path'].some((a) => target(el.getAttribute(a)))) throw REFUSED
        const filter = target(el.getAttribute('filter'))
        if (filter?.localName === 'filter') {
            const steps = Array.from(filter.children)
            const inputs = steps.reduce((n, step) => n + (step.localName === 'feMerge' ? step.children.length : 0), 0)
            if (open.has(filter) || steps.length + inputs > MAX_PRIMITIVES) throw REFUSED
            const runs = filterRuns(steps)
            const total = runs.reduce((a, b) => a + b, 0)
            if (!(total <= MAX_RUNS)) throw REFUSED
            // In the shape's units, a blur's or outline's size is a share of the shape's box.
            const unit = filter.getAttribute('primitiveUnits') === 'objectBoundingBox' ? () => Math.max(...shape()) : () => scale
            let reach = 0
            let work = 0
            steps.forEach((step, i) => {
                // A merge lays down each of its inputs.
                let cost = STEP_COST * (step.localName === 'feMerge' ? Math.max(1, step.children.length) : 1)
                for (const name of ['stdDeviation', 'radius']) {
                    const v = step.getAttribute(name)
                    if (!v) continue
                    const r = Math.max(...v.trim().split(/[\s,]+/).map((x) => Math.abs(Number(x)) * unit()))
                    if (!(r <= effect * 1.001)) throw REFUSED
                    reach += r
                    cost += (name === 'radius' ? OUTLINE_COST : BLUR_COST) * (r / size)
                }
                work += runs[i] * cost
            })
            // 32 steps at the cap each, a chain of them, drew 8 drawings' worth of outline: half the drawing in all.
            if (!(reach <= Math.max(2, size / 2) * 1.001)) throw REFUSED
            const area = region(filter, 'filterUnits', scale, vp, shape)
            if (!(area * total <= MAX_FILTER_BUFFERS)) throw REFUSED
            paint += area * work
        }
        for (const [name, units] of [['mask', 'maskContentUnits'], ['clip-path', 'clipPathUnits']] as const) {
            const t = target(el.getAttribute(name))
            if (!t || t.localName !== (name === 'mask' ? 'mask' : 'clipPath')) continue
            if (name === 'mask') paint += MASK_COST * region(t, 'maskUnits', scale, vp, shape)
            else {
                const kids = Array.from(t.children)
                const plain = kids.length === 1 && PLAIN_CLIP.has(kids[0].localName) && !kids[0].hasAttribute('clip-path') && !t.hasAttribute('clip-path')
                if (!plain) {
                    // WebKit's mask covers the clipped element's box, whatever the clip path holds.
                    const [w, h] = shape()
                    if (!(w / rootWidth <= MAX_REGION && h / rootHeight <= MAX_REGION)) throw REFUSED
                    paint += CLIP_COST * (w / rootWidth) * (h / rootHeight)
                }
            }
            if (!(paint <= MAX_PAINT)) throw REFUSED
            // Its content is drawn in the units of what it's on, or in shares of that one's box.
            const inside = t.getAttribute(units) === 'objectBoundingBox' ? Math.max(...shape()) : scale
            visit(t, fromAncestors(t), inside, vp, null, name === 'clip-path')
        }
        if (!(paint <= MAX_PAINT)) throw REFUSED
        open.delete(el)
    }
    try {
        visit(mark, ROOT, 1, [rootWidth, rootHeight], null, false)
    } catch {
        // REFUSED, or the stack running out on a chain of references: either way, too much to draw.
        return Infinity
    } finally {
        measure.done()
    }
    return spent
}

/**
 * The parser expands a DTD's entities before any limit here applies: a 0.38 MB file of one entity used 100,000 times
 * crashed WebKit's tab (round 5). Old Illustrator files name their namespaces this way, so entities stay when each is
 * plain text (no markup, no other entity, no outside file), there are few, and all of them expanded come to no more
 * than a file.
 */
function plainEntities(text: string): boolean {
    const declared = text.match(/<!ENTITY/gi)?.length ?? 0
    if (declared > 64) return false
    let read = 0
    let expanded = 0
    for (const [, param, name, dq, sq] of text.matchAll(/<!ENTITY\s+(%\s+)?([^\s%&;<>"']+)\s+(?:"([^"]*)"|'([^']*)')\s*>/g)) {
        const value = dq ?? sq ?? ''
        if (param || /[&<%]/.test(value)) return false
        read++
        expanded += (text.split(`&${name};`).length - 1) * value.length
        if (expanded > MAX_FILE) return false
    }
    return read === declared
}

export function toBrandMark(svgText: string): string | null {
    if (typeof DOMParser === 'undefined' || typeof document === 'undefined' || svgText.length > MAX_FILE || !/<svg[\s>]/i.test(svgText)) return null
    if (!plainEntities(svgText)) return null
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml')
    const root = doc.documentElement
    if (doc.getElementsByTagName('parsererror').length) return null
    // An SVG namespace, or none (a hand-written file; inline, the page puts it in SVG's): an element from any other
    // namespace is dropped even when its name is on the list.
    const known = (el: Element) => (el.namespaceURI === SVG_NS || el.namespaceURI === null) && ELEMENTS.has(el.localName.toLowerCase())
    if (root.localName.toLowerCase() !== 'svg' || !known(root)) return null
    // Every element, kept or not, is searched by each stylesheet rule: a file of more than a mark may draw is refused.
    const elements = doc.getElementsByTagName('*').length
    if (elements > MAX_DRAWN) return null

    // Ids are renumbered in document order (`dd-mark-1`, …): no name of the file's own survives, and none can meet the
    // page's. A reference to an id the file doesn't keep is dropped.
    const ids = new Map<string, string>()
    let tooDeep = false
    const number = (el: Element, depth: number) => {
        if (depth > MAX_DEPTH) return void (tooDeep = true)
        const id = el.getAttribute('id')
        if (id && /^[\w-]{1,64}$/.test(id) && !ids.has(id)) ids.set(id, `dd-mark-${ids.size + 1}`)
        for (const child of Array.from(el.children)) if (known(child)) number(child, depth + 1)
    }
    number(root, 0)
    if (tooDeep) return null
    const relink = (v: string) => v.replace(/url\(\s*['"]?#([\w-]+)['"]?\s*\)/gi, (_, id: string) => (ids.has(id) ? `url(#${ids.get(id)})` : ''))
    // Filter steps' result names are renumbered too (r1, …), so they can't carry words either. A step's own result is
    // renumbered even when it's called SourceGraphic, so that name only ever means the shape (see filterRuns).
    const results = new Map<string, string>()
    const renumber = (name: string) => results.get(name) ?? results.set(name, `r${results.size + 1}`).get(name)!
    const result = (name: string) => (FILTER_INPUTS.has(name) ? name : renumber(name))
    // Font names count as text: a different sentence in each of 40 font-family values got past the text cap (round 3).
    const families = new Set<string>()

    // <style> blocks: each rule's declarations go on what it matches, after one another in order, under the element's own.
    // Each rule is read once, and the work is capped: copying every rule's declarations to every element again crashed
    // Chromium's tab (round 4).
    const ruled = new Map<Element, [string, string][]>()
    let sheet = 0
    let matched = 0
    let searched = 0
    for (const style of Array.from(doc.getElementsByTagNameNS('*', 'style'))) {
        const css = (style.textContent ?? '').replace(/\/\*[\s\S]*?\*\//g, '')
        if ((sheet += css.length) > MAX_STYLESHEET) return null
        for (const rule of css.split('}')) {
            const [selector, body] = rule.split('{')
            // Classes, ids and element names, as exporters write them: each one search over the file, no more.
            if (!selector || !body || !/^\s*[\w.#*-]+(?:\s*,\s*[\w.#*-]+)*\s*$/.test(selector)) continue
            if ((searched += elements) > MAX_RULE_WORK) return null
            let matches: Element[] = []
            try {
                matches = Array.from(root.querySelectorAll(selector.trim()))
            } catch {
                continue
            }
            if ((matched += matches.length) > MAX_RULE_MATCHES) return null
            const own = [...new Map(declarations(body))]
            for (const el of matches) {
                const list = ruled.get(el)
                if (list) list.push(...own)
                else ruled.set(el, [...own])
            }
        }
    }

    const out = document.implementation.createDocument(SVG_NS, null, null)
    let textLength = 0
    const build = (src: Element, inText: boolean): Element => {
        const name = ELEMENTS.get(src.localName.toLowerCase())!
        const el = out.createElementNS(SVG_NS, name)
        const text = inText || TEXT_ELEMENTS.has(name)
        const inlineReferences = new Map<string, string>()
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
            if (!rule || el.hasAttribute(rule.name) || (rule.name === 'href' && el.hasAttributeNS(XLINK_NS, 'href'))) continue
            if (attr.value.length > (rule.kind === 'style' ? MAX_STYLE : LONG_VALUES.has(rule.name) ? Infinity : MAX_VALUE)) continue
            const ok =
                src === root && (rule.name === 'width' || rule.name === 'height') ? LENGTH :
                REGION_OWNERS.has(name) && REGION_ATTRIBUTES.has(rule.name) ? REGION :
                rule.ok
            if (!ok(attr.value)) continue
            const v = attr.value
            if (rule.kind === 'style') {
                // One declaration per property, the last, as CSS applies them (20,000 of them slowed the cost walk; round 4).
                const kept = [...new Map(declarations(v).map(([p, value]): [string, string] => [p, relink(value)]))]
                for (const [p, value] of kept) if (p === 'font-family') families.add(value)
                for (const [p, value] of kept) if (REFERENCES.includes(p)) inlineReferences.set(p, value)
                const shown = kept.filter(([p, value]) => value && !REFERENCES.includes(p))
                if (shown.length) el.setAttribute('style', styleText(shown))
            } else if (rule.name === 'font-family') {
                families.add(v.trim())
                el.setAttribute(rule.name, v)
            } else if (rule.name === 'result') el.setAttribute('result', renumber(v.trim()))
            else if (rule.name === 'in' || rule.name === 'in2') el.setAttribute(rule.name, result(v.trim()))
            else if (rule.kind === 'paint') el.setAttribute(rule.name, paint(v))
            else if (rule.kind === 'id') el.setAttribute('id', ids.get(v)!)
            else if (rule.kind === 'ref') {
                const linked = v.trim() === 'none' ? 'none' : relink(v.trim())
                if (linked) el.setAttribute(rule.name, linked)
            } else if (rule.kind === 'href') {
                const target = ids.get(v.trim().slice(1))
                if (target && xlink) el.setAttributeNS(XLINK_NS, 'xlink:href', `#${target}`)
                else if (target) el.setAttribute('href', `#${target}`)
            }
            // What the walk reads is written in one spelling, the one it read, or dropped where the engines would
            // ignore it: no engine can then read a different transform, viewBox or size from the one counted.
            else if (rule.name === 'transform') {
                const list = transformList(v)
                if (list?.length) el.setAttribute('transform', transformText(list))
            } else if (rule.name === 'viewBox') {
                const vb = viewBoxOf(v)
                if (vb) el.setAttribute('viewBox', vb.join(' '))
            } else if (REGION_OWNERS.has(name) && REGION_ATTRIBUTES.has(rule.name)) {
                const r = regionValue(v)
                if (r != null) el.setAttribute(rule.name, r)
            } else if (src !== root && VIEWPORTS.has(name) && (rule.name === 'width' || rule.name === 'height')) {
                const n = viewportLength(v)
                if (n != null) el.setAttribute(rule.name, n)
            } else el.setAttribute(rule.name, v.trim())
        }
        const fromRules = ruled.get(src)
        for (const [p, value] of fromRules ?? []) if (p === 'font-family') families.add(value)
        const ruledStyle = (fromRules ?? []).filter(([p]) => !REFERENCES.includes(p))
        if (ruledStyle.length) {
            // An inline style still beats the stylesheet, as in CSS.
            el.setAttribute('style', styleText([...new Map([...ruledStyle, ...declarations(el.getAttribute('style') ?? '')])]))
        }
        // A clip path, mask or filter from CSS: the inline style's, else the stylesheet's last, over the attribute; one
        // naming an id the file doesn't keep counts as none, as the engines treat it.
        const references = new Map<string, string>()
        for (const [p, value] of fromRules ?? []) if (REFERENCES.includes(p)) references.set(p, value.trim() === 'none' ? 'none' : relink(value.trim()))
        for (const [p, value] of inlineReferences) references.set(p, value)
        for (const [p, value] of references) {
            if (value) el.setAttribute(p, value)
            else el.removeAttribute(p)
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

    // The drawing's size, from the viewBox the mark keeps: read from the file by its exact name, a lowercase `viewbox`
    // (kept as the viewBox) left a 10-unit drawing costed as 256 (round 5).
    const viewBox = viewBoxOf(built.getAttribute('viewBox'))
    const rootBox: [number, number] = viewBox ? [viewBox[2], viewBox[3]] : [256, 256]
    const size = Math.min(...rootBox)
    // Blurs and outlines stay within a quarter of the drawing's shorter side (a 3000 radius froze Firefox; the longer
    // side of a 1e6:1 box let one through).
    const effect = (v: string) => v.trim().split(/[\s,]+/).map((n) => String(Math.min(Math.abs(Number(n)) || 0, Math.max(1, size / 4)))).join(' ')
    for (const el of [built, ...Array.from(built.getElementsByTagName('*'))]) {
        for (const name of ['stdDeviation', 'radius']) {
            const v = el.getAttribute(name)
            if (v != null) el.setAttribute(name, effect(v))
        }
    }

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

    if (textLength + [...families].join('').length > MAX_TEXT) return null
    const markup = new XMLSerializer().serializeToString(mark)
    if (markup.length > MAX_MARK) return null
    const drawn = asThePageParses(markup)
    return drawn && drawCost(drawn, size, rootBox) <= MAX_DRAWN ? markup : null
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
