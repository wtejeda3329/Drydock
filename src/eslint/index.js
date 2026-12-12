/**
 * eslint-plugin-drydock — the house rules, enforced.
 *
 * Four things undo a design system quietly: a raw hex someone was in a hurry to paste, a text style assembled by
 * hand out of four utilities, a density token on the horizontal axis, and a class name built out of a template
 * literal that Tailwind never sees. The skill tells an agent not to do them; this catches them when it forgets,
 * and in a pull request from someone who never read it.
 *
 *   // eslint.config.js
 *   import drydock from 'drydock-design-system/eslint'
 *   export default [drydock.configs.recommended]
 *
 * Plain ESM with no dependencies, so it runs from the package as shipped. Rules read class names only where class
 * names live — a `className` attribute, an argument to cva / cn / clsx / twMerge (an object's keys included, which is
 * how clsx spells a conditional class), or a string that reads as a class list — never from prose in a string.
 */

const NAME = 'drydock'

// ---------------------------------------------------------------------------------------------- shared

/** The names that hold class lists. */
const CLASS_ATTRS = new Set(['className', 'class', 'classNames'])
const CLASS_FNS = new Set(['cva', 'cn', 'clsx', 'cx', 'twMerge', 'twJoin', 'classNames'])

/** The spacing scale's shape: 4xs … xs, sm, md, lg, xl … 23xl. Deliberately a shape, not a list — the scale grows. */
const SPACING_TOKEN = /^(?:\d*xs|sm|md|lg|\d*xl)$/

/** Utilities that take a colour. */
const COLOR_PROP = /^-?(?:bg|text|border|border-[xytrbl]|divide|outline|ring|ring-offset|fill|stroke|shadow|from|via|to|decoration|caret|accent|placeholder)$/
/**
 * Utilities that take a space, and therefore have a token. Positional offsets (top / left / inset / translate) are
 * deliberately absent: they place one thing against another, which is geometry, not rhythm, and the scale has nothing
 * to say about a tooltip arrow that must sit 6px outside its popup.
 */
const SPACE_PROP = /^-?(?:p[xytrbl]?|m[xytrbl]?|gap|gap-[xy]|space-[xy])$/
const RADIUS_PROP = /^rounded(?:-(?:[tbrl]|[tb][lr]|[se]|[tb][se]|[se][se]))?$/

const HAS_COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/
/** A bare length: what a token would have said instead. `var()`, `env()`, `calc()`, `%` and keywords are not. */
const BARE_LENGTH = /^-?\d+(?:\.\d+)?(?:px|rem|em)?$/

/** Splits a class string into class names, keeping arbitrary values (which may contain spaces) in one piece. */
function classNames(value) {
    const out = []
    let token = ''
    let depth = 0
    for (const ch of value) {
        if (ch === '[' || ch === '(') depth++
        else if (ch === ']' || ch === ')') depth--
        if (depth === 0 && /\s/.test(ch)) {
            if (token) out.push(token)
            token = ''
        } else token += ch
    }
    if (token) out.push(token)
    return out
}

/** Props whose own name has a hyphen. Matched before the first-hyphen cut, which would read `gap-y-md` as `gap` + `y-md`. */
const TWO_PART_PROP = /^(-?(?:gap-[xy]|space-[xy]|border-[xytrbl]|divide-[xy]|ring-offset))-(.+)$/s

/** The class without its variants: the last `:` outside brackets, so `hover:[color:#f00]` keeps `[color:#f00]`. */
function withoutVariants(name) {
    let depth = 0
    let cut = -1
    for (let i = 0; i < name.length; i++) {
        const ch = name[i]
        if (ch === '[' || ch === '(') depth++
        else if (ch === ']' || ch === ')') depth--
        else if (ch === ':' && depth === 0) cut = i
    }
    return name.slice(cut + 1)
}

