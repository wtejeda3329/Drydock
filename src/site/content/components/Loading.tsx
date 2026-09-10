import {useState} from 'react'
import {DownloadSimpleIcon} from '@phosphor-icons/react'
import {CJLights} from '../../../Components/Brand/CJLights/CJLights'
import {CJLightsInline} from '../../../Components/Brand/CJLights/CJLightsInline'
import {CJLightsInteractive} from '../../../Components/Brand/CJLights/CJLightsInteractive'
import {CJLightsStatic} from '../../../Components/Brand/CJLights/CJLightsStatic'
import {CJLightsWave} from '../../../Components/Brand/CJLights/CJLightsWave'
import {Button} from '../../../Components/UI/Button/Button'
import {LightLoader, LightLoaderInteractive, LightLoaderStatic, LightLoaderWave} from '../../../Components/UI/Loader/LightLoader'
import {Loader} from '../../../Components/UI/Loader/Loader'
import {Labelled, SectionCard, Well} from '../shared'

const SIZES = [['xs', 'Xs · 14'], ['sm', 'Small · 20'], ['md', 'Medium · 24'], ['lg', 'Large · 32'], ['xl', 'Xl · 48']] as const

const VARIANTS = [
    ['Cascade', 'Pills sweep in from the right and exit to the left, staggered', 'Page loaders, splash screens, transitions'],
    ['Wave', 'A stadium-wave ripple; each pill rises and brightens, then settles', 'Ambient dividers between content sections'],
    ['Interactive', 'Hover lifts a pill and its neighbours like pulling up a string', 'Navigation, interactive dividers, playful brand moments'],
    ['Static', 'None', 'Print, static layouts, reduced motion'],
    ['Inline', 'Cascade, compact, six pills in the current ink', 'Button loading state, in place of the spinner'],
]

function LoadingButton() {
    const [loading, setLoading] = useState(false)
    return (
        <Button loading={loading} leadingIcon={DownloadSimpleIcon} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1800) }}>Download</Button>
    )
}

/** Components → Loading. Copy from Figma (3341:8342, the two unfinished sentences completed). The Light Loader shows the token strip; the brand rules in drydock.css swap in CombJelly's own spectrum under that brand. */
export default function LoadingContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-lg text-text-secondary">
                <p>Drydock has two loaders. A standard spinning loader and the “Light Loader”, which has several different variations on its own.</p>
                <p>The Light Loader should only be used if it is fitting of the brand, as it is a more expressive and non-typical loading visual, otherwise, the standard loader gets the job done just fine.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Standard Loader"
                    elevation={2}
                    intro={<p className="body-3xl">A spinning gap in the brand's action color. Four of its five sizes match the icon sizes of the buttons it stands in for, the fifth is for a page, and it can carry a label and a caption when the wait needs explaining. A brand can have every standard loader become the Light Loader automatically, buttons included.</p>}
                >
                    <Well>
                        <Labelled label="Sizes — xs through xl, in pixels">
                            <div className="flex flex-wrap items-end justify-center gap-xl">
                                {SIZES.map(([size, label]) => (
                                    <div key={size} className="flex flex-col items-center gap-density-xs">
                                        <Loader size={size} />
                                        <span className="body-lg text-text-tertiary">{label}</span>
                                    </div>
                                ))}
                            </div>
                        </Labelled>
                        <Labelled label="With a label and a caption, for a wait that needs explaining">
                            <Loader label="Transaction in Progress" caption="Please don't close this window until it finishes." />
                        </Labelled>
                        <Labelled label="Inside a button — the button keeps its exact size, the spinner sits centered over the hidden label">
                            <LoadingButton />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Light Loader"
                    elevation={3}
                    intro={
                        <div className="flex flex-col gap-density-md body-3xl">
                            <p>Inspired by the natural lights of comb jellies, the Light Loader is a strip of eighteen colored pills animated the way a ctenophore's cilia scatter light. The strip takes the brand's colors — the three action colors in three shades each, then the first three splash colors — so any brand can adopt it; switch the brand in the header to see it retint. Five variants share the strip: four ways to animate it, and a compact inline form for buttons.</p>
                            <p>Every variant scales to its container's width and accepts a class name and style for sizing, so the same strip works as a page loader, a divider or a brand moment.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Cascade — page loaders, splash screens and transitions" align="start">
                            <div className="w-full"><LightLoader className="dd-loader-default w-full max-w-[520px]" /><CJLights className="dd-loader-cj hidden w-full max-w-[520px]" /></div>
                        </Labelled>
                        <Labelled label="Wave — an ambient divider between sections" align="start">
                            <div className="w-full"><LightLoaderWave className="dd-loader-default w-full" /><CJLightsWave className="dd-loader-cj hidden w-full" /></div>
                        </Labelled>
                        <Labelled label="Interactive — hover a pill; it lifts with its neighbours like pulling up a string" align="start">
                            <div className="w-full"><LightLoaderInteractive className="dd-loader-default w-full" /><CJLightsInteractive className="dd-loader-cj hidden w-full" /></div>
                        </Labelled>
                        <Labelled label="Static — no motion, for print and reduced-motion contexts" align="start">
                            <div className="w-full"><LightLoaderStatic className="dd-loader-default w-full" /><CJLightsStatic className="dd-loader-cj hidden w-full" /></div>
                        </Labelled>
                        <Labelled label="Inline — six pills in the current ink, the loading state of a button on a brand that adopts it" align="start">
                            <div className="flex items-center gap-xl text-primary-action">
                                <CJLightsInline style={{height: 24}} />
                                <CJLightsInline style={{height: 16}} className="text-text-secondary" />
                            </div>
                        </Labelled>
                    </Well>
                    <div className="w-full overflow-x-auto scrollbar-none">
                        <table className="w-full min-w-[560px] border-collapse text-left body-lg text-text-secondary">
                            <thead>
                                <tr className="header-sm-semibold text-text-primary">
                                    <th className="border-b border-stroke-subtle py-density-sm pr-lg">Variant</th>
                                    <th className="border-b border-stroke-subtle py-density-sm pr-lg">Animation</th>
                                    <th className="border-b border-stroke-subtle py-density-sm">Use it for</th>
                                </tr>
                            </thead>
                            <tbody>
                                {VARIANTS.map(([name, motion, use]) => (
                                    <tr key={name}>
                                        <td className="border-b border-stroke-subtle py-density-sm pr-lg text-text-primary">{name}</td>
                                        <td className="border-b border-stroke-subtle py-density-sm pr-lg">{motion}</td>
                                        <td className="border-b border-stroke-subtle py-density-sm">{use}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </SectionCard>
            </div>
        </section>
    )
}
