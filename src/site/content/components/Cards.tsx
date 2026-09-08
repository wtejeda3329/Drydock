import type {ReactNode} from 'react'
import {CaretRightIcon, CubeTransparentIcon, InfoIcon, NumberSquareOneIcon, NumberSquareThreeIcon, NumberSquareTwoIcon, SwapIcon, TrashIcon} from '@phosphor-icons/react'
import mistIllustration from '../../../Assets/images/jpegs and pngs/MistCardIllustration.png'
import cardImage from '../../../Assets/images/jpegs and pngs/CardImage.jpg'
import {ToolTab} from '../../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../../Components/UI/Tabs/ToolTabBar'

const PRINCIPLES = [
    ['Proportional Styling:', 'Throughout an app, all cards should share the same proportional corner radii, padding, shadows, strokes, and font sizes. This means if a smaller card uses a corner radius of 4px, all cards of that size should use the same corner radius, and cards roughly double that size should use an 8px radius, making everything feel proportional. This can be managed easily with design tokens.'],
    ['Consistent Hierarchy:', 'The title of a card should always be the top and most prevalent piece of text within a card. Buttons and CTAs should be placed consistently at the bottom right of cards. Any other text is tertiary to those other two items, the likelihood is the body copy will hardly be read anyway, it’s shocking you’re even reading this.'],
    ['Room to Breathe:', 'This is of course, at the preference of the specific brand using Drydock, but within a grid of cards, information can start to feel dense. Using more spacing than usual can help make things more legible and the interface feel cleaner.'],
    ['Clear Action Affordance:', 'Is an entire card clickable? Just the buttons within it? Read only? This needs to be made clear with hover states and consistency. Clickable cards should have hover states or action icons or some other affordance to tell the user they can click it. If you have a card that is in fact clickable, make sure you don’t have other cards in your app that look just like it that aren’t clickable.'],
]

const PIE = [
    {label: 'Chart Item 1', value: '$11,107', color: 'var(--dd-splash-1)', share: 0.64},
    {label: 'Chart Item 2', value: '$2,927', color: 'var(--dd-splash-2)', share: 0.21},
    {label: 'Chart Item 3', value: '$1,149', color: 'var(--dd-splash-3)', share: 0.15},
]


