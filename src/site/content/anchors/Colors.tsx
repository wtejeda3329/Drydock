import primitivesJson from '../../../../tokens/primitives/colors.json'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard} from '../shared'

const primitives = primitivesJson as Record<string, Record<string, string>>
const PALETTES = Object.keys(primitives).filter((k) => k !== 'bw')
const humanize = (key: string) => key.replace(/\b\w/g, (c) => c.toUpperCase())

const THEMED: {name: string; className: string; ink: string}[] = [
    {name: 'Primary', className: 'bg-primary-action', ink: 'text-text-on-primary'},
    {name: 'Secondary', className: 'bg-secondary-action', ink: 'text-text-on-secondary'},
    {name: 'Tertiary', className: 'bg-tertiary-action', ink: 'text-text-on-tertiary'},
]
// Literal class names — Tailwind only emits classes it can see in the source.
const SPLASH = [['Splash 1', 'bg-splash-1'], ['Splash 2', 'bg-splash-2'], ['Splash 3', 'bg-splash-3'], ['Splash 4', 'bg-splash-4']] as const
const STATUS: {name: string; className: string}[] = [
    {name: 'Success', className: 'bg-surface-success'},
    {name: 'Warning', className: 'bg-surface-warning'},
    {name: 'Error', className: 'bg-surface-error'},
]

/** Anchors → Colors. Copy from Figma (3235:3971); every swatch is a live token, so it follows the brand and theme switchers. */
export default function ColorsContent() {
    return (
        <>
            <PageSection>
                <p>The Design Tokens page explained the technical structure that makes up the final colors you see in an interface and how all of the colors are connected behind the scenes.</p>
                <p>This page will simply display what a final set of brand colors looks like as well as show the complete palette of primitive colors that each brand can choose from to achieve their desired look and feel.</p>
            </PageSection>

            <PageSection title="Brand Themed Colors">
                <p>The semantic colors every component reads. Switch the brand or theme in the header and watch them change — nothing on this page is hard-coded.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-lg">
                    <div className="grid grid-cols-1 gap-md md:grid-cols-3">
                        {THEMED.map((t) => (
                            <div key={t.name} className={`flex min-h-[120px] flex-col justify-end rounded-lg px-lg py-density-md ${t.className}`}>
                                <span className={`header-sm-semibold ${t.ink}`}>{t.name} Action</span>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-md md:grid-cols-4">
                        {SPLASH.map(([name, className]) => (
                            <div key={name} className={`flex min-h-[88px] flex-col justify-end rounded-lg px-lg py-density-md ${className}`}>
                                <span className="body-xl-semibold text-text-primary">{name}</span>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-3 gap-md">
                        {STATUS.map((s) => (
                            <div key={s.name} className={`flex min-h-[72px] flex-col justify-end rounded-lg px-lg py-density-md ${s.className}`}>
                                <span className="body-xl-semibold text-text-primary">{s.name}</span>
                            </div>
                        ))}
                    </div>
                </DemoCard>
            </PageSection>

            <PageSection title="Nautical Primitives">
                <p>Fourteen named palettes, fifteen steps each, from almost white to almost black. Brands pick from these; nothing else enters the system.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-md">
                    {PALETTES.map((name) => (
                        <div key={name} className="flex flex-col gap-density-3xs">
                            <span className="body-lg-medium text-text-secondary">{humanize(name)}</span>
                            <div className="flex overflow-hidden rounded-sm">
                                {Object.entries(primitives[name]!).map(([step, hex]) => (
                                    <div key={step} title={`${humanize(name)} ${step} · ${hex}`} className="flex h-[40px] min-w-0 flex-1 items-end justify-center" style={{background: hex}}>
                                        <span className="body-xs" style={{color: Number(step) >= 500 ? '#FFFFFF' : '#0B0C0E'}}>{step}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
