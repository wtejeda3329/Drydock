import {FishIcon, WarningIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {Drawer} from '../../../Components/UI/Drawer/Drawer'
import {Modal} from '../../../Components/UI/Modal/Modal'
import {AlertDialogue} from '../../../Components/UI/Notifications/AlertDialogue'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example, Principles} from '../shared'

/** Components → Modals. Copy from Figma (3341:5489, one sentence completed); Drawer and Alert Dialogue are the Storybook siblings. */
export default function ModalsContent() {
    return (
        <>
            <PageSection>
                <p>Modals should only be used when completely necessary as they interrupt the user's workflow and can cause frustration. Good times to use a modal are when you need a user to confirm an action that is destructive or irreversible, or to complete a short, focused task without losing their place.</p>
                <p>The modal component consists of a header, a body, and a footer.</p>
                <Principles
                    ordered={false}
                    items={[
                        {title: 'The header', body: 'should always have a title and a close button. The icon is optional.'},
                        {title: 'The body', body: 'should have whatever information or other interactions necessary for the modal.'},
                        {title: 'The footer', body: 'should have any actions required — generic buttons, so the dialog reads the same on every brand.'},
                    ]}
                />
                <p>On mobile, the modal should appear in 1 of three ways depending on the content and purpose of a given modal; a center modal (like desktop), a quick bottom sheet, or a full screen modal.</p>
            </PageSection>

            <PageSection title="Modal">
                <p>Open it and try the ways out: the close button, Cancel, Escape, or a click on the scrim. Focus moves into the dialog and back to the button that opened it.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="center modal">
                        <Modal
                            trigger={<Button>Open the modal</Button>}
                            icon={FishIcon}
                            title="Modal Header"
                            description="Modal content… Pretty much anything can go here."
                            cancel={{label: 'Cancel'}}
                            confirm={{label: 'Action'}}
                        />
                    </Example>
                    <Example label="wide, no scrim dismissal">
                        <Modal
                            trigger={<Button hierarchy="secondary">Open a wide modal</Button>}
                            width="wide"
                            title="Choose a plan"
                            description="This one only closes from its own controls — clicking the scrim does nothing."
                            disablePointerDismissal
                            cancel={{label: 'Not now'}}
                            confirm={{label: 'Continue'}}
                        />
                    </Example>
                </DemoCard>
            </PageSection>

            <PageSection title="Drawer">
                <p>The bottom sheet is the mobile-friendly modal: the same header, body and footer, sliding up from the bottom edge. The same component can also pin to the left or right for side panels.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="bottom sheet">
                        <Drawer trigger={<Button hierarchy="secondary">Open a bottom sheet</Button>} icon={FishIcon} title="Drawer Title" description="Quick choices live here." cancel={{label: 'Cancel'}} confirm={{label: 'Action'}} />
                    </Example>
                    <Example label="right panel">
                        <Drawer side="right" trigger={<Button hierarchy="secondary">Open a side panel</Button>} title="Details" description="A scrolling panel for longer content." cancel={false} confirm={{label: 'Done'}} />
                    </Example>
                </DemoCard>
            </PageSection>

            <PageSection title="Alert Dialogue">
                <p>For the destructive-or-irreversible case: a centred, reason-coloured dialogue that the scrim will not dismiss, so the user has to choose.</p>
                <DemoCard>
                    <AlertDialogue
                        trigger={<Button destructive>Delete workspace</Button>}
                        reason="error"
                        icon={WarningIcon}
                        title="Delete this workspace?"
                        description="Everything in it goes with it. This can't be undone."
                        cancel={{label: 'Keep it'}}
                        confirm={{label: 'Delete', destructive: true}}
                    />
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
