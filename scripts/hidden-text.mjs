// Text a person reading the source (or Storybook, or GitHub's view of a file) wouldn't see, but an agent reading the
// file would: the package build refuses it in what ships, and the deploy check in every tracked file (the security
// reviews, 2026-12-17: a zero-width or bidi character, a Unicode tag character, an MDX comment or expression, an HTML
// comment, a hidden element or a link definition could each carry a line to agents that no reviewer saw).

/**
 * Characters that draw nothing or reorder what's around them: every format character (bidi controls, zero-width marks,
 * the soft hyphen, the BOM, the tag characters used to smuggle ASCII), private-use and unassigned code points,
 * variation selectors other than emoji's U+FE0F, and the blank Hangul fillers. Run on text that ships or steers agents.
 */
const HIDDEN = /[\p{Cf}\p{Co}\p{Cn}\u{FE00}-\u{FE0E}\u{E0100}-\u{E01EF}\u3164\u115F\u1160\uFFA0]/gu

/** Each hidden character in `text`, as `U+XXXX on line N`. */
export function hiddenCharacters(text) {
    const found = []
    for (const m of text.matchAll(HIDDEN)) {
        const line = text.slice(0, m.index).split('\n').length
        found.push(`U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} on line ${line}`)
    }
    return found
}

// Markdown and MDX that render as nothing. Code (fenced, or `inline`) is left alone: it shows as written. A web address
// in angle brackets (<https://…>) shows too, and so do these few inline tags.
const SHOWN_TAGS = /^\/?(?:kbd|br|sup|sub|code|em|strong|b|i|details|summary)\b/
const MARKDOWN = {
    'an HTML comment': /<!--/,
    'a link definition': /^\s{0,3}\[[^\]]+\]:\s/,
    'an HTML element': /<(?!https?:\/\/|mailto:)(\/?[a-zA-Z][^>]*)>/,
}
const MDX = {
    'an MDX expression or comment': /[{}]/,
    'an MDX export': /^\s*export\s/,
}

/** What in a Markdown (or, with `mdx`, an MDX) file would render as nothing, by line; empty when it all shows. */
export function hiddenMarkdown(text, {mdx = false} = {}) {
    const found = []
    const rules = mdx ? {...MARKDOWN, ...MDX} : MARKDOWN
    let fence = null
    text.split('\n').forEach((line, i) => {
        const open = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
        if (open && (!fence || (open[0] === fence[0] && open.length >= fence.length))) {
            fence = fence ? null : open
            return
        }
        if (fence) return
        const shown = line.replace(/(`+)[\s\S]*?\1/g, '')
        for (const [what, rule] of Object.entries(rules)) {
            const m = rule.exec(shown)
            if (m && !(what === 'an HTML element' && SHOWN_TAGS.test(m[1]))) found.push(`${what} on line ${i + 1}`)
        }
    })
    return found
}
