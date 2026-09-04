/* ── primitives ────────────────────────────────────────────────── */

const primitives: Record<string, Record<string, string>> = {
    'B&W': {white: '#FFFFFF', 'off-white': '#FFFAEC', black: '#0B0C0E'},
    Grey: {
        '25': '#FCFCFD', '50': '#F9FAFB', '100': '#F2F4F7', '200': '#E4E7EC',
        '300': '#D0D5DD', '400': '#98A2B3', '500': '#667085', '600': '#475467',
        '700': '#344054', '800': '#1D2939', '900': '#101828', '950': '#0D121D',
    },
    Orange: {
        '1': '#FFF0ED', '2': '#FFAF9E', '3': '#FF6E4F',
        '4': '#DD5132', '5': '#AA3318', '6': '#771B07',
    },
    Navy: {
        '0': '#EAF2F8', '1': '#D4E9FF', '2': '#B1D7FF',
        '3': '#88B5E4', '4': '#4170A0', '5': '#14375C', '6': '#07203A',
    },
    Purple: {
        '0': '#C9B4D8', '1': '#C9B4D8', '2': '#AB8BC3',
        '3': '#8D61AD', '4': '#6D4789', '5': '#4C315F', '6': '#2B1C36',
    },
    Aqua: {
        '0': '#F4FEFF', '1': '#E5F9FB', '2': '#C3FBFF',
        '3': '#90F6FC', '4': '#64C3C9', '5': '#409196', '6': '#235F63',
    },
    Red: {
        '25': '#FFFBFA', '50': '#FEF3F2', '100': '#FEE4E2', '200': '#FECDCA',
        '300': '#FDA29B', '400': '#F97066', '500': '#F04438', '600': '#D92D20',
        '700': '#B42318', '800': '#912018', '900': '#7A271A',
    },
    Yellow: {
        '25': '#FFFCF5', '50': '#FFFAEB', '100': '#FEF0C7', '200': '#FEDF89',
        '300': '#FEC84B', '400': '#FDB022', '500': '#F79009', '600': '#DC6803',
        '700': '#B54708', '800': '#93370D', '900': '#7A2E0E',
    },
    Green: {
        '25': '#F6FEF9', '50': '#ECFDF3', '100': '#D1FADF', '200': '#A6F4C5',
        '300': '#6CE9A6', '400': '#32D583', '500': '#12B76A', '600': '#039855',
        '700': '#027A48', '800': '#05603A', '900': '#054F31',
    },
}

/* ── semantic tokens ───────────────────────────────────────────── */

interface SemanticGroup {
    title: string
    tokens: {varName: string; label: string}[]
}

const semanticGroups: SemanticGroup[] = [
    {
        title: 'Themed / Actions',
        tokens: [
            {varName: 'primary-action', label: 'Primary Action'},
            {varName: 'primary-action-hover', label: 'Primary Action Hover'},
            {varName: 'primary-inverted', label: 'Primary Inverted'},
            {varName: 'primary-accent', label: 'Primary Accent'},
            {varName: 'primary-contrast', label: 'Primary Contrast'},
            {varName: 'secondary', label: 'Secondary'},
            {varName: 'secondary-accent', label: 'Secondary Accent'},
            {varName: 'secondary-contrast', label: 'Secondary Contrast'},
            {varName: 'tertiary', label: 'Tertiary'},
            {varName: 'tertiary-accent', label: 'Tertiary Accent'},
            {varName: 'tertiary-contrast', label: 'Tertiary Contrast'},
            {varName: 'accent-1', label: 'Accent 1'},
            {varName: 'accent-2', label: 'Accent 2'},
            {varName: 'accent-3', label: 'Accent 3'},
        ],
    },
    {
        title: 'Text',
        tokens: [
            {varName: 'text-primary', label: 'Text Primary'},
            {varName: 'text-secondary', label: 'Text Secondary'},
            {varName: 'text-tertiary', label: 'Text Tertiary'},
            {varName: 'text-disabled', label: 'Text Disabled'},
            {varName: 'text-colored-primary', label: 'Text Colored Primary'},
            {varName: 'text-primary-inverted', label: 'Text Primary Inverted'},
            {varName: 'text-on-primary', label: 'Text On Primary'},
            {varName: 'text-link', label: 'Link'},
        ],
    },
    {
        title: 'Stroke',
        tokens: [
            {varName: 'stroke-primary', label: 'Stroke Primary'},
            {varName: 'stroke-subtle', label: 'Stroke Subtle'},
            {varName: 'stroke-neutral', label: 'Stroke Neutral'},
            {varName: 'stroke-primary-inverted', label: 'Stroke Primary Inverted'},
        ],
    },
    {
        title: 'Surface',
        tokens: [
            {varName: 'surface-elevation-0', label: 'Elevation 0'},
            {varName: 'surface-elevation-1', label: 'Elevation 1'},
            {varName: 'surface-elevation-2', label: 'Elevation 2'},
            {varName: 'surface-elevation-0-inverted', label: 'Elevation 0 Inverted'},
            {varName: 'surface-elevation-1-inverted', label: 'Elevation 1 Inverted'},
            {varName: 'surface-success', label: 'Success'},
            {varName: 'surface-warning', label: 'Warning'},
            {varName: 'surface-error', label: 'Error'},
        ],
    },
    {
        title: 'Status',
        tokens: [
            {varName: 'status-success', label: 'Success'},
            {varName: 'status-error', label: 'Error'},
            {varName: 'status-warning', label: 'Warning'},
            {varName: 'status-success-inverted', label: 'Success Inverted'},
            {varName: 'status-error-inverted', label: 'Error Inverted'},
            {varName: 'status-warning-inverted', label: 'Warning Inverted'},
        ],
    },
]

