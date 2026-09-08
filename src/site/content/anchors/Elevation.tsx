import {GraphicBlock, PageSection} from '../../components/PageSection'
import {cn} from '../../../lib/cn'
import {DemoCard, Principles, Token} from '../shared'

const SURFACE_SETS = [
    'Surface-Elevation-[0-5] (neutral colors)',
    'Surface-Elevation-0-[Alpha 10, 25, 50, 75, 90]',
    'Surface-Primary-Elevation-[1-5]',
    'Surface-Secondary-Elevation-[1-5]',
    'Surface-Tertiary-Elevation-[1-5]',
    'Surface-[Success/Warning/Error]',
    'Surface-Splash-[1-4]',
    'Scrim-[Light, Medium, Heavy]',
]

// Literal class names — Tailwind only emits classes it can see in the source.
const SHADOWS: {family: string; note?: string; sizes: {label: string; className: string}[]}[] = [
    {family: 'Primary Shadow', sizes: [
        {label: 'xs', className: 'primary-shadow-xs'}, {label: 'sm', className: 'primary-shadow-sm'}, {label: 'md', className: 'primary-shadow-md'},
        {label: 'lg', className: 'primary-shadow-lg'}, {label: 'xl', className: 'primary-shadow-xl'}, {label: '2xl', className: 'primary-shadow-2xl'},
    ]},
    {family: 'Paper Shadow', sizes: [
        {label: 'xs', className: 'paper-shadow-xs'}, {label: 'sm', className: 'paper-shadow-sm'}, {label: 'md', className: 'paper-shadow-md'},
        {label: 'lg', className: 'paper-shadow-lg'}, {label: 'xl', className: 'paper-shadow-xl'},
    ]},
    {family: 'Mist Shadow', note: 'style includes background blur and inner shadow', sizes: [
        {label: 'xs', className: 'mist-shadow-xs'}, {label: 'sm', className: 'mist-shadow-sm'}, {label: 'md', className: 'mist-shadow-md'},
        {label: 'lg', className: 'mist-shadow-lg'}, {label: 'xl', className: 'mist-shadow-xl'}, {label: 'heavy', className: 'mist-shadow-heavy'}, {label: 'glow', className: 'mist-shadow-glow'},
    ]},
    {family: 'Neu Shadow', note: 'regular · always black · action color', sizes: [
        {label: 'sm', className: 'neu-shadow-sm'}, {label: 'lg', className: 'neu-shadow-lg'},
        {label: 'sm · always black', className: 'neu-shadow-sm-always-black'}, {label: 'lg · always black', className: 'neu-shadow-lg-always-black'},
        {label: 'sm · action', className: 'neu-shadow-sm-action'}, {label: 'lg · action', className: 'neu-shadow-lg-action'},
    ]},
]

/** Anchors → Elevation. Copy from Figma (3235:4689); the shadow list is the set that ships in code today. */
export default function ElevationContent() {
    return (
        <>
            <PageSection>
                <p>Drydock determines elevation in two distinct manners; shadow styles & surface color, or a combination of both.</p>
                <Principles
                    items={[
                        {
                            title: 'Surface Color:',
                            body: (
                                <>
                                    Drydock has 35 semantic tokens for surface color + the same amount for each inverted color for dark mode. These colors are completely customizable for each brand, but the general rule of thumb is to have the colors progress consistently in lightness/darkness throughout the surface tokens.
                                    <br />
                                    <br />
                                    These are the sets of surface tokens currently in Drydock (all of these also have matching inversions for dark mode)
                                    <ul className="list-[lower-alpha] pl-2xl pt-density-xs">
                                        {SURFACE_SETS.map((s) => <li key={s}>{s}</li>)}
                                    </ul>
                                </>
                            ),
                        },
                    ]}
                />
                <DemoCard title="Surface Color Usage Example" caption="(for brand secondary color)" contentClassName="flex-col items-stretch">
                    <div className="rounded-lg bg-surface-secondary-elevation-2 px-lg py-density-md">
                        <span className="body-lg text-text-secondary">Surface-Secondary-Elevation-2</span>
                        <div className="mt-density-sm rounded-lg bg-surface-secondary-elevation-3 px-lg py-density-md">
                            <span className="body-lg text-text-secondary">Surface-Secondary-Elevation-3</span>
                            <div className="mt-density-sm rounded-lg bg-surface-secondary-elevation-4 px-lg py-density-md">
                                <span className="body-lg text-text-secondary">Surface-Secondary-Elevation-4</span>
                                <div className="mt-density-sm rounded-lg bg-surface-secondary-elevation-5 px-lg py-density-md">
                                    <span className="body-lg text-text-primary">Surface-Secondary-Elevation-5</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </DemoCard>
                <Principles
                    items={[
                        {
                            title: 'Drop Shadow Styles:',
                            body: (
                                <>
                                    The themed drop shadow styles and “paper shadow” style are configured with branded color tokens that serve two purposes; first, to ensure the color of the shadow has a slight tint of a brand’s primary color, and second, to handle the color’s transparency in such a way that the shadow shows up subtly in light mode, but is still visible in dark mode (except on Surface-Primary-Elevation-0).
                                    <br />
                                    <br />
                                    These are the shadow styles currently in Drydock:
                                    <ul className="list-[lower-alpha] pl-2xl pt-density-xs">
                                        <li>Primary-Shadow-[xs–2xl]</li>
                                        <li>Paper-Shadow-[xs–xl]</li>
                                        <li>Mist-Shadow-[xs–xl, heavy, glow]</li>
                                        <li>Neu-Shadow-[sm & lg] — regular, always black, or in the action color</li>
                                    </ul>
                                    See usage of these shadows below.
                                </>
                            ),
                        },
                    ]}
                />
            </PageSection>

            <PageSection title="Shadow Usage Example Grid">
                <p>Each box is a plain <Token>surface-elevation-1</Token> card wearing one shadow class. Switch the theme to see the tint hold in dark mode.</p>
                <div className="flex flex-col gap-density-xl">
                    {SHADOWS.map((f) => (
                        <DemoCard key={f.family} title={f.family} caption={f.note} contentClassName="gap-xl">
                            {f.sizes.map((s) => (
                                <div key={s.className} className={cn('flex h-[96px] w-[150px] items-end rounded-sm bg-surface-elevation-1 px-md py-density-sm', s.className)}>
                                    <span className="body-lg text-text-secondary">{s.label}</span>
                                </div>
                            ))}
                        </DemoCard>
                    ))}
                </div>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
