// Text a person reading the source (or Storybook, or GitHub's view of a file) wouldn't see, but an agent reading the
// file would: the package build refuses it in what ships, and the deploy check in every tracked file (the security
// reviews, 2026-12-17: a zero-width or bidi character, a Unicode tag character, an MDX comment or expression, an HTML
// comment, a hidden element or a link definition could each carry a line to agents that no reviewer saw).

/**
 * Characters that draw nothing or reorder what's around them: every format character (bidi controls, zero-width marks,
 * the soft hyphen, the BOM, the tag characters used to smuggle ASCII), private-use and unassigned code points,
 * variation selectors other than emoji's U+FE0F, the blank Hangul fillers, and the line and paragraph separators, control
 * characters and a carriage return without its line feed: JavaScript ends a comment at each of those last ones, where an
 * editor or a diff shows one line (round 5). Run on text that ships or steers agents.
 */
const HIDDEN = /[\p{Cf}\p{Co}\p{Cn}\u{FE00}-\u{FE0E}\u{E0100}-\u{E01EF}\u3164\u115F\u1160\uFFA0\u2028\u2029\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]|\r(?!\n)/gu

/** Each hidden character in `text`, as `U+XXXX on line N`. */
export function hiddenCharacters(text) {
    const found = []
    for (const m of text.matchAll(HIDDEN)) {
        const line = text.slice(0, m.index).split('\n').length
        found.push(`U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} on line ${line}`)
    }
    return found
}

// The Markdown is parsed, not read line by line: a line-by-line reader took a fence indented four spaces, a fence a list
// item had already closed, a closing fence with words after it, or an escaped backtick for code, and skipped what a
// renderer showed as a hidden definition (round 5). micromark follows CommonMark, as GitHub and Storybook do. Loaded
// when there is something to parse: `deploy-check.mjs --before-install` imports this file before anything is installed.
let parse = null
try {
    const [{fromMarkdown}, {gfm}, {gfmFromMarkdown}] = await Promise.all([import('mdast-util-from-markdown'), import('micromark-extension-gfm'), import('mdast-util-gfm')])
    // MDX turns off indented code and HTML: there an indented line is prose and a tag is JSX, so a guide is parsed that
    // way and its tags and braces are left in the text, where they're refused below.
    const mdxSyntax = {disable: {null: ['codeIndented', 'htmlFlow', 'htmlText', 'autolink']}}
    parse = (text, mdx) => fromMarkdown(text, {extensions: [gfm(), ...(mdx ? [mdxSyntax] : [])], mdastExtensions: [gfmFromMarkdown()]})
} catch {
    // Not installed yet.
}

/** The few inline tags that show their content, bare: `<b hidden>` hides, so a shown tag takes no attributes. */
const SHOWN_TAG = /^<\/?(?:kbd|br|sup|sub|code|em|strong|b|i)\s*\/?>$/i
const shownHtml = (html) => !/<[!?]/.test(html) && [...html.matchAll(/<[^>]*>?/g)].every((m) => SHOWN_TAG.test(m[0]))

/**
 * What in a Markdown (or, with `mdx`, an MDX usage guide's) text would render as nothing, by line; empty when it all
 * shows: an HTML comment, declaration or element other than a bare shown tag; a link definition or footnote (GitHub
 * drops one nothing points at); a link's title (it shows only under a resting pointer); an image's description past a
 * badge's few words; a character reference to a hidden character; in a guide, an MDX expression, element, import or
 * export. Code, fenced or inline, shows as written. A guide is read both ways, because Storybook shows it as MDX and the
 * package ships it as Markdown: a fence indented four spaces is code in MDX and prose in Markdown.
 */
export function hiddenMarkdown(text, {mdx = false} = {}) {
    if (!parse) throw new Error('scripts/hidden-text.mjs needs the installed packages: run npm ci --ignore-scripts first')
    const found = new Set()
    const add = (what, node) => found.add(`${what} on line ${node.position?.start.line ?? '?'}`)
    const visit = (node, mdx) => {
        if (node.type === 'definition' || node.type === 'footnoteDefinition') add('a link definition', node)
        if (node.type === 'html' && !shownHtml(node.value)) add(/^\s*<[!?]/.test(node.value) ? 'an HTML comment or declaration' : 'an HTML element', node)
        if ((node.type === 'link' || node.type === 'image') && node.title) add('a link title', node)
        if ((node.type === 'image' || node.type === 'imageReference') && (node.alt ?? '').length > 40) add('an image description', node)
        if (node.type === 'text') {
            // The parser decodes `&#x200B;` and its kin: a reference to a hidden character hides as the character does.
            if (new RegExp(HIDDEN.source, 'u').test(node.value)) add('a hidden character, or a reference to one', node)
            // A definition the parser read as text here would still be one to another renderer.
            if (/\]:/.test(node.value)) add('a link definition', node)
            if (mdx) {
                if (/[{}]/.test(node.value)) add('an MDX expression or comment', node)
                if (/<[A-Za-z/!?>]/.test(node.value.replace(/<\/?(?:kbd|br|sup|sub|code|em|strong|b|i)\s*\/?>/gi, ''))) add('an MDX element', node)
            }
        }
        if (mdx && node.type === 'paragraph' && node.children[0]?.type === 'text' && /^\s*(?:import|export)\s/.test(node.children[0].value)) add('an MDX import or export', node)
        for (const child of node.children ?? []) visit(child, mdx)
    }
    visit(parse(text, false), false)
    if (mdx) visit(parse(text, true), true)
    return [...found]
}