export default function ColorsPage() {
    return (
        <div>
            <h1 className="display-lg-bold mb-[8px]">Colors</h1>
            <p className="body-xl text-text-secondary mb-[32px]">
                A three-layer architecture that maps raw hex values through brand identity into
                usage-driven semantic tokens. Switch brand and theme in the top bar to see tokens resolve live.
            </p>

            {/* token flow */}
            <div className="flex items-center gap-[12px] mb-[48px] flex-wrap">
                {[
                    {label: 'Primitives', sub: 'Raw hex'},
                    {label: 'Brand', sub: 'Identity'},
                    {label: 'Semantic', sub: 'Usage', active: true},
                ].map((s, i) => (
                    <div key={s.label} className="flex items-center gap-[12px]">
                        {i > 0 && <span className="header-lg text-text-tertiary">&rarr;</span>}
                        <div className={`rounded-xs px-[16px] py-[10px] ${
                            s.active ? 'border-2 border-primary-action bg-primary-action/5' : 'border border-stroke-subtle'
                        }`}>
                            <div className="header-sm-bold">{s.label}</div>
                            <div className="body-xs text-text-tertiary">{s.sub}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── semantic tokens ───────────────────────── */}
            <SemanticSection />

            {/* ── primitives ───────────────────────────── */}
            <div className="mt-[48px]">
                <PrimitivesSection />
            </div>

            {/* ── brand gradient ────────────────────────────── */}
            <div className="mt-[48px]">
                <h2 className="header-xl-bold mb-[8px]">Brand Gradient</h2>
                <p className="body-md text-text-secondary mb-[16px]">
                    A diagonal gradient composed from four brand tokens. Apply with the{' '}
                    <code className="body-sm-semibold bg-surface-elevation-1 px-[6px] py-[2px] rounded-3xs">gradient-brand</code>{' '}
                    utility class.
                </p>
                <div className="gradient-brand h-[64px] rounded-sm mb-[12px]" />
                <div className="flex items-center gap-[8px] flex-wrap">
                    {['secondary-accent', 'tertiary', 'accent-1', 'primary-action'].map((name, i) => (
                        <div key={name} className="flex items-center gap-[6px]">
                            {i > 0 && <span className="body-xs text-text-tertiary">&rarr;</span>}
                            <div
                                className="w-[20px] h-[20px] rounded-3xs border border-stroke-subtle"
                                style={{backgroundColor: `var(--dd-${name})`}}
                            />
                            <span className="body-sm text-text-secondary">{name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

/* ── semantic section ──────────────────────────────────────────── */

function SemanticSection() {
    return (
        <div>
            <p className="body-md text-text-tertiary mb-[32px]">
                These tokens read from CSS custom properties and update live when you switch brand or theme.
            </p>
            {semanticGroups.map((group) => (
                <div key={group.title} className="mb-[40px]">
                    <h2 className="header-lg-bold mb-[16px]">{group.title}</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-[8px]">
                        {group.tokens.map((t) => (
                            <div
                                key={t.varName}
                                className="rounded-xs border border-stroke-subtle overflow-hidden bg-surface-elevation-1/40 transition-colors duration-200 hover:border-stroke-primary"
                            >
                                <div
                                    className="h-[48px] transition-colors duration-300"
                                    style={{backgroundColor: `var(--dd-${t.varName})`}}
                                />
                                <div className="px-[10px] py-[8px]">
                                    <div className="body-sm-semibold truncate">{t.label}</div>
                                    <div className="body-xs text-text-tertiary truncate">--dd-{t.varName}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

/* ── primitives section ────────────────────────────────────────── */

function PrimitivesSection() {
    return (
        <div>
            <p className="body-md text-text-tertiary mb-[32px]">
                The raw color palette. These are never used directly in components — they feed into the brand layer.
            </p>
            {Object.entries(primitives).map(([group, colors]) => (
                <div key={group} className="mb-[32px]">
                    <h2 className="header-lg-bold mb-[12px]">{group}</h2>
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-[6px]">
                        {Object.entries(colors).map(([step, hex]) => (
                            <div key={step} className="group">
                                <div
                                    className="aspect-square rounded-xs mb-[4px] border border-stroke-subtle transition-transform duration-200 group-hover:scale-105"
                                    style={{backgroundColor: hex}}
                                />
                                <div className="body-xs-semibold text-center">{step}</div>
                                <div className="body-xs text-text-tertiary text-center">{hex}</div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}
