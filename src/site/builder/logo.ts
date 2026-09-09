/**
 * The uploaded brand mark, made a Drydock mark: every fill and stroke becomes `currentColor`, so it renders in
 * primary-action on the example page, follows the theme, and ships in the export as an SVG that themes in code the
 * same way (Drydock's rule: logos are one color on currentColor). A multicolor logo becomes a silhouette on purpose.
 * The markup is also stripped of anything that could run: scripts, event handlers, foreign objects, external links.
 */
export function toBrandMark(svgText: string): string | null {
    if (!/<svg[\s>]/i.test(svgText)) return null
    let s = svgText
        .replace(/<\?xml[^>]*>/gi, '')
        .replace(/<!DOCTYPE[^>]*>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
        .replace(/\s(on\w+)=("[^"]*"|'[^']*')/gi, '')
        .replace(/\s(xlink:href|href)=("(?!#)[^"]*"|'(?!#)[^']*')/gi, '')
    // Presentation attributes: any painted fill/stroke → currentColor (`none` stays none, so outlines stay outlines).
    s = s.replace(/\s(fill|stroke)=("([^"]*)"|'([^']*)')/gi, (_m, attr: string, _q, a?: string, b?: string) => {
        const v = (a ?? b ?? '').trim().toLowerCase()
        return v === 'none' || v === 'transparent' ? ` ${attr}="none"` : ` ${attr}="currentColor"`
    })
    // Inline styles and <style> blocks: fill:/stroke: declarations likewise.
    s = s.replace(/(fill|stroke)\s*:\s*(?!none|transparent)[^;"'}]+/gi, '$1:currentColor')
    // Gradients and patterns can't be recolored; paint that referenced them is now currentColor, drop the defs.
    s = s.replace(/<(linearGradient|radialGradient|pattern)[\s\S]*?<\/\1>/gi, '')
    // The root paints currentColor by default so unattributed shapes pick it up too.
    s = s.replace(/<svg\b(?![^>]*\sfill=)/i, '<svg fill="currentColor"')
    return s
}

export const toDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
export const fromDataUrl = (url: string) => decodeURIComponent(url.replace(/^data:image\/svg\+xml[^,]*,/, ''))
