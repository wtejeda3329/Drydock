import {useEffect, useRef, useState} from 'react'
import {DownloadSimpleIcon} from '@phosphor-icons/react'
import {track} from '../../analytics'
import {CJLights} from '../../../Components/Brand/CJLights/CJLights'
import {CJLightsInline} from '../../../Components/Brand/CJLights/CJLightsInline'
import {CJLightsInteractive} from '../../../Components/Brand/CJLights/CJLightsInteractive'
import {CJLightsStatic} from '../../../Components/Brand/CJLights/CJLightsStatic'
import {CJLightsWave} from '../../../Components/Brand/CJLights/CJLightsWave'
import {Button} from '../../../Components/UI/Button/Button'
import {Card, CardBody, CardCaption, CardTitle} from '../../../Components/UI/Card/Card'
import {LightLoader, LightLoaderInteractive, LightLoaderStatic, LightLoaderWave} from '../../../Components/UI/Loader/LightLoader'
import {Loader} from '../../../Components/UI/Loader/Loader'
import {ProgressBar} from '../../../Components/UI/Progress/ProgressBar'
import {Skeleton, SkeletonGroup, SkeletonText, useLoadingDelay} from '../../../Components/UI/Skeleton/Skeleton'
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

/** The Skeleton demo's reports: one loads in place of another, so each load is a first load (nothing on screen to keep). */
const REPORTS = [
    {harbor: 'Boston Harbor', when: 'Today', body: 'Clear skies, light chop, and a westerly breeze at 8 knots. A good day to be on the water.', detail: 'High tide 2:41 PM · Water 54°F'},
    {harbor: 'Portsmouth', when: 'Tomorrow', body: 'Fog in the morning that burns off by noon, then flat water and a light breeze out of the south.', detail: 'High tide 3:26 PM · Water 52°F'},
    {harbor: 'Newport', when: 'Saturday', body: 'Bright and breezy, 15 knots out of the southwest with gusts in the afternoon. Reef early.', detail: 'High tide 4:12 PM · Water 55°F'},
]

/** How long the demo's load takes: long enough to see the skeleton once its 300 ms have passed. */
const LOAD_MS = 1600

/**
 * A card that loads another report: nothing for the first 300 ms (`useLoadingDelay`), then its skeleton (one
 * `SkeletonGroup` status, mounted per load), then the report the moment it lands. The report and its skeleton share
 * one grid cell, so the card holds its size the whole way through and nothing under it moves.
 */
function SkeletonDemo() {
    const [index, setIndex] = useState(0)
    const [loading, setLoading] = useState(false)
    const showSkeleton = useLoadingDelay(loading)
    const timer = useRef<number | undefined>(undefined)
    useEffect(() => () => window.clearTimeout(timer.current), [])
    const load = () => {
        track('demo_interacted', {page: 'loading', component: 'Skeleton', action: 'load'})
        window.clearTimeout(timer.current)
        setLoading(true)
        timer.current = window.setTimeout(() => {
            setIndex((i) => (i + 1) % REPORTS.length)
            setLoading(false)
        }, LOAD_MS)
    }
    const report = REPORTS[index]
    return (
        <div className="flex w-full flex-col items-center gap-density-xl">
            <Card className="max-w-96">
                <div className="grid">
                    <div className={loading ? 'invisible col-start-1 row-start-1 flex flex-col gap-density-md' : 'col-start-1 row-start-1 flex flex-col gap-density-md'} aria-hidden={loading || undefined}>
                        <CardCaption>{report.when}</CardCaption>
                        <CardTitle>{report.harbor}</CardTitle>
                        <CardBody>
                            <p>{report.body}</p>
                            <p className="body-xs text-text-secondary">{report.detail}</p>
                        </CardBody>
                    </div>
                    {showSkeleton && (
                        <SkeletonGroup label="Loading the harbor report" className="col-start-1 row-start-1 flex flex-col gap-density-md">
                            {/* Each shape sits in a line box of the real text style, so it is the text's own height. */}
                            <span className="absolute top-md right-xl block w-12 body-sm">{'\u00a0'}<Skeleton className="absolute inset-x-0 top-1/4 h-1/2" /></span>
                            <span className="relative block header-2xl-semibold">{'\u00a0'}<Skeleton className="absolute left-0 top-1/4 h-1/2 w-44" /></span>
                            <div className="flex flex-col gap-density-xs">
                                <SkeletonText size="sm" lines={2} />
                                <SkeletonText size="xs" lines={1} className="w-1/2" />
                            </div>
                        </SkeletonGroup>
                    )}
                </div>
            </Card>
            <Button size="sm" onClick={load}>Load Another Report</Button>
        </div>
    )
}

/** Components → Loading. Copy from Figma (3341:8342, the two unfinished sentences completed). The Light Loader shows the token strip; the brand rules in drydock.css swap in CombJelly's own spectrum under that brand. */
/**
 * The progress bar's demo: an export the reader starts. It doesn't know its length for the first moment (indeterminate),
 * then counts its files to the end, holds "done" for a beat, and is ready to run again.
 */
