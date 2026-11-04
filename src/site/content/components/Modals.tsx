import {track} from '../../analytics'
import {FishIcon, WarningIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {Drawer} from '../../../Components/UI/Drawer/Drawer'
import {Modal} from '../../../Components/UI/Modal/Modal'
import {AlertDialogue} from '../../../Components/UI/Notifications/AlertDialogue'
import {Labelled, SectionCard, Well} from '../shared'

/** Components → Modals. Copy from Figma (3341:5489, one sentence completed) on the site's section-card pattern; Drawer and Alert Dialogue are the Storybook siblings. */
export default function ModalsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex w-full flex-col gap-density-5xl header-2xl text-text-secondary">
                <div className="flex flex-col gap-density-md">
                    <p>Modals should only be used when completely necessary as they interrupt the user's workflow and can cause frustration. Good times to use a modal are when you need a user to confirm an action that is destructive or irreversible, or to complete a short, focused task without losing their place.</p>
                    <p>The modal component consists of a header, a body, and a footer.</p>
                </div>
                <ul className="flex list-disc flex-col gap-density-md pl-4xl">
                    <li><strong className="header-2xl-bold text-text-primary">The header</strong> should always have a title and a close button. The icon is optional.</li>
                    <li><strong className="header-2xl-bold text-text-primary">The body</strong> should have whatever information or other interactions necessary for the modal.</li>
                    <li><strong className="header-2xl-bold text-text-primary">The footer</strong> should have any actions required — generic buttons, so the dialog reads the same on every brand.</li>
                </ul>
                <p>On mobile, the modal should appear in 1 of three ways depending on the content and purpose of a given modal; a center modal (like desktop), a quick bottom sheet, or a side panel; a bottom sheet can grow to almost the full screen for longer content.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Modal"
                    elevation={2}
                    intro={<p className="body-xl">Open it and try the ways out: the close button, Cancel, Escape, or a click on the scrim. Focus moves into the dialog and back to the button that opened it.</p>}
                >
                    <Well>
                        <Labelled label="Center modal">
                            <Modal
                                trigger={<Button onClick={() => track('demo_interacted', {page: 'modals', component: 'Modal', action: 'open'})}>Open the Modal</Button>}
                                icon={FishIcon}
                                title="Modal Header"
                                description="Modal content… Pretty much anything can go here."
                                cancel={{label: 'Cancel'}}
                                confirm={{label: 'Action'}}
                            />
                        </Labelled>
                        <Labelled label="Wide, no scrim dismissal">
                            <Modal
                                trigger={<Button hierarchy="secondary" onClick={() => track('demo_interacted', {page: 'modals', component: 'Modal', action: 'open_wide'})}>Open a Wide Modal</Button>}
                                width="wide"
                                title="Choose a Plan"
                                description="This one only closes from its own controls — clicking the scrim does nothing."
                                disablePointerDismissal
                                cancel={{label: 'Not now'}}
                                confirm={{label: 'Continue'}}
                            />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Drawer"
                    elevation={3}
                    intro={<p className="body-xl">The bottom sheet is the mobile-friendly modal: the same header, body and footer, sliding up from the bottom edge. The same component can also pin to the left or right for side panels.</p>}
                >
                    <Well>
                        <Labelled label="Bottom sheet">
                            <Drawer trigger={<Button hierarchy="secondary" onClick={() => track('demo_interacted', {page: 'modals', component: 'Drawer', action: 'open_bottom'})}>Open a Bottom Sheet</Button>} icon={FishIcon} title="Drawer Title" description="Quick choices live here." cancel={{label: 'Cancel'}} confirm={{label: 'Action'}} />
                        </Labelled>
                        <Labelled label="Right panel">
                            <Drawer side="right" trigger={<Button hierarchy="secondary" onClick={() => track('demo_interacted', {page: 'modals', component: 'Drawer', action: 'open_side'})}>Open a Side Panel</Button>} title="Details" description="A scrolling panel for longer content." cancel={false} confirm={{label: 'Done'}} />
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Alert Dialogue"
                    elevation={4}
                    intro={<p className="body-xl">For the destructive-or-irreversible case: a centered, reason-colored dialogue that the scrim will not dismiss, so the user has to choose.</p>}
                >
                    <Well>
                        <Labelled label="Destructive confirmation">
                            <AlertDialogue
                                trigger={<Button destructive onClick={() => track('demo_interacted', {page: 'modals', component: 'AlertDialogue', action: 'open'})}>Delete Workspace</Button>}
                                reason="error"
                                icon={WarningIcon}
                                title="Delete This Workspace?"
                                description="Everything in it goes with it. This can't be undone."
                                cancel={{label: 'Keep it'}}
                                confirm={{label: 'Delete', destructive: true}}
                            />
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