/**
 * `hover:md:bg-[#fff]` → {prop: 'bg', arbitrary: '#fff', base: 'bg-[#fff]'}; `py-density-md` → {prop: 'py', value: 'density-md'};
 * `gap-y-md` → {prop: 'gap-y', value: 'md'}; `[color:#f00]` → {prop: 'color', arbitrary: '#f00', property: true}.
 * The important mark (`!` before or after) and an opacity or line-height modifier after the brackets (`/50`, `/[20px]`)
 * are not part of the value.
 */
function parseClass(name) {
    const base = withoutVariants(name).replace(/^!/, '').replace(/!$/, '')
    const property = base.match(/^\[(-*[a-zA-Z][\w-]*):(.+)\]$/s)
    if (property) return {base, prop: property[1], arbitrary: property[2], property: true}
    const open = base.indexOf('-[')
    if (open > 0) {
        let depth = 0
        for (let i = open + 1; i < base.length; i++) {
            if (base[i] === '[') depth++
            else if (base[i] === ']' && --depth === 0) {
                const rest = base.slice(i + 1)
                if (rest === '' || /^\/(?:[\w.]+|\[[^\]]*\]|\([^)]*\))$/.test(rest)) return {base, prop: base.slice(0, open), arbitrary: base.slice(open + 2, i)}
                break
            }
        }
    }
    const two = base.match(TWO_PART_PROP)
    if (two) return {base, prop: two[1], value: two[2]}
    // Otherwise the prop ends at the first hyphen after a negative's own: `py-density-md` → `py`, `-mt-md` → `-mt`.
    const first = base.indexOf('-', 1)
    if (first < 1) return {base, prop: base, value: ''}
    return {base, prop: base.slice(0, first), value: base.slice(first + 1)}
}

/**
 * Every string a class name could be hiding in, under `node`: the attribute's literal, the arms of a conditional,
 * the arguments of cn() (and the keys of an object among them) and the arrays and variant objects inside cva().
 */
function* strings(node, seen = new Set()) {
    if (!node || typeof node.type !== 'string' || seen.has(node)) return
    seen.add(node)
    switch (node.type) {
        case 'Literal':
            if (typeof node.value === 'string') yield {node, value: node.value}
            return
        case 'JSXExpressionContainer':
            yield* strings(node.expression, seen)
            return
        case 'TemplateLiteral':
            for (const q of node.quasis) yield {node: q, value: q.value.cooked ?? q.value.raw}
            for (const e of node.expressions) yield* strings(e, seen)
            return
        case 'ConditionalExpression':
            yield* strings(node.consequent, seen)
            yield* strings(node.alternate, seen)
            return
        case 'LogicalExpression':
        case 'BinaryExpression':
            yield* strings(node.left, seen)
            yield* strings(node.right, seen)
            return
        case 'ArrayExpression':
            for (const el of node.elements) yield* strings(el, seen)
            return
        case 'ObjectExpression':
            for (const p of node.properties) if (p.type === 'Property') yield* strings(p.value, seen)
            return
        case 'CallExpression':
            yield* callStrings(node, seen)
            return
        default:
            return
    }
}

const calleeName = (node) => (node.callee.type === 'Identifier' ? node.callee.name : node.callee.type === 'MemberExpression' && node.callee.property.type === 'Identifier' ? node.callee.property.name : '')

/**
 * The keys of an object passed straight to cn / clsx: `clsx({'font-bold py-md': active})` is a class list in the key,
 * and the value only says when. Not cva's: its keys are variant names (`size`, `md`), and its classes are the values.
 */
function* objectKeys(call, arg, seen) {
    if (arg.type !== 'ObjectExpression' || calleeName(call) === 'cva') return
    for (const p of arg.properties) {
        if (p.type !== 'Property') continue
        if (p.computed) yield* strings(p.key, seen)
        else if (p.key.type === 'Literal' && typeof p.key.value === 'string') yield {node: p.key, value: p.key.value}
    }
}

/** Every class string in a call to a class function: its arguments, and the keys of an object among them. */
function* callStrings(node, seen = new Set()) {
    if (!CLASS_FNS.has(calleeName(node))) return
    for (const a of node.arguments) {
        yield* objectKeys(node, a, seen)
        yield* strings(a, seen)
    }
}

