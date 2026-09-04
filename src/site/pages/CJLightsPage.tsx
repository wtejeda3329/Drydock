import {CJLights} from '../../Components/Brand/CJLights/CJLights'
import {CJLightsWave} from '../../Components/Brand/CJLights/CJLightsWave'
import {CJLightsInteractive} from '../../Components/Brand/CJLights/CJLightsInteractive'
import {CJLightsStatic} from '../../Components/Brand/CJLights/CJLightsStatic'
import {CJLightsInline} from '../../Components/Brand/CJLights/CJLightsInline'

interface VariantCardProps {
    title: string
    desc: string
    useCase: string
    children: React.ReactNode
    dark?: boolean
}

function VariantCard({title, desc, useCase, children, dark}: VariantCardProps) {
    return (
        <div className="mb-[40px]">
            <h2 className="header-xl-bold mb-[4px]">{title}</h2>
            <p className="body-md text-text-secondary mb-[4px]">{desc}</p>
            <p className="body-sm text-text-tertiary mb-[16px]">{useCase}</p>
            <div
                className={`rounded-sm border border-stroke-subtle p-[32px] flex items-center justify-center ${
                    dark ? 'bg-surface-elevation-0-inverted' : 'bg-surface-elevation-1/40'
                }`}
            >
                <div className="w-full max-w-[500px]">
                    {children}
                </div>
            </div>
        </div>
    )
}

export default function CJLightsPage() {
    return (
        <div>
            <h1 className="display-lg-bold mb-[8px]">CJ Lights</h1>
            <p className="body-xl text-text-secondary mb-[8px]">
                A CombJelly brand asset — 18 colored pills representing the brand's full color spectrum.
            </p>
            <p className="body-md text-text-tertiary mb-[32px]">
                The design is directly derived from the bioluminescent light rows on a real comb jelly
                (ctenophore). The cascade animation in particular replicates how their cilia scatter light
                in shimmering, sequential waves along their bodies.
            </p>

            {/* ── cascade ──────────────────────────────────── */}
            <VariantCard
                title="Cascade"
                desc="Pills sweep in from the right and exit to the left in a staggered cascade. Bold and dynamic."
                useCase="Use for page loaders, splash screens, and transitions."
            >
                <CJLights />
            </VariantCard>

            {/* ── wave ─────────────────────────────────────── */}
            <VariantCard
                title="Wave"
                desc="A subtle stadium-wave ripple across the pills. Each pill gently rises and brightens, then settles back."
                useCase="Use as an ambient divider or decorative separator between content sections."
            >
                <CJLightsWave />
            </VariantCard>

            {/* ── interactive ──────────────────────────────── */}
            <VariantCard
                title="Interactive"
                desc="Hover-driven — mousing over a pill lifts it and its neighbors like pulling up a string. Glow intensifies on hover."
                useCase="Use for navigation elements, interactive dividers, or playful brand moments."
            >
                <CJLightsInteractive />
            </VariantCard>

            {/* ── static ───────────────────────────────────── */}
            <VariantCard
                title="Static"
                desc="No animation. The raw SVG rendered at full width."
                useCase="Use for print, static layouts, or contexts where motion is unwanted."
            >
                <CJLightsStatic />
            </VariantCard>

            {/* ── inline ───────────────────────────────────── */}
            <VariantCard
                title="Inline Loader"
                desc="A compact, single-color variant with 6 pills for use inside CombJelly buttons during loading states."
                useCase="Applied automatically — you don't use this directly."
                dark
            >
                <div className="flex items-center justify-center gap-[24px]">
                    <div className="text-white">
                        <CJLightsInline style={{height: 20}} />
                    </div>
                    <div className="text-primary-action">
                        <CJLightsInline style={{height: 16}} />
                    </div>
                    <div className="text-tertiary">
                        <CJLightsInline style={{height: 14}} />
                    </div>
                </div>
            </VariantCard>

            {/* ── comparison table ─────────────────────────── */}
            <section>
                <h2 className="header-xl-bold mb-[16px]">Variant Comparison</h2>
                <div className="rounded-sm border border-stroke-subtle overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-surface-elevation-1 text-left">
                                <th className="body-sm-bold px-[16px] py-[10px]">Variant</th>
                                <th className="body-sm-bold px-[16px] py-[10px]">Animation</th>
                                <th className="body-sm-bold px-[16px] py-[10px]">Use Case</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                ['CJLights', 'Cascade (slide in/out)', 'Page loaders, splash screens'],
                                ['CJLightsWave', 'Stadium wave', 'Dividers, ambient decoration'],
                                ['CJLightsInteractive', 'Hover lift + glow', 'Nav elements, interactive dividers'],
                                ['CJLightsStatic', 'None', 'Print, reduced motion, static layouts'],
                                ['CJLightsInline', 'Cascade (compact)', 'Button loading state (CombJelly)'],
                            ].map(([name, anim, use]) => (
                                <tr key={name} className="border-t border-stroke-subtle hover:bg-surface-elevation-1/40 transition-colors">
                                    <td className="body-md-semibold px-[16px] py-[8px]">
                                        <code className="body-xs bg-surface-elevation-1 px-[6px] py-[2px] rounded-3xs">
                                            {name}
                                        </code>
                                    </td>
                                    <td className="body-md text-text-secondary px-[16px] py-[8px]">{anim}</td>
                                    <td className="body-md text-text-secondary px-[16px] py-[8px]">{use}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
