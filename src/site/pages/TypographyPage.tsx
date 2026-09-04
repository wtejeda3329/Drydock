import {useState} from 'react'

/* ── data ──────────────────────────────────────────────────────── */

interface StyleRow {
    label: string
    className: string
}

interface StyleGroup {
    name: string
    rows: StyleRow[]
}

const displayStyles: StyleGroup[] = [
    {name: 'Display 2xl', rows: [
        {label: 'Light', className: 'display-2xl-light'},
        {label: 'Regular', className: 'display-2xl'},
        {label: 'Medium', className: 'display-2xl-medium'},
        {label: 'Semibold', className: 'display-2xl-semibold'},
        {label: 'Bold', className: 'display-2xl-bold'},
        {label: 'ExtraBold', className: 'display-2xl-extrabold'},
    ]},
    {name: 'Display xl', rows: [
        {label: 'Light', className: 'display-xl-light'},
        {label: 'Regular', className: 'display-xl'},
        {label: 'Medium', className: 'display-xl-medium'},
        {label: 'Semibold', className: 'display-xl-semibold'},
        {label: 'Bold', className: 'display-xl-bold'},
        {label: 'ExtraBold', className: 'display-xl-extrabold'},
    ]},
    {name: 'Display lg', rows: [
        {label: 'Light', className: 'display-lg-light'},
        {label: 'Regular', className: 'display-lg'},
        {label: 'Medium', className: 'display-lg-medium'},
        {label: 'Semibold', className: 'display-lg-semibold'},
        {label: 'Bold', className: 'display-lg-bold'},
        {label: 'ExtraBold', className: 'display-lg-extrabold'},
    ]},
    {name: 'Display md', rows: [
        {label: 'Light', className: 'display-md-light'},
        {label: 'Regular', className: 'display-md'},
        {label: 'Medium', className: 'display-md-medium'},
        {label: 'Semibold', className: 'display-md-semibold'},
        {label: 'Bold', className: 'display-md-bold'},
        {label: 'ExtraBold', className: 'display-md-extrabold'},
    ]},
    {name: 'Display sm', rows: [
        {label: 'Light', className: 'display-sm-light'},
        {label: 'Regular', className: 'display-sm'},
        {label: 'Medium', className: 'display-sm-medium'},
        {label: 'Semibold', className: 'display-sm-semibold'},
        {label: 'Bold', className: 'display-sm-bold'},
        {label: 'ExtraBold', className: 'display-sm-extrabold'},
    ]},
]

const headerStyles: StyleGroup[] = [
    {name: 'Header 4xl', rows: [
        {label: 'Regular', className: 'header-4xl'},
        {label: 'Medium', className: 'header-4xl-medium'},
        {label: 'Semibold', className: 'header-4xl-semibold'},
        {label: 'Bold', className: 'header-4xl-bold'},
    ]},
    {name: 'Header 3xl', rows: [
        {label: 'Regular', className: 'header-3xl'},
        {label: 'Medium', className: 'header-3xl-medium'},
        {label: 'Semibold', className: 'header-3xl-semibold'},
        {label: 'Bold', className: 'header-3xl-bold'},
    ]},
    {name: 'Header 2xl', rows: [
        {label: 'Regular', className: 'header-2xl'},
        {label: 'Medium', className: 'header-2xl-medium'},
        {label: 'Semibold', className: 'header-2xl-semibold'},
        {label: 'Bold', className: 'header-2xl-bold'},
    ]},
    {name: 'Header xl', rows: [
        {label: 'Regular', className: 'header-xl'},
        {label: 'Medium', className: 'header-xl-medium'},
        {label: 'Semibold', className: 'header-xl-semibold'},
        {label: 'Bold', className: 'header-xl-bold'},
    ]},
    {name: 'Header lg', rows: [
        {label: 'Regular', className: 'header-lg'},
        {label: 'Medium', className: 'header-lg-medium'},
        {label: 'Semibold', className: 'header-lg-semibold'},
        {label: 'Bold', className: 'header-lg-bold'},
    ]},
    {name: 'Header md', rows: [
        {label: 'Regular', className: 'header-md'},
        {label: 'Medium', className: 'header-md-medium'},
        {label: 'Semibold', className: 'header-md-semibold'},
        {label: 'Bold', className: 'header-md-bold'},
    ]},
    {name: 'Header sm', rows: [
        {label: 'Regular', className: 'header-sm'},
        {label: 'Medium', className: 'header-sm-medium'},
        {label: 'Semibold', className: 'header-sm-semibold'},
        {label: 'Bold', className: 'header-sm-bold'},
    ]},
]

const bodyStyles: StyleGroup[] = [
    {name: 'Body xl', rows: [
        {label: 'Regular', className: 'body-xl'},
        {label: 'Medium', className: 'body-xl-medium'},
        {label: 'Semibold', className: 'body-xl-semibold'},
        {label: 'Bold', className: 'body-xl-bold'},
    ]},
    {name: 'Body lg', rows: [
        {label: 'Regular', className: 'body-lg'},
        {label: 'Medium', className: 'body-lg-medium'},
        {label: 'Semibold', className: 'body-lg-semibold'},
        {label: 'Bold', className: 'body-lg-bold'},
    ]},
    {name: 'Body md', rows: [
        {label: 'Regular', className: 'body-md'},
        {label: 'Medium', className: 'body-md-medium'},
        {label: 'Semibold', className: 'body-md-semibold'},
        {label: 'Bold', className: 'body-md-bold'},
    ]},
    {name: 'Body sm', rows: [
        {label: 'Regular', className: 'body-sm'},
        {label: 'Medium', className: 'body-sm-medium'},
        {label: 'Semibold', className: 'body-sm-semibold'},
        {label: 'Bold', className: 'body-sm-bold'},
    ]},
    {name: 'Body xs', rows: [
        {label: 'Regular', className: 'body-xs'},
        {label: 'Medium', className: 'body-xs-medium'},
        {label: 'Semibold', className: 'body-xs-semibold'},
        {label: 'Bold', className: 'body-xs-bold'},
    ]},
]

