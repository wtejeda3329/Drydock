import {ArrowsClockwiseIcon, CaretRightIcon, CubeTransparentIcon, CursorClickIcon, HouseIcon, ListIcon, TrashIcon} from '@phosphor-icons/react'
import sailBlur from '../../../Assets/images/jpegs and pngs/SailBlur.png'
import {Button} from '../../../Components/UI/Button/Button'
import {Card, CardBody, CardCaption, CardTitle} from '../../../Components/UI/Card/Card'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {ToolTab} from '../../../Components/UI/Tabs/ToolTab'
import {ToolTabBar} from '../../../Components/UI/Tabs/ToolTabBar'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example, Principles} from '../shared'

/** Components → Cards. Copy from Figma (3341:4236); the examples are the Storybook Card in the six shapes the design shows. */
export default function CardsContent() {
    return (
        <>
            <PageSection title="Drydock Card Fundamentals">
                <p>Cards are nearly impossible to componentize because there could be hundreds of completely different use cases for them within a single app. For this very same reason, it's imperative to have best practices for cards within a design system.</p>
                <p>Drydock follows these principles for making cards as consistent as possible without needing to compromise on adhering a card to a specific use case.</p>
                <Principles
                    items={[
                        {title: 'Proportional Styling:', body: 'Throughout an app, all cards should share the same proportional corner radii, padding, shadows, strokes, and font sizes. This means if a smaller card uses a corner radius of 4px, all cards of that size should use the same corner radius, and cards roughly double that size should use an 8px radius, making everything feel proportional. This can be managed easily with design tokens.'},
                        {title: 'Consistent Hierarchy:', body: 'The title of a card should always be the top and most prevalent piece of text within a card. Buttons and CTAs should be placed consistently at the bottom right of cards. Any other text is tertiary to those other two items, the likelihood is the body copy will hardly be read anyway, it’s shocking you’re even reading this.'},
                        {title: 'Room to Breathe:', body: 'This is of course, at the preference of the specific brand using Drydock, but within a grid of cards, information can start to feel dense. Using more spacing than usual can help make things more legible and the interface feel cleaner.'},
                        {title: 'Clear Action Affordance:', body: 'Is an entire card clickable? Just the buttons within it? Read only? This needs to be made clear with hover states and consistency. Clickable cards should have hover states or action icons or some other affordance to tell the user they can click it. If you have a card that is in fact clickable, make sure you don’t have other cards in your app that look just like it that aren’t clickable.'},
                    ]}
                />
            </PageSection>

            <PageSection title="Example Cards">
                <p>One base card — the glass surface with a title, body and optional caption — dressed six ways.</p>
                <DemoCard contentClassName="grid grid-cols-1 items-start gap-xl md:grid-cols-2">
                    <Example label="Image Card" className="w-full">
                        <Card className="w-full overflow-hidden p-0">
                            <img src={sailBlur} alt="A sail against a blurred sky" className="h-[180px] w-full object-cover" />
                            <div className="flex flex-col gap-density-sm px-xl py-density-md">
                                <CardTitle>This is Indeed a Headline</CardTitle>
                                <CardBody>
                                    <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s.</p>
                                    <p>Contrary to popular belief, Lorem Ipsum is not simply random text.</p>
                                </CardBody>
                                <span className="accent-md text-primary-action">Accent Text</span>
                            </div>
                        </Card>
                    </Example>
                    <Example label="Neu Style Card" className="w-full">
                        <div className="flex w-full flex-col gap-density-md rounded-md bg-surface-elevation-1 px-xl py-density-lg neu-shadow-lg">
                            <div className="flex flex-col">
                                <span className="header-md-semibold text-text-primary">This is also a Headline</span>
                                <span className="body-lg text-text-tertiary">(with interest earned included)</span>
                            </div>
                            <div className="flex items-baseline gap-xs">
                                <span className="display-md-bold text-primary-action">$15,212</span>
                                <span className="body-xl text-text-secondary">Total</span>
                            </div>
                            <ul className="flex flex-col gap-density-3xs body-lg text-text-secondary">
                                {[['Chart Item 1', '$11,107', 'bg-primary-action'], ['Chart Item 2', '$2,927', 'bg-secondary-action'], ['Chart Item 3', '$1,149', 'bg-tertiary-action']].map(([l, v, dot]) => (
                                    <li key={l} className="flex items-center gap-xs"><span className={`size-[10px] rounded-pill ${dot}`} /><span className="flex-1">{l}</span><span className="text-text-primary">{v}</span></li>
                                ))}
                            </ul>
                        </div>
                    </Example>
                    <Example label="Drydock Mist Style Card" className="w-full">
                        <Card className="w-full">
                            <ToolTabBar aria-label="Card tabs" size="sm" defaultValue="card">
                                <ToolTab value="buttons" icon={CursorClickIcon}>Buttons</ToolTab>
                                <ToolTab value="card" icon={HouseIcon}>Card Tab</ToolTab>
                                <ToolTab value="tab" icon={ListIcon}>Tab Item</ToolTab>
                            </ToolTabBar>
                            <CardTitle>Headline</CardTitle>
                            <CardBody><p>Tabs, text and actions on the glass surface. The buttons sit bottom-right, per the hierarchy rule.</p></CardBody>
                            <div className="flex justify-end gap-sm">
                                <Button hierarchy="secondary" size="sm">Cancel</Button>
                                <Button size="sm">Buy</Button>
                            </div>
                        </Card>
                    </Example>
                    <Example label="Simple Card" className="w-full">
                        <Card className="w-full flex-row items-center gap-md">
                            <CubeTransparentIcon size={32} className="shrink-0 text-primary-action" />
                            <CardTitle>Transparency</CardTitle>
                        </Card>
                    </Example>
                    <Example label="Call-to-Action Card — the whole card is the button" className="w-full">
                        <Card interactive className="w-full flex-row items-center gap-md" onClick={() => undefined}>
                            <div className="flex min-w-0 flex-1 flex-col">
                                <CardTitle>Complete Your Weekly Survey</CardTitle>
                                <CardCaption className="static">Week of 6/17 - 6/24</CardCaption>
                            </div>
                            <CaretRightIcon size={24} className="shrink-0 text-primary-action" />
                        </Card>
                    </Example>
                    <Example label="Actionable Card — actions inside a read-only card" className="w-full">
                        <Card className="w-full">
                            <div className="flex items-start justify-between gap-md">
                                <div className="flex flex-col">
                                    <span className="body-lg text-text-tertiary">Fulfillment Rating</span>
                                    <span className="flex items-baseline gap-2xs"><span className="display-md-bold text-text-primary">5</span><span className="body-xl text-text-secondary">/ 7</span></span>
                                </div>
                                <div className="flex gap-2xs">
                                    <IconButton hierarchy="tertiary" size="sm" circle icon={ArrowsClockwiseIcon} aria-label="Refresh" />
                                    <IconButton hierarchy="tertiary" size="sm" circle destructive icon={TrashIcon} aria-label="Delete" />
                                </div>
                            </div>
                        </Card>
                    </Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
