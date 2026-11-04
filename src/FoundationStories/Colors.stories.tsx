import type {Meta, StoryObj} from "@storybook/react-vite";
import type {ReactNode} from "react";
import primitivesJson from "../../tokens/primitives/colors.json";
import lightThemeJson from "../../tokens/themes/light.json";

// ---------------------------------------------------------------------------
// Token data — read straight from tokens/ so this page can never drift from
// the Figma export. (tokens/ is derived from figma-export/ by normalize.mjs.)
// ---------------------------------------------------------------------------
type OpacityRef = { numberRef?: string; brandOpacityRef?: string; value?: number };
type Ref = {
    brandRef?: string;
    primitiveRef?: string;
    themeRef?: string;
    value?: string;
    composed?: { color: Ref; opacity: OpacityRef };
};
type BrandColor = { value: string; primitiveRef?: string; brandRef?: string; composed?: Ref["composed"] };
type BrandFile = { name: string; colors: Record<string, BrandColor> };

const primitives = primitivesJson as Record<string, Record<string, string>>;
const lightTheme = lightThemeJson as unknown as Record<string, Record<string, Ref> | string>;
const brandFiles: BrandFile[] = Object.values(
    import.meta.glob<{ default: BrandFile }>("../../tokens/brands/*.json", {eager: true}),
).map((m) => m.default);

/** Same rule as build.mjs: section + key → --dd-* name without stutter. */
function varNameFor(section: string, key: string) {
    if (section === "themed") return key;
    if (key.startsWith(section)) return key;
    return `${section}-${key}`;
}

function describeOpacity(o: OpacityRef) {
    if (o.numberRef) return `${o.numberRef.split(".").pop()}%`;
    if (o.brandOpacityRef) return `brand opacity · ${o.brandOpacityRef}`;
    return `${o.value ?? 100}%`;
}

function describeRef(ref: Ref | undefined): string {
    if (!ref) return "";
    if (ref.composed) return `${describeRef(ref.composed.color)} @ ${describeOpacity(ref.composed.opacity)}`;
    if (ref.brandRef) return `brand · ${ref.brandRef}`;
    if (ref.primitiveRef) return ref.primitiveRef;
    if (ref.themeRef) return `theme · ${ref.themeRef.split(".").pop()}`;
    if (ref.value) return ref.value;
    return "";
}

const humanize = (key: string) =>
    key.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// ---------------------------------------------------------------------------
// Presentation bits
// ---------------------------------------------------------------------------
function Swatch({color, name, subtitle}: { color: string; name: string; subtitle?: string }) {
    return (
        <div style={{display: "flex", alignItems: "center", gap: 12, marginBottom: 8}}>
            <div
                style={{
                    width: 48, height: 48, borderRadius: 8, flexShrink: 0,
                    backgroundColor: color,
                    border: "1px solid var(--dd-stroke-primary)",
                }}
            />
            <div style={{minWidth: 0}}>
                <div className="body-2xs-semibold">{name}</div>
                {subtitle && (
                    <div className="body-3xs" style={{color: "var(--dd-text-tertiary)", wordBreak: "break-word"}}>{subtitle}</div>
                )}
            </div>
        </div>
    );
}

function SemanticSwatch({varName, subtitle}: { varName: string; subtitle: string }) {
    return (
        <div style={{display: "flex", alignItems: "center", gap: 12, marginBottom: 8}}>
            <div
                style={{
                    width: 48, height: 48, borderRadius: 8, flexShrink: 0,
                    backgroundColor: `var(--dd-${varName})`,
                    border: "1px solid var(--dd-stroke-primary)",
                }}
            />
            <div style={{minWidth: 0}}>
                <div className="body-2xs-semibold">{humanize(varName)}</div>
                <div className="body-3xs" style={{color: "var(--dd-text-tertiary)"}}>--dd-{varName}</div>
                <div className="body-3xs" style={{color: "var(--dd-text-tertiary)"}}>{subtitle}</div>
            </div>
        </div>
    );
}

function SectionTitle({children}: { children: ReactNode }) {
    return <h2 className="header-3xl-bold" style={{marginBottom: 16, marginTop: 48}}>{children}</h2>;
}

function SubSection({title, children}: { title: string; children: ReactNode }) {
    return (
        <div style={{marginBottom: 32}}>
            <h2 className="header-xl-semibold" style={{marginBottom: 12, color: "var(--dd-text-secondary)"}}>{title}</h2>
            {children}
        </div>
    );
}

const grid = {display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "0 24px"} as const;