function ProgressDemo() {
    const FILES = 12
    const [done, setDone] = useState<number | null>(null)
    const [running, setRunning] = useState(false)
    useEffect(() => {
        if (!running) return
        const timers: number[] = [window.setTimeout(() => setDone(0), 900)]
        for (let n = 1; n <= FILES; n++) timers.push(window.setTimeout(() => setDone(n), 900 + n * 280))
        timers.push(window.setTimeout(() => setRunning(false), 900 + FILES * 280 + 1200))
        return () => timers.forEach((t) => window.clearTimeout(t))
    }, [running])
    const start = () => {
        setDone(null)
        setRunning(true)
        track('demo_interacted', {page: 'loading', component: 'ProgressBar', action: 'run'})
    }
    return (
        <div className="flex w-full max-w-[520px] flex-col items-start gap-density-xl">
            <ProgressBar
                className="w-full"
                label={!running ? 'Exporting the brand' : done === null ? 'Preparing the export' : done === FILES ? 'Export ready' : 'Exporting the brand'}
                value={!running ? 0 : done}
                max={FILES}
                format={{maximumFractionDigits: 0}}
                formatValue={(_, value) => `${value} of ${FILES} files`}
                getAriaValueText={(_, value) => `${value ?? 0} of ${FILES} files`}
            />
            <Button hierarchy="secondary" size="sm" leadingIcon={DownloadSimpleIcon} onClick={start} disabled={running}>
                Run the Export
            </Button>
        </div>
    )
}

export default function LoadingContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>Drydock has four loaders: a standard spinning loader, the “Light Loader”, which has several different variations on its own, the skeleton, which holds the shape of content that's on its way, and the progress bar, for a task that knows how far along it is.</p>
                <p>The Light Loader should only be used if it is fitting of the brand, as it is a more expressive and non-typical loading visual, otherwise, the standard loader gets the job done just fine.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Standard Loader"
                    elevation={2}
                    intro={<p className="body-xl">A spinning gap in the color of the text around it, or in the brand's ink color once it carries a label. Four of its five sizes match the icon sizes of the buttons it stands in for, the fifth is for a page, and it can carry a label and a caption when the wait needs explaining. A brand can have every standard loader become the Light Loader automatically, buttons included.</p>}
                >
                    <Well>
                        <Labelled label="Sizes — xs through xl, in pixels">
                            <div className="flex flex-wrap items-end justify-center gap-xl">
                                {SIZES.map(([size, label]) => (
                                    <div key={size} className="flex flex-col items-center gap-density-xs">
                                        <Loader size={size} />
                                        <span className="body-sm text-text-tertiary">{label}</span>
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
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>Inspired by the natural lights of comb jellies, the Light Loader is a strip of eighteen colored pills animated the way a ctenophore's cilia scatter light. The strip takes the brand's colors — the three action colors in three shades each, then the first three splash colors at three strengths each — so any brand can adopt it; switch the brand in the header to see it retint. Five variants share the strip: four ways to animate it, and a compact inline form for buttons.</p>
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
                        <table className="w-full min-w-[560px] border-collapse text-left body-sm text-text-secondary">
                            <thead>
                                <tr className="header-md-semibold text-text-primary">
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

                <SectionCard
                    title="Skeleton"
                    elevation={4}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>The skeleton holds the shape of content that's on its way. Soft, pulsing shapes sit right where the title, the text, and the details will land, so the page keeps its layout and nothing jumps when the content arrives.</p>
                            <p>It also knows when to stay out of the way. A load has to last 300 ms before the skeleton shows up at all, so a quick one never flashes, and the content takes its place the moment it lands. Save it for content with a known shape; an action in progress, like saving or sending, still gets the standard loader.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Load another report, and the skeleton holds its place until it lands">
                            <SkeletonDemo />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Progress Bar"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>When a task knows how far along it is, show it. The progress bar fills as an upload, an import, or an export runs, and says its value beside its label, as a percentage or as whatever it's counting, like 4 of 12 files.</p>
                            <p>Until a task knows how long it'll take, a short bar sweeps along the track instead, then switches to the real value the moment there is one. It's for work the app is doing; the steps a user moves through, like a checkout, belong to the stepper.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Run an export: it prepares, then counts its files to the end">
                            <ProgressDemo />
                        </Labelled>
                        <Labelled label="SM in a list row, MD on its own, LG as the page's main subject">
                            <div className="flex w-full max-w-[520px] flex-col gap-density-xl">
                                <ProgressBar size="sm" label="handbook.pdf" value={0.4} max={1} />
                                <ProgressBar size="md" label="Importing contacts" value={0.65} max={1} />
                                <ProgressBar size="lg" label="Syncing your library" value={null} />
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
