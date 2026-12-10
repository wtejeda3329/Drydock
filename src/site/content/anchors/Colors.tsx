import primitivesJson from '../../../../tokens/primitives/colors.json'
import {PageSection} from '../../components/PageSection'

const primitives = primitivesJson as Record<string, Record<string, string>>
const PALETTES = Object.keys(primitives).filter((k) => k !== 'bw')
const humanize = (key: string) => key.replace(/\b\w/g, (c) => c.toUpperCase())

/** Figma "Why CJ?" container: the brand's action colors and splashes, each on its own surface tint. */
const ACTIONS = [
    {name: 'Primary', panel: 'bg-surface-primary-elevation-1', chip: 'bg-surface-primary-elevation-5', well: 'bg-surface-primary-elevation-3', swatch: 'bg-primary-action', ink: 'text-text-on-primary', label: 'This is the Primary Action Color'},
    {name: 'Secondary', panel: 'bg-surface-secondary-elevation-1', chip: 'bg-surface-secondary-elevation-5', well: 'bg-surface-secondary-elevation-3', swatch: 'bg-secondary-action', ink: 'text-text-on-secondary', label: 'This is the Secondary Action Color'},
    {name: 'Tertiary', panel: 'bg-surface-tertiary-elevation-1', chip: 'bg-surface-tertiary-elevation-5', well: 'bg-surface-tertiary-elevation-3', swatch: 'bg-tertiary-action', ink: 'text-text-on-tertiary', label: 'This is the Tertiary Action Color'},
] as const
const SPLASHES = [
    {name: 'Splash 1', panel: 'bg-surface-splash-1', swatch: 'bg-splash-1', ink: 'text-text-on-splash-1'},
    {name: 'Splash 2', panel: 'bg-surface-splash-2', swatch: 'bg-splash-2', ink: 'text-text-on-splash-2'},
    {name: 'Splash 3', panel: 'bg-surface-splash-3', swatch: 'bg-splash-3', ink: 'text-text-on-splash-3'},
    {name: 'Splash 4', panel: 'bg-surface-splash-4', swatch: 'bg-splash-4', ink: 'text-text-on-splash-4'},
] as const

/**
 * Anchors → Colors. Figma screen 3235:3971, matched section for section:
 * intro copy, the "Brand Themed Colors" container (three action panels + the
 * four splashes), and the "Nautical Primitives" container (a row per
 * palette, fifteen steps, read straight from tokens/). The decorative wave
 * art in the panels is part of the graphics pass.
 */
export default function ColorsContent() {
    return (
        <>
            <PageSection>
                <p>The Design Tokens page explained the technical structure that makes up the final colors you see in an interface and how all of the colors are connected behind the scenes.</p>
                <p>This page will simply display what a final set of brand colors looks like as well as show the complete palette of primitive colors that each brand can choose from to achieve their desired look and feel.</p>
                <p>Primary Action is meant to be a fill, like the background of a primary button. When the brand color is used as text, icons, or outlines, Drydock uses Primary Ink instead, the deep end of the same color, so it stays readable in light mode.</p>
            </PageSection>

            {/* Brand Themed Colors */}
            <section className="flex w-full flex-col gap-xl">
                <div className="flex h-[90px] items-end justify-between text-text-secondary">
                    <h2 className="display-7xl-semibold">Brand Themed Colors</h2>
                    <span className="accent-5xl">Colors</span>
                </div>
                <div className="flex w-full flex-col overflow-hidden rounded-md border border-surface-primary-elevation-3 primary-shadow-lg">
                    <div className="flex flex-col md:flex-row">
                        {ACTIONS.map((a) => (
                            <div key={a.name} className={`flex min-w-0 flex-1 flex-col items-start justify-center gap-sm px-5xl py-density-10xl ${a.panel}`}>
                                <span className={`rounded-sm px-xs py-density-2xs header-md-medium text-text-primary ${a.chip}`}>{a.name}</span>
                                <div className={`flex w-full items-center justify-center gap-md rounded-2xl px-5xl py-density-7xl ${a.well}`}>
                                    <div className={`flex w-full max-w-[322px] flex-col items-center justify-center rounded-xl p-3xl ${a.swatch}`}>
                                        <p className={`w-full text-center body-sm-medium ${a.ink}`}>{a.label}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col md:flex-row">
                        {SPLASHES.map((s) => (
                            <div key={s.name} className={`flex min-w-0 flex-1 items-center justify-center gap-md px-2xl py-density-xl ${s.panel}`}>
                                <div className={`flex min-w-0 flex-1 flex-col items-center justify-center rounded-xl p-3xl ${s.swatch}`}>
                                    <p className={`w-full text-center body-sm-medium ${s.ink}`}>{s.name}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Nautical Primitives */}
            <section className="flex w-full flex-col overflow-hidden rounded-md border border-surface-primary-elevation-3 bg-surface-primary-elevation-2 pt-density-13xl primary-shadow-lg">
                <div className="flex h-[90px] items-center px-xl md:px-15xl">
                    <h2 className="display-7xl-semibold text-text-primary">Nautical Primitives</h2>
                </div>
                <div className="flex flex-col">
                    {PALETTES.map((name) => {
                        const steps = primitives[name]!
                        return (
                            <div key={name} className="flex flex-col items-start justify-center gap-density-xs px-xl py-density-xl md:px-15xl" style={{background: steps['975']}}>
                                <span className="rounded-sm px-xs py-density-2xs header-md-medium text-unchanging-white" style={{background: steps['925']}}>{humanize(name)}</span>
                                <div className="flex w-full flex-col items-stretch gap-sm rounded-sm p-md md:flex-row md:items-start" style={{background: steps['900']}}>
                                    {Object.entries(steps).map(([step, hex]) => (
                                        <div key={step} title={`${humanize(name)} ${step} · ${hex}`} className="flex h-[40px] w-full min-w-0 items-center justify-start rounded-xs border px-md py-density-xs md:h-[50px] md:flex-1 md:justify-center md:px-xs" style={{background: hex, borderColor: steps['25']}}>
                                            <span className={`w-full text-left md:text-center body-sm-medium ${Number(step) >= 500 ? 'text-unchanging-white' : 'text-unchanging-black'}`}>{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>
        </>
    )
}