// ---------------------------------------------------------------------------
// 1. PRIMITIVES
// ---------------------------------------------------------------------------
function PrimitivesPage() {
    const paletteCount = Object.keys(primitives).length;
    const colorCount = Object.values(primitives).reduce((n, g) => n + Object.keys(g).length, 0);
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Primitive Colors</h1>
            <p className="body-sm" style={{color: "var(--dd-text-secondary)", marginBottom: 8}}>
                The raw palette: {paletteCount} families, {colorCount} colors. Never used directly in components — they feed the brand layer.
            </p>
            <p className="body-xs" style={{color: "var(--dd-text-tertiary)", marginBottom: 48}}>
                <strong>Primitives</strong> &rarr; Brand &rarr; Semantic
            </p>
            {Object.entries(primitives).map(([group, colors]) => (
                <SubSection key={group} title={humanize(group)}>
                    <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 8}}>
                        {Object.entries(colors).map(([step, hex]) => (
                            <div key={step} style={{display: "flex", flexDirection: "column", alignItems: "center"}}>
                                <div
                                    style={{
                                        width: "100%", height: 64, borderRadius: 8, marginBottom: 4,
                                        backgroundColor: hex,
                                        border: "1px solid var(--dd-stroke-primary)",
                                    }}
                                />
                                <div className="body-3xs-semibold">{step}</div>
                                <div className="body-3xs" style={{color: "var(--dd-text-tertiary)"}}>{hex}</div>
                            </div>
                        ))}
                    </div>
                </SubSection>
            ))}
        </div>
    );
}

// ---------------------------------------------------------------------------
// 2. BRAND COLORS
// ---------------------------------------------------------------------------
function brandSubtitle(c: BrandColor) {
    const ref = c.composed
        ? describeRef({composed: c.composed})
        : c.primitiveRef ?? (c.brandRef ? `brand · ${c.brandRef}` : "");
    return ref ? `${c.value} — ${ref}` : c.value;
}

