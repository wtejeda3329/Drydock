import type {ReactNode} from 'react'
import {CaretRightIcon, CompassRoseIcon, CubeTransparentIcon, CursorClickIcon, InfoIcon, SwapIcon, TabsIcon, TrashIcon} from '@phosphor-icons/react'
import sailBlur from '../../../Assets/images/jpegs and pngs/SailBlur.png'
import {Button} from '../../../Components/UI/Button/Button'
import {Card} from '../../../Components/UI/Card/Card'
import {ToolTab} from '../../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../../Components/UI/Tabs/ToolTabBar'

const PRINCIPLES = [
    ['Proportional Styling:', 'Throughout an app, all cards should share the same proportional corner radii, padding, shadows, strokes, and font sizes. This means if a smaller card uses a corner radius of 4px, all cards of that size should use the same corner radius, and cards roughly double that size should use an 8px radius, making everything feel proportional. This can be managed easily with design tokens.'],
    ['Consistent Hierarchy:', 'The title of a card should always be the top and most prevalent piece of text within a card. Buttons and CTAs should be placed consistently at the bottom right of cards. Any other text is tertiary to those other two items, the likelihood is the body copy will hardly be read anyway, it’s shocking you’re even reading this.'],
    ['Room to Breathe:', 'This is of course, at the preference of the specific brand using Drydock, but within a grid of cards, information can start to feel dense. Using more spacing than usual can help make things more legible and the interface feel cleaner.'],
    ['Clear Action Affordance:', 'Is an entire card clickable? Just the buttons within it? Read only? This needs to be made clear with hover states and consistency. Clickable cards should have hover states or action icons or some other affordance to tell the user they can click it. If you have a card that is in fact clickable, make sure you don’t have other cards in your app that look just like it that aren’t clickable.'],
]

const PIE = [
    {label: 'Chart Item 1', value: '$11,107', swatch: 'bg-primary-action'},
    {label: 'Chart Item 2', value: '$2,927', swatch: 'bg-secondary-action'},
    {label: 'Chart Item 3', value: '$1,149', swatch: 'bg-tertiary-action'},
]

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
                    {/* Figma "Card": a primary-accent frame around an elevation-0 content card — image, then the text block. */}
                    <Labelled label="Image Card">
                        <div className="w-full rounded-lg bg-primary-accent p-md">
                            <div className="flex flex-col overflow-hidden rounded-md border border-stroke-subtle bg-surface-elevation-0 p-lg">
                                <img src={sailBlur} alt="A sail against a blurred sky" className="h-[479px] w-full rounded-sm object-cover" />
                                <div className="flex flex-col gap-density-xl px-xl pt-density-7xl pb-density-xl">
                                    <div className="flex flex-col gap-density-xl">
                                        <h4 className="header-lg text-text-primary">This is Indeed a Headline</h4>
                                        <div className="flex flex-col gap-density-sm body-xl text-text-secondary">
                                            <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.</p>
                                            <p>It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages.</p>
                                            <p>Contrary to popular belief, Lorem Ipsum is not simply random text.</p>
                                        </div>
                                    </div>
                                    <span className="accent-md text-primary-action">Accent Text</span>
                                </div>
                            </div>
                        </div>
                    </Labelled>

                    {/* Figma "Pie Card" on surface-primary-elevation-1 with the Neu lg shadow. */}
                    <Labelled label="Neu Style Card">
                        <div className="flex w-full flex-col gap-lg rounded-lg bg-surface-primary-elevation-1 p-xl neu-shadow-lg">
                            <div className="flex items-start justify-between gap-md">
                                <div className="flex flex-col">
                                    <h4 className="header-lg text-text-primary">This is also a Headline</h4>
                                    <span className="body-lg text-text-tertiary">(with interest earned included)</span>
                                </div>
                                <InfoIcon size={12} aria-hidden className="mt-2xs shrink-0 text-text-tertiary" />
                            </div>
                            <div className="relative mx-auto size-[258px] max-w-full">
                                <div
                                    aria-hidden
                                    className="size-full rounded-pill"
                                    style={{
                                        background: 'conic-gradient(var(--dd-primary-action) 0 73%, var(--dd-secondary-action) 73% 92%, var(--dd-tertiary-action) 92% 100%)',
                                        WebkitMask: 'radial-gradient(circle, transparent 60%, black 61%)',
                                        mask: 'radial-gradient(circle, transparent 60%, black 61%)',
                                    }}
                                />
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="display-md-bold text-text-primary">$15,212</span>
                                    <span className="header-md text-text-secondary">Total</span>
                                </div>
                            </div>
                            <ul className="flex flex-col gap-xs body-lg-medium text-text-secondary">
                                {PIE.map((row) => (
                                    <li key={row.label} className="flex items-center gap-xs">
                                        <span aria-hidden className={`size-[16px] shrink-0 rounded-xs ${row.swatch}`} />
                                        <span className="flex-1">{row.label}</span>
                                        <span className="text-text-primary">{row.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </Labelled>

                    {/* Figma "Pie Card" (mist): the glass card over colour, with a mist tab bar, headline, illustration and pill actions. */}
                    <Labelled label="Drydock Mist Style Card">
                        <div className="relative w-full overflow-hidden rounded-2xl bg-surface-transparent-50 p-xs">
                            <div aria-hidden className="pointer-events-none absolute -top-[60px] -left-[40px] size-[300px] rounded-pill bg-splash-2 opacity-70 blur-3xl" />
                            <div aria-hidden className="pointer-events-none absolute -right-[30px] bottom-[40px] size-[221px] rounded-pill bg-splash-3 opacity-70 blur-3xl" />
                            <Card className="relative gap-lg rounded-xl border border-stroke-subtle p-xl">
                                <ToolTabBar aria-label="Card tabs" size="sm" labels="always" defaultValue="card">
                                    <ToolTab value="buttons" icon={CursorClickIcon}>Buttons</ToolTab>
                                    <ToolTab value="card" icon={CompassRoseIcon}>Card Tab</ToolTab>
                                    <ToolTab value="tab" icon={TabsIcon}>Tab Item</ToolTab>
                                </ToolTabBar>
                                <h4 className="header-xl text-text-primary">Headline</h4>
                                {/* Stand-in for the D&S illustration in the design. */}
                                <img src={sailBlur} alt="" className="h-[365px] w-full rounded-md object-cover" />
                                <div className="flex justify-end gap-sm">
                                    <Button hierarchy="tertiary" pill size="lg">Cancel</Button>
                                    <Button hierarchy="secondary" pill size="lg" className="bg-surface-transparent-10 backdrop-blur-[12px]">Buy</Button>
                                </div>
                            </Card>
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