/** Prefixes that make a string recognisably a class list rather than a sentence. */
const UTILITY_PREFIX = /^-?(?:flex|grid|block|inline|hidden|absolute|relative|fixed|sticky|items|justify|self|content|place|p[xytrbl]?|m[xytrbl]?|gap|space|w|h|size|min|max|rounded|border|bg|text|font|leading|tracking|shadow|opacity|overflow|cursor|transition|duration|ease|translate|rotate|scale|outline|ring|z|order|basis|grow|shrink|col|row|aspect|object|whitespace|break|truncate|list|backdrop|blur|pointer|select|isolate|sr|not|group|peer|data|aria|hover|focus|active|disabled|md|lg|sm|xl)(?:-|$|:)/

/**
 * Whether a bare string is a class list. Class names have no capitals and no sentence punctuation, so prose fails on
 * its first word; a lone token (`"py-density-md"` quoted in the docs) is not enough either, because documentation
 * naming a class is not code using it. Three-plus tokens, two of them recognisable, is the line.
 */
function looksLikeClasses(value) {
    if (!value || /[A-Z]|[,;?!]|\.\s|\s'/.test(value)) return false
    const tokens = value.trim().split(/\s+/)
    if (tokens.length < 3) return false
    if (!tokens.every((t) => /^[!-]?[a-z0-9][a-z0-9:_[\]/.%#(),=+*-]*$/.test(t))) return false
    return tokens.filter((t) => UTILITY_PREFIX.test(t.slice(t.lastIndexOf(':') + 1)) || UTILITY_PREFIX.test(t)).length >= 2
}

/**
 * Runs `visit(value, node)` over every class string in the file. A string inside `className={cn('…')}` is reachable
 * from both the attribute and the call, so each node is visited once. A bare string literal anywhere else is visited
 * too when it reads as a class list — `const pill = 'flex items-center rounded-pill py-2xs'` is a class list wherever
 * it is declared, and a rule that only looked inside JSX would miss every shared style constant in the codebase.
 */
function classVisitor(rawVisit) {
    const done = new Set()
    const visit = (value, node) => {
        if (done.has(node)) return
        done.add(node)
        rawVisit(value, node)
    }
    const fromCall = (node) => {
        for (const s of callStrings(node)) visit(s.value, s.node)
    }
    return {
        JSXAttribute(node) {
            const name = node.name.type === 'JSXIdentifier' ? node.name.name : ''
            if (!CLASS_ATTRS.has(name) || !node.value) return
            for (const s of strings(node.value)) visit(s.value, s.node)
        },
        CallExpression: fromCall,
        Literal(node) {
            if (typeof node.value === 'string' && looksLikeClasses(node.value)) visit(node.value, node)
        },
        TemplateElement(node) {
            const value = node.value.cooked ?? node.value.raw
            if (looksLikeClasses(value)) visit(value, node)
        },
    }
}

/** Every class rule takes the same option: names this project has decided are right as written, with a comment saying why. */
const ALLOW_SCHEMA = [{type: 'object', properties: {allow: {type: 'array', items: {type: 'string'}}}, additionalProperties: false}]
const allowed = (context) => new Set(context.options[0]?.allow ?? [])

const rule = (description, create, schema = ALLOW_SCHEMA) => ({meta: {type: 'problem', docs: {description, url: 'https://drydock.design/anchors/tokens'}, schema}, create})

// ---------------------------------------------------------------------------------------------- rules

const noRawValues = rule(
    'Use tokens, never a raw colour, space or radius',
    (context) => {
        const allow = allowed(context)
        const report = (node, messageId, data) => context.report({node, message: MESSAGES[messageId](data)})

        const checkClass = (value, node) => {
            for (const name of classNames(value)) {
                if (allow.has(name)) continue
                const {prop, arbitrary, property} = parseClass(name)
                if (arbitrary !== undefined) {
                    if (/var\(|env\(|theme\(/.test(arbitrary)) continue // a token by another spelling
                    if (property && prop.startsWith('--')) continue // setting a custom property IS the token mechanism
                    if ((property || COLOR_PROP.test(prop)) && HAS_COLOR.test(arbitrary)) { report(node, 'color', {name}); continue }
                    if (SPACE_PROP.test(prop) && BARE_LENGTH.test(arbitrary)) { report(node, 'space', {name, prop}); continue }
                    if (RADIUS_PROP.test(prop) && BARE_LENGTH.test(arbitrary)) { report(node, 'radius', {name}); continue }
                }
                // A colour written into the class some other way (`drop-shadow-[0_0_4px_#000]`): the rest, class by
                // class, so a legitimate arbitrary value beside it in the same string no longer hides it.
                if (HAS_COLOR.test(name) && !/var\(--/.test(name) && !/^#\w+$/.test(name)) report(node, 'rawColor', {name})
            }
        }

        const classes = classVisitor(checkClass)
        return {
            ...classes,
            JSXAttribute(node) {
                const name = node.name.type === 'JSXIdentifier' ? node.name.name : ''
                if (CLASS_ATTRS.has(name)) {
                    classes.JSXAttribute(node) // through the shared visitor, so a string reachable two ways reports once
                    return
                }
                if (name !== 'style' || node.value?.type !== 'JSXExpressionContainer') return
                const obj = node.value.expression
                if (obj.type !== 'ObjectExpression') return
                for (const p of obj.properties) {
                    if (p.type !== 'Property') continue
                    const key = p.key.type === 'Identifier' ? p.key.name : p.key.type === 'Literal' ? String(p.key.value) : ''
                    if (key.startsWith('--')) continue // setting a custom property IS the token mechanism
                    if (p.value.type === 'Literal' && typeof p.value.value === 'string' && HAS_COLOR.test(p.value.value) && !/var\(--/.test(p.value.value)) report(p.value, 'styleColor', {key})
                }
            },
        }
    },
)

const useTextStyles = rule('Set text with one composite class, not four utilities', (context) => {
    const allow = allowed(context)
    const check = (value, node) => {
        for (const name of classNames(value)) {
            if (allow.has(name)) continue
            const {base, prop, arbitrary, value: v} = parseClass(name)
            if (prop === 'font' && (/^(?:thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(v ?? '') || /^\d+$/.test(arbitrary ?? ''))) context.report({node, message: MESSAGES.weight({name: base})})
            else if (prop === 'text' && /^(?:xs|sm|base|lg|xl|[2-9]xl)$/.test(v ?? '')) context.report({node, message: MESSAGES.tailwindSize({name: base})})
            else if (arbitrary !== undefined && !/var\(/.test(arbitrary) && ((prop === 'text' && !HAS_COLOR.test(arbitrary)) || prop === 'leading' || prop === 'tracking' || prop === 'font')) context.report({node, message: MESSAGES.typeArbitrary({name: base})})
        }
    }
    return classVisitor(check)
})

const spacingAxis = rule('Vertical padding follows density; horizontal padding does not', (context) => {
    const allow = allowed(context)
    const Y = /^-?(?:py|pt|pb|gap-y|space-y)$/
    const X = /^-?(?:px|pl|pr|gap-x|space-x)$/
    const check = (value, node) => {
        for (const name of classNames(value)) {
            if (allow.has(name)) continue
            const {base, prop, value: v} = parseClass(name)
            if (v === undefined || !v) continue
            const axisProp = Y.test(prop) ? 'y' : X.test(prop) ? 'x' : null
            if (!axisProp) continue
            if (axisProp === 'y' && SPACING_TOKEN.test(v)) context.report({node, message: MESSAGES.yAxis({name: base, fixed: `${prop}-density-${v}`})})
            if (axisProp === 'x' && v.startsWith('density-') && SPACING_TOKEN.test(v.slice(8))) context.report({node, message: MESSAGES.xAxis({name: base, fixed: `${prop}-${v.slice(8)}`})})
        }
    }
    return classVisitor(check)
})

const literalClassNames = rule('Tailwind only generates the class names it can read', (context) => {
    const glued = (node) => {
        // An expression is glued into a class name when the text beside it does not break on whitespace.
        for (let i = 0; i < node.expressions.length; i++) {
            const before = node.quasis[i].value.cooked ?? ''
            const after = node.quasis[i + 1].value.cooked ?? ''
            const openEnded = before !== '' && !/\s$/.test(before)
            const closedEnded = after !== '' && !/^\s/.test(after)
            if (openEnded || closedEnded) return node.expressions[i]
        }
        return null
    }
    const seen = new Set()
    const walk = (node) => {
        if (!node || seen.has(node)) return
        seen.add(node)
        if (node.type === 'TemplateLiteral') {
            const at = glued(node)
            if (at) context.report({node: at, message: MESSAGES.interpolated({})})
            for (const e of node.expressions) walk(e)
            return
        }
        if (node.type === 'BinaryExpression' && node.operator === '+') {
            const left = node.left
            if (left.type === 'Literal' && typeof left.value === 'string' && left.value !== '' && !/\s$/.test(left.value)) context.report({node, message: MESSAGES.interpolated({})})
            walk(node.left)
            walk(node.right)
            return
        }
        // `cn({[\`bg-${tone}-action\`]: on})`: a computed key of an object passed to cn / clsx is a class name (not cva's)
        if (node.type === 'CallExpression' && CLASS_FNS.has(calleeName(node)) && calleeName(node) !== 'cva') {
            for (const a of node.arguments) if (a.type === 'ObjectExpression') for (const p of a.properties) if (p.type === 'Property' && p.computed) walk(p.key)
        }
        for (const key of ['expression', 'consequent', 'alternate', 'left', 'right']) if (node[key]) walk(node[key])
        for (const key of ['elements', 'arguments']) if (Array.isArray(node[key])) for (const el of node[key]) walk(el)
        if (node.type === 'ObjectExpression') for (const p of node.properties) if (p.type === 'Property') walk(p.value)
    }
    return {
        JSXAttribute(node) {
            const name = node.name.type === 'JSXIdentifier' ? node.name.name : ''
            if (CLASS_ATTRS.has(name) && node.value) walk(node.value)
        },
        CallExpression(node) {
            if (CLASS_FNS.has(calleeName(node))) walk(node)
        },
        // A class list built from a template anywhere else — a shared constant, a style map — is as unreadable to
        // Tailwind as one in a className: `const pill = \`rounded-pill bg-${tone}-action\``. It counts when its text
        // reads as a class list, or when an expression is glued to a utility's prefix (`text-${tone}`) where a class
        // list would be kept; a URL, a CSS value or a sentence does neither. One inside a className or a class
        // function was walked from there.
        TemplateLiteral(node) {
            if (!seen.has(node) && readsAsClasses(node)) walk(node)
        },
    }
})

/** A utility's prefix, just before an interpolation: `bg-`, `hover:text-`, `py-density-`. Prefixes that take a token. */
const GLUED_PREFIX = /(?:^|\s)(?:[\w-]+:)*-?(?:bg|text|border(?:-[xytrbl])?|divide|outline|ring(?:-offset)?|fill|stroke|from|via|to|decoration|caret|accent|placeholder|shadow|p[xytrbl]?|m[xytrbl]?|gap(?:-[xy])?|space-[xy]|rounded(?:-[a-z]+)?|font|leading|tracking|opacity|z)-(?:[a-z0-9]+-)*$/

/**
 * Whether a template is a lookup key or a function's argument: `colors[\`text-on-${role}\`]` and `v(\`text-on-${role}\`)`
 * name a token, and a token's name is spelled like a class. Seen through `a ? b : c`, `a ?? b` and TypeScript's casts.
 */
function isKeyOrArgument(node) {
    let child = node
    let parent = node.parent
    while (parent && /^(?:ConditionalExpression|LogicalExpression|TSAsExpression|TSSatisfiesExpression|TSNonNullExpression)$/.test(parent.type)) {
        child = parent
        parent = parent.parent
    }
    if (!parent) return false
    if (parent.type === 'MemberExpression' || parent.type === 'Property' || parent.type === 'PropertyDefinition') return parent.computed && (parent.property ?? parent.key) === child
    if (parent.type === 'CallExpression' || parent.type === 'NewExpression') return parent.arguments.includes(child)
    return parent.type === 'TaggedTemplateExpression'
}

/**
 * Whether a template literal's static text is a class list (see `looksLikeClasses`), or, where a class list would be
 * kept (a constant, a map's value, an array, a return), glues a utility's prefix to an expression.
 */
function readsAsClasses(node) {
    const quasis = node.quasis.map((q) => q.value.cooked ?? '')
    if (looksLikeClasses(quasis.join(' '))) return true
    return !isKeyOrArgument(node) && quasis.slice(0, -1).some((q) => GLUED_PREFIX.test(q))
}

// One place for the wording, because the message is the whole value of a lint rule: it has to say what to write instead.
const MESSAGES = {
    color: ({name}) => `\`${name}\` paints a raw colour. Every colour is a token: use a semantic name (bg-primary-action, text-text-secondary, border-stroke-subtle) or var(--dd-…) inside the brackets. The names are in generated/tailwind.theme.css, or drydock.json.`,
    rawColor: ({name}) => `\`${name}\` holds a raw colour. Use a token name, or var(--dd-…) if the utility needs a value.`,
    space: ({name, prop}) => `\`${name}\` is a raw space. Use the scale: ${prop}-xs … ${prop}-md … ${prop}-3xl, or ${prop}-density-md on the vertical axis.`,
    radius: ({name}) => `\`${name}\` is a raw radius. Use rounded-sm / rounded-md / rounded-lg / rounded-pill, or a rounded-button-* token on a control.`,
    styleColor: ({key}) => `\`${key}\` is a raw colour. Inline styles may reference tokens — style={{${key}: 'var(--dd-primary-action)'}} — but never a literal.`,
    weight: ({name}) => `\`${name}\` sets a weight by hand. One composite class sets family, size, line height and weight together: header-2xl-semibold, body-md, display-5xl-bold. The full list is the @utility blocks in styles/utilities.css.`,
    tailwindSize: ({name}) => `\`${name}\` is Tailwind's own size scale, not Drydock's — it silently ignores the brand. Use a composite text class: body-sm, header-xl-semibold, display-3xl.`,
    typeArbitrary: ({name}) => `\`${name}\` sets type by hand. Use a composite text class (header-md-medium, body-xs); if a line height must deviate, reference a --dd-lh-* token.`,
    yAxis: ({name, fixed}) => `\`${name}\` pins the vertical axis. Vertical padding and gaps follow density so the user can set the rhythm: \`${fixed}\`.`,
    xAxis: ({name, fixed}) => `\`${name}\` puts density on the horizontal axis. Horizontal padding is fixed and brand-scoped: \`${fixed}\`.`,
    interpolated: () => `A class name built by interpolation. Tailwind generates only what it can read literally, so this produces no CSS — write out the complete class names and pick between them.`,
}

const rules = {
    'no-raw-values': noRawValues,
    'use-text-styles': useTextStyles,
    'spacing-axis': spacingAxis,
    'literal-class-names': literalClassNames,
}

const plugin = {meta: {name: `eslint-plugin-${NAME}`, version: '1.0.0'}, rules, configs: {}}
plugin.configs.recommended = {
    name: 'drydock/recommended',
    files: ['**/*.{ts,tsx,js,jsx,mts,mjs}'],
    plugins: {[NAME]: plugin},
    // Every rule reads JSX, and a project that has not configured a parser (a plain React app, or this config on its
    // own) would otherwise fail to parse before a rule ever runs. No `parser` is named, so a TypeScript project's own
    // parser is left exactly where it is.
    languageOptions: {ecmaVersion: 'latest', sourceType: 'module', parserOptions: {ecmaFeatures: {jsx: true}}},
    rules: Object.fromEntries(Object.keys(rules).map((r) => [`${NAME}/${r}`, 'error'])),
}

export default plugin
export {rules}
