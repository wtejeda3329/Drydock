import {Link} from 'react-router-dom'
import {InfoIcon, QuestionIcon, ShareNetworkIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {Popover} from '../../../Components/UI/Popover/Popover'
import {TextLink} from '../../../Components/UI/TextLink/TextLink'
import {Tooltip, TooltipProvider} from '../../../Components/UI/Tooltip/Tooltip'
import {Labelled, SectionCard, Well} from '../shared'

/**
 * Components → Tooltips & Popovers. Copy from Figma (3341:8906) on the site's section-card pattern; the timing rule is
 * Drydock's own. The Popover joined with the tab's new name (Tej's pick "Broaden Two Tabs", 2026-12-18).
 */
export default function TooltipsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>You should be generous with tooltip implementation, especially if you have a non-technical user base. It is unlikely a user will ever get upset by seeing too many tooltips, but they will certainly get frustrated if they don't know what anything in your interface is.</p>
                <p>Drydock's rule: anything without a visible label shows its label as a tooltip — icon buttons, collapsed tabs, a collapsed side nav — and it shows quickly. Drydock doesn't make its users wait or guess.</p>
                <p>When a hint needs more than a line, or something to click, it becomes a popover.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Tooltip Example"
                    elevation={2}
                    intro={<p className="body-xl">Hover, focus, or tap either icon. A tooltip can carry a supporting line under its label, and points from whichever side has room.</p>}
                >
                    <TooltipProvider>
                        <Well>
                            <Labelled label="On an icon, and with supporting text">
                                <div className="flex flex-wrap items-center justify-center gap-xl">
                                    {/* Info and help glyphs do nothing else, so a tap opens them (`openOnClick`); a tap on a control only runs the control. */}
                                    <Tooltip content="This is a tooltip" openOnClick>
                                        <IconButton hierarchy="tertiary" size="md" circle icon={InfoIcon} aria-label="Info" tooltip={false} />
                                    </Tooltip>
                                    <Tooltip content="Sync status" supporting="Last synced 2 minutes ago" openOnClick>
                                        <IconButton hierarchy="tertiary" size="md" circle icon={QuestionIcon} aria-label="Sync status" tooltip={false} />
                                    </Tooltip>
                                </div>
                            </Labelled>
                            <Labelled label="Placement — top, right, bottom and left">
                                <div className="flex flex-wrap items-center justify-center gap-xl">
                                    {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                                        <Tooltip key={side} content={`Opens ${side}`} side={side}>
                                            <Button hierarchy="secondary" size="sm">{side}</Button>
                                        </Tooltip>
                                    ))}
                                </div>
                            </Labelled>
                        </Well>
                    </TooltipProvider>
                </SectionCard>

                <SectionCard
                    title="Popover"
                    elevation={4}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>A popover is the next step up from a tooltip. It opens on a click and stays open until it's closed, so it can hold what a tooltip can't: a link, a quick setting, or a short form. The page stays live behind it, and Escape or a click anywhere else puts it away.</p>
                            <p>Tooltips label things; popovers let users do something with them. Anything longer than a quick task, or anything that has to be finished before moving on, belongs in a modal instead.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="A quick task, with a title and a ×">
                            <Popover
                                trigger={<Button hierarchy="secondary" size="sm" leadingIcon={ShareNetworkIcon}>Share</Button>}
                                title="Share This Brand"
                                description="Anyone with the link can open it in the Builder."
                            >
                                <div className="flex flex-wrap gap-sm">
                                    <Button size="sm">Copy Link</Button>
                                    <Button hierarchy="tertiary" size="sm">Download</Button>
                                </div>
                            </Popover>
                        </Labelled>
                        <Labelled label="An explanation with a link, which a tooltip can't hold">
                            <Popover
                                size="sm"
                                title="What Is Density?"
                                trigger={<Button hierarchy="tertiary" size="sm">What&rsquo;s This?</Button>}
                            >
                                <p className="body-sm text-text-secondary">
                                    Density sets how much room the content gets: tight, normal, or loose. <TextLink render={<Link to="/anchors/spacing" />}>See it on Spacing &amp; Sizing</TextLink>.
                                </p>
                            </Popover>
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