const categories = [
    {key: 'display', label: 'Display', groups: displayStyles, desc: 'Large-scale typographic statements. Hero sections, splash screens, marketing moments.'},
    {key: 'header', label: 'Header', groups: headerStyles, desc: 'Section headings and structural hierarchy. Page titles through card headers.'},
    {key: 'body', label: 'Body', groups: bodyStyles, desc: 'Running text, labels, captions. The workhorse of the type system.'},
] as const

type Category = (typeof categories)[number]['key']

/* ── sample text ──────────────────────────────────────────────── */

const SAMPLE = 'The quick brown fox jumps over the lazy dog'

/* ── component ────────────────────────────────────────────────── */

export default function TypographyPage() {
    const [active, setActive] = useState<Category>('display')
    const [preview, setPreview] = useState<'sample' | 'scale'>('scale')

    const cat = categories.find((c) => c.key === active)!

    return (
        <div>
            <h1 className="display-lg-bold mb-[8px]">Typography</h1>
            <p className="body-xl text-text-secondary mb-[8px]">
                Three type families — Display, Header, and Body — each sourced from the active brand's font stack.
                Every size at every weight.
            </p>
            <p className="body-md text-text-tertiary mb-[32px]">
                Switch brand in the top bar to see font families change.
            </p>

            {/* font stack preview */}
            <div className="rounded-sm border border-stroke-subtle p-[20px] mb-[32px] bg-surface-elevation-1/40">
                <div className="body-xs-semibold text-text-tertiary mb-[12px]">Active Font Stack</div>
                <div className="grid grid-cols-3 gap-[16px]">
                    <div>
                        <div className="display-sm-bold mb-[2px]">Aa</div>
                        <div className="body-sm text-text-secondary">Display</div>
                        <div className="body-xs text-text-tertiary">var(--dd-font-display)</div>
                    </div>
                    <div>
                        <div className="header-xl-bold mb-[2px]">Aa</div>
                        <div className="body-sm text-text-secondary">Header</div>
                        <div className="body-xs text-text-tertiary">var(--dd-font-header)</div>
                    </div>
                    <div>
                        <div className="body-xl-bold mb-[2px]">Aa</div>
                        <div className="body-sm text-text-secondary">Body</div>
                        <div className="body-xs text-text-tertiary">var(--dd-font-body)</div>
                    </div>
                </div>
            </div>

            {/* category tabs */}
            <div className="flex items-center justify-between mb-[24px] flex-wrap gap-[12px]">
                <div className="flex gap-[4px] bg-surface-elevation-1 rounded-xs p-[3px]">
                    {categories.map(({key, label}) => (
                        <button
                            key={key}
                            onClick={() => setActive(key)}
                            className={`body-lg-medium px-[16px] py-[6px] rounded-2xs cursor-pointer transition-all duration-200 ${
                                active === key
                                    ? 'bg-primary-action text-text-on-primary'
                                    : 'bg-transparent text-text-secondary hover:text-text-primary'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div className="flex gap-[4px] bg-surface-elevation-1 rounded-xs p-[3px]">
                    {([['scale', 'Scale'], ['sample', 'Sample']] as const).map(([key, label]) => (
                        <button
                            key={key}
                            onClick={() => setPreview(key)}
                            className={`body-sm-medium px-[12px] py-[4px] rounded-2xs cursor-pointer transition-all duration-200 ${
                                preview === key
                                    ? 'bg-primary-action text-text-on-primary'
                                    : 'bg-transparent text-text-secondary hover:text-text-primary'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* description */}
            <p className="body-md text-text-secondary mb-[24px]">{cat.desc}</p>

            {/* type scale */}
            {cat.groups.map((group) => (
                <div key={group.name} className="mb-[36px]">
                    <div className="body-sm-semibold text-text-tertiary mb-[8px]">{group.name}</div>
                    <div className="rounded-xs border border-stroke-subtle overflow-hidden">
                        {group.rows.map((row, i) => (
                            <div
                                key={row.className}
                                className={`flex items-baseline gap-[16px] px-[16px] py-[10px] ${
                                    i > 0 ? 'border-t border-stroke-subtle' : ''
                                } hover:bg-surface-elevation-1/60 transition-colors`}
                            >
                                <span className={`${row.className} flex-1 min-w-0 truncate`}>
                                    {preview === 'sample' ? SAMPLE : 'Ag'}
                                </span>
                                <span className="body-xs text-text-tertiary shrink-0 hidden sm:inline">
                                    {row.label}
                                </span>
                                <code className="body-xs text-text-tertiary shrink-0 bg-surface-elevation-1 px-[6px] py-[2px] rounded-3xs">
                                    {row.className}
                                </code>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