function BrandPage() {
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Brand Colors</h1>
            <p className="body-sm" style={{color: "var(--dd-text-secondary)", marginBottom: 8}}>
                Each brand selects from the primitives to define its own identity. Same role names, different values.
            </p>
            <p className="body-xs" style={{color: "var(--dd-text-tertiary)", marginBottom: 48}}>
                Primitives &rarr; <strong>Brand</strong> &rarr; Semantic
            </p>
            {brandFiles.map((brand) => (
                <div key={brand.name}>
                    <SectionTitle>{brand.name}</SectionTitle>
                    <div style={grid}>
                        {Object.entries(brand.colors).map(([name, c]) => (
                            <Swatch key={name} color={c.value} name={name} subtitle={brandSubtitle(c)}/>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ---------------------------------------------------------------------------
// 3. SEMANTIC COLORS (theme-resolved, read live from CSS vars)
// ---------------------------------------------------------------------------
type SemanticGroup = { title: string; tokens: { varName: string; subtitle: string }[] };

// The surface section is large — split it into readable groups (first match wins).
const SURFACE_GROUPS: [RegExp, string][] = [
    [/^surface-elevation-/, "Surface — Mono elevations"],
    [/^surface-primary-elevation-/, "Surface — Primary elevations"],
    [/^surface-secondary-elevation-/, "Surface — Secondary elevations"],
    [/^surface-tertiary-elevation-/, "Surface — Tertiary elevations"],
    [/^surface-(success|warning|error)/, "Surface — Status"],
    [/^surface-splash-/, "Surface — Splash"],
    [/^surface-transparent-primary-/, "Surface — Transparent · Primary"],
    [/^surface-transparent-secondary-/, "Surface — Transparent · Secondary"],
    [/^surface-transparent-tertiary-/, "Surface — Transparent · Tertiary"],
    [/^surface-transparent-/, "Surface — Transparent · Mono & Neutral"],
    [/^surface-scrim-/, "Surface — Scrim"],
];

function buildSemanticGroups(): SemanticGroup[] {
    const groups = new Map<string, SemanticGroup>();
    const add = (title: string, token: { varName: string; subtitle: string }) => {
        if (!groups.has(title)) groups.set(title, {title, tokens: []});
        groups.get(title)!.tokens.push(token);
    };
    for (const [section, tokens] of Object.entries(lightTheme)) {
        if (section === "name" || typeof tokens !== "object") continue;
        for (const [key, ref] of Object.entries(tokens)) {
            const varName = varNameFor(section, key);
            const token = {varName, subtitle: `light: ${describeRef(ref)}`};
            if (section === "surface") {
                const match = SURFACE_GROUPS.find(([re]) => re.test(varName));
                add(match ? match[1] : "Surface — Other", token);
            } else {
                add(humanize(section), token);
            }
        }
    }
    return [...groups.values()];
}

const semanticGroups = buildSemanticGroups();
const semanticCount = semanticGroups.reduce((n, g) => n + g.tokens.length, 0);

function SemanticPage() {
    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Semantic Colors</h1>
            <p className="body-sm" style={{color: "var(--dd-text-secondary)", marginBottom: 8}}>
                The {semanticCount} resolved tokens components use. Values follow the active brand and theme; the
                caption shows how the light theme derives each one (dark swaps to the inverted brand keys).
            </p>
            <p className="body-xs" style={{color: "var(--dd-text-tertiary)", marginBottom: 16}}>
                Primitives &rarr; Brand &rarr; <strong>Semantic</strong>
            </p>
            <p className="body-2xs" style={{color: "var(--dd-text-tertiary)", marginBottom: 48}}>
                Switch brand and theme in the toolbar above to see values change live. Tokens written as
                “color @ opacity” are Figma composed colors, resolved per brand at build time.
            </p>
            {semanticGroups.map((group) => (
                <div key={group.title}>
                    <SectionTitle>{group.title}</SectionTitle>
                    <div style={grid}>
                        {group.tokens.map((t) => (
                            <SemanticSwatch key={t.varName} {...t}/>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ---------------------------------------------------------------------------
// 4. OVERVIEW — all three layers together
// ---------------------------------------------------------------------------
function OverviewPage() {
    const paletteCount = Object.keys(primitives).length;
    const colorCount = Object.values(primitives).reduce((n, g) => n + Object.keys(g).length, 0);
    const roleCount = brandFiles[0] ? Object.keys(brandFiles[0].colors).length : 0;
    const primaryAction = (lightTheme.themed as Record<string, Ref>)["primary-action"];
    const box = (accent = false) => ({
        borderRadius: 12,
        border: accent ? "2px solid var(--dd-primary-action)" : "1px solid var(--dd-stroke-primary)",
        padding: "16px 24px",
    });
    const muted = {color: "var(--dd-text-tertiary)"};

    return (
        <div>
            <h1 className="display-7xl-bold" style={{marginBottom: 8}}>Color System</h1>
            <p className="body-sm" style={{color: "var(--dd-text-secondary)", marginBottom: 48}}>
                Drydock uses a three-phase color architecture. Each layer adds meaning and flexibility.
            </p>

            <div style={{display: "flex", alignItems: "center", gap: 16, marginBottom: 48, flexWrap: "wrap"}}>
                <div style={box()}>
                    <div className="header-xl-bold" style={{marginBottom: 4}}>Primitives</div>
                    <div className="body-2xs" style={muted}>Raw hex values</div>
                    <div className="body-3xs" style={muted}>{paletteCount} palettes, {colorCount} colors</div>
                </div>
                <div className="header-2xl" style={muted}>&rarr;</div>
                <div style={box()}>
                    <div className="header-xl-bold" style={{marginBottom: 4}}>Brand</div>
                    <div className="body-2xs" style={muted}>Identity mapping</div>
                    <div className="body-3xs" style={muted}>{brandFiles.length} brands, {roleCount} roles each</div>
                </div>
                <div className="header-2xl" style={muted}>&rarr;</div>
                <div style={box(true)}>
                    <div className="header-xl-bold" style={{marginBottom: 4}}>Semantic</div>
                    <div className="body-2xs" style={muted}>Usage-driven tokens</div>
                    <div className="body-3xs" style={muted}>{semanticCount} tokens, theme-aware</div>
                </div>
            </div>

            <SectionTitle>Example: Primary Action</SectionTitle>
            <p className="body-xs" style={{color: "var(--dd-text-secondary)", marginBottom: 16}}>
                How a single semantic token resolves through the system for each brand:
            </p>
            <div style={grid}>
                {brandFiles.map((brand) => {
                    const brandKey = primaryAction?.brandRef ?? "primary";
                    const c = brand.colors[brandKey];
                    return (
                        <Swatch
                            key={brand.name}
                            color={c?.value ?? "transparent"}
                            name={brand.name}
                            subtitle={`--dd-primary-action → brand.${brandKey} → ${c?.primitiveRef ?? c?.value ?? "?"}`}
                        />
                    );
                })}
            </div>
            <p className="body-2xs" style={{...muted, marginTop: 24}}>
                Live in this brand + theme:
            </p>
            <div style={{marginTop: 8}}>
                <SemanticSwatch varName="primary-action" subtitle={`light: ${describeRef(primaryAction)}`}/>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Story config
// ---------------------------------------------------------------------------
const meta: Meta = {
    title: "Anchors/Colors",
    parameters: {layout: "padded"},
};

export default meta;

type Story = StoryObj;

export const Overview: Story = {
    render: () => <OverviewPage/>,
};

export const Primitives: Story = {
    render: () => <PrimitivesPage/>,
};

export const Brand: Story = {
    render: () => <BrandPage/>,
};

export const Semantic: Story = {
    render: () => <SemanticPage/>,
};