/** The thick three-segment ring (Figma "Chart", 258 square): round caps with a gap between segments, the total in the middle. */
function Donut() {
    const r = 40
    const c = 2 * Math.PI * r
    const gap = 9
    // Each segment starts where the previous ones end.
    const starts = PIE.map((_, i) => PIE.slice(0, i).reduce((sum, seg) => sum + seg.share * c, 0))
    return (
        <div className="relative size-[258px] max-w-full">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                {PIE.map((seg, i) => {
                    const len = Math.max(seg.share * c - gap, 2)
                    return <circle key={seg.label} cx="50" cy="50" r={r} fill="none" strokeWidth="12" strokeLinecap="round" style={{stroke: seg.color}} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-starts[i]! - gap / 2} />
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="display-md-bold text-primary-action">$15,212</span>
                <span className="header-md-semibold text-text-secondary">Total</span>
            </div>
        </div>
    )
}

/** Figma: each example is its Body xl/Medium label over the card, 24 apart. */
function Labelled({label, children}: {label: string; children: ReactNode}) {
    return (
        <div className="flex w-full flex-col items-start gap-density-xl">
            <p className="body-xl-medium text-text-secondary">{label}</p>
            {children}
        </div>
    )
}

/** Components → Cards. Figma 3341:4236 (section 3341:4606) verbatim: the fundamentals block, then the Example Cards card holding the six examples in a 524 column. */
export default function CardsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex w-full flex-col gap-density-5xl text-text-secondary">
                <h2 className="header-xl-bold">Drydock Card Fundamentals</h2>
                <div className="flex flex-col gap-density-md header-lg">
                    <p>Cards are nearly impossible to componentize because there could be hundreds of completely different use cases for them within a single app. For this very same reason, it’s imperative to have best practices for cards within a design system.</p>
                    <p>Drydock follows these principles for making cards as consistent as possible without needing to compromise on adhering a card to a specific use case.</p>
                </div>
                <ol className="flex list-decimal flex-col gap-density-md pl-4xl header-lg">
                    {PRINCIPLES.map(([title, body]) => (
                        <li key={title}><strong className="font-bold text-text-primary">{title}</strong> {body}</li>
                    ))}
                </ol>
            </div>

            <div className="flex w-full flex-col gap-density-3xl rounded-lg bg-surface-primary-elevation-2 px-xl py-density-5xl md:px-15xl">
                <h3 className="display-lg-semibold text-text-secondary">Example Cards</h3>
                <div className="flex w-full max-w-[524px] flex-col gap-density-8xl">
                    {/* Full-bleed image on an elevation-0 card, the accent line over the picture, centred headline, bulleted copy. */}
                    <Labelled label="Image Card">
                        <div className="relative flex w-full flex-col overflow-hidden rounded-lg bg-surface-elevation-0 primary-shadow-lg">
                            <img src={cardImage} alt="A figure against a blurred sunset" className="h-[400px] w-full object-cover" />
                            <span className="absolute top-md right-xl accent-sm text-text-secondary">Accent Text</span>
                            <div className="flex flex-col gap-density-lg px-xl pt-density-xl pb-density-3xl">
                                <h4 className="header-lg text-center text-text-primary">This is Indeed a Headline</h4>
                                <ul className="flex list-disc flex-col gap-density-sm pl-xl body-xl text-text-secondary">
                                    <li>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.</li>
                                    <li>It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages.</li>
                                    <li>Contrary to popular belief, Lorem Ipsum is not simply random text.</li>
                                </ul>
                            </div>
                        </div>
                    </Labelled>

                    {/* Figma "Pie Card": the Neu lg shadow, the thick three-segment ring in the splash colours, legend in the same inks. */}
                    <Labelled label="Neu Style Card">
                        <div className="flex w-full flex-col items-center gap-lg rounded-lg bg-surface-elevation-1 p-xl neu-shadow-lg-always-black">
                            <div className="flex flex-col items-center text-center">
                                <h4 className="header-lg-bold text-text-primary">This is also a Headline</h4>
                                <span className="flex items-center gap-2xs body-lg text-text-secondary">(with interest earned included) <InfoIcon size={12} aria-hidden /></span>
                            </div>
                            <Donut />
                            <ul className="flex w-full flex-col gap-sm body-xl-medium">
                                {PIE.map((row) => (
                                    <li key={row.label} className="flex items-center gap-sm" style={{color: row.color}}>
                                        <span aria-hidden className="size-[16px] shrink-0 rounded-pill" style={{background: row.color}} />
                                        <span className="flex-1">{row.label}</span>
                                        <span>{row.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Labelled>

                    {/* Figma Frame 56600: a transparent-50 well clipping four blurred splash circles (hard-light), with the glass Pie Card on top. */}
                    <Labelled label="Drydock Mist Style Card">
                        <div className="relative w-full overflow-clip rounded-2xl bg-surface-transparent-50 p-xs shadow-[4px_4px_36px_-24px_var(--dd-surface-transparent-10),12px_12px_100px_-24px_var(--dd-surface-transparent-50)]">
                            {/* Ellipse 663–666: splash-1 at 300, splash-2 at 221, layer blur 30, positioned as designed. */}
                            <div aria-hidden className="pointer-events-none absolute top-[-146px] left-[520px] size-[300px] rounded-pill bg-splash-1 mix-blend-hard-light blur-[30px]" />
                            <div aria-hidden className="pointer-events-none absolute top-[-213px] left-[362px] size-[221px] rounded-pill bg-splash-2 mix-blend-hard-light blur-[30px]" />
                            <div aria-hidden className="pointer-events-none absolute top-[480px] left-[-289px] size-[300px] rounded-pill bg-splash-1 mix-blend-hard-light blur-[30px]" />
                            <div aria-hidden className="pointer-events-none absolute top-[640px] left-[-22px] size-[221px] rounded-pill bg-splash-2 mix-blend-hard-light blur-[30px]" />
                            {/* Pie Card: transparent-neutral-10 stroke, transparent-10 glass with a 20px backdrop blur, the mist lg shadow and inner glow. */}
                            <div className="relative flex w-full flex-col gap-xl overflow-clip rounded-xl border border-surface-transparent-neutral-10 p-xl mist-shadow-lg">
                                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-surface-transparent-10 backdrop-blur-[20px]" />
                                <ToolTabBar aria-label="Card tabs" size="sm" labels="always" stretch defaultValue="card" className="relative border border-surface-transparent-neutral-10 bg-surface-transparent-10 backdrop-blur-[16px] mist-shadow-md">
                                    {([['buttons', 'Buttons', NumberSquareOneIcon], ['card', 'Card Tab', NumberSquareTwoIcon], ['tab', 'Tab Item', NumberSquareThreeIcon]] as const).map(([v, l, Icon]) => (
                                        <ToolTab key={v} value={v} icon={Icon} className="text-text-primary data-active:border data-active:border-surface-transparent-10 data-active:bg-surface-transparent-90 data-active:text-text-primary">{l}</ToolTab>
                                    ))}
                                </ToolTabBar>
                                <h4 className="relative header-xl-semibold text-text-primary">Headline</h4>
                                <div className="relative flex h-[365px] w-full items-center justify-center overflow-clip rounded-lg backdrop-blur-[8px] mist-shadow-sm">
                                    <img src={mistIllustration} alt="" className="size-full object-cover" />
                                </div>
                                <div className="relative flex w-full items-center justify-end gap-md">
                                    <button type="button" className="cursor-pointer rounded-pill px-xl py-sm header-lg text-text-secondary transition-colors hover:bg-surface-transparent-10-inverted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action">Cancel</button>
                                    <button type="button" className="relative cursor-pointer overflow-hidden rounded-pill border border-stroke-subtle px-xl py-sm header-lg text-text-primary mist-shadow-sm transition-colors hover:border-stroke-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action">
                                        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-surface-transparent-10 backdrop-blur-[12px]" />
                                        <span className="relative">Buy</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Labelled>

                    <Labelled label="Simple Card">
                        <div className="flex w-full items-center gap-md rounded-md bg-surface-transparent-10-inverted p-md backdrop-blur-[6px]">
                            <CubeTransparentIcon size={48} aria-hidden className="shrink-0 text-primary-action" />
                            <span className="header-xl text-text-primary">Transparency</span>
                        </div>
                    </Labelled>

                    {/* Figma "ActionItemButton": the whole card is the button. */}
                    <Labelled label="Call-to-Action Card">
                        <button
                            type="button"
                            className="group flex w-[361px] max-w-full cursor-pointer items-center gap-md rounded-sm bg-surface-elevation-0 px-md py-sm text-left primary-shadow-md transition-[background-color,box-shadow] hover:bg-surface-elevation-1 hover:primary-shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action"
                        >
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="label-sm text-text-primary">Complete Your Weekly Survey</span>
                                <span className="body-md text-text-tertiary">Week of 6/17 - 6/24</span>
                            </span>
                            <CaretRightIcon size={32} aria-hidden className="shrink-0 text-primary-action transition-transform group-hover:translate-x-2xs" />
                        </button>
                    </Labelled>

                    {/* Figma "ChartCard": a read-only metric with two actions inside it. */}
                    <Labelled label="Actionable Card">
                        <div className="flex w-full items-center gap-md rounded-sm bg-surface-elevation-0 px-md py-sm primary-shadow-md">
                            <div className="flex min-w-0 flex-1 flex-col">
                                <span className="flex items-center gap-2xs body-md text-text-secondary"><span aria-hidden className="size-[10px] rounded-pill bg-splash-1" />Fulfillment Rating</span>
                                <span className="flex items-baseline gap-2xs"><span className="header-2xl-bold text-text-primary">5</span><span className="label-sm text-text-tertiary">/ 7</span></span>
                            </div>
                            <button type="button" aria-label="Delete" className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-sm bg-surface-error text-unchanging-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action">
                                <TrashIcon size={20} />
                            </button>
                            <button type="button" aria-label="Swap" className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-sm bg-primary-action text-text-on-primary transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-action">
                                <SwapIcon size={20} />
                            </button>
                        </div>
                    </Labelled>
                </div>
            </div>
        </section>
    )
}
