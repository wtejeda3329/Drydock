import {Button} from '../../../Components/UI/Button/Button'
import {AlertBanner} from '../../../Components/UI/Notifications/AlertBanner'
import {Snackbar, SnackbarProvider, useSnackbar} from '../../../Components/UI/Notifications/Snackbar'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard} from '../shared'

function ToastButtons() {
    const snackbar = useSnackbar()
    return (
        <div className="flex flex-wrap gap-sm">
            <Button size="sm" onClick={() => snackbar.show({reason: 'info', title: 'Saved to your library', action: {label: 'Undo'}})}>Show a snackbar</Button>
            <Button size="sm" hierarchy="secondary" onClick={() => snackbar.show({reason: 'success', title: 'Export finished, good job.'})}>Success</Button>
            <Button size="sm" hierarchy="secondary" onClick={() => snackbar.show({reason: 'warning', title: 'Storage is almost full'})}>Warning</Button>
            <Button size="sm" hierarchy="secondary" destructive onClick={() => snackbar.show({reason: 'error', title: 'Upload failed', description: 'The file is larger than 25 MB.', priority: 'high'})}>Error</Button>
        </div>
    )
}

/** Components → Notifications (tab "Snackbars"). Copy from Figma (3341:7778); Alert Banner is the Storybook sibling. */
export default function NotificationsContent() {
    return (
        <>
            <PageSection>
                <p>A snackbar is made up of several different elements that help convey its overall message. The color, leading icon, and info text should tell a user the purpose of the snackbar. If an action is necessary it should provide an affordance for the user to act.</p>
                <p>All snackbars should have a close button and should disappear on their own after a certain period of time. If the system needs the user to make a decision, a modal should be used instead.</p>
            </PageSection>

            <PageSection title="Snackbar Examples">
                <p>Four reasons, one shape: info takes the glass, the others take their status colour.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-md">
                    <Snackbar reason="info" title="This is a standard action snackbar" action={{label: 'Action'}} onDismiss={() => undefined} />
                    <Snackbar reason="error" title="This is an error snackbar" onDismiss={() => undefined} />
                    <Snackbar reason="warning" title="This is a warning snackbar" onDismiss={() => undefined} />
                    <Snackbar reason="success" title="This is a success snackbar, good job." onDismiss={() => undefined} />
                </DemoCard>
                <p>Live, they stack from the bottom, pause while you hover them, and clear themselves after five seconds.</p>
                <DemoCard>
                    <SnackbarProvider position="bottom-center">
                        <ToastButtons />
                    </SnackbarProvider>
                </DemoCard>
            </PageSection>

            <PageSection title="Alert Banner">
                <p>When the message belongs to the page rather than the moment — a service notice, a warning that stays until it's read — the same row runs edge to edge as a banner and can be dismissed.</p>
                <DemoCard contentClassName="flex-col items-stretch gap-density-md">
                    <AlertBanner reason="info" title="Scheduled maintenance tonight from 1–2 AM ET." dismissible />
                    <AlertBanner reason="warning" title="Your trial ends in 3 days." action={{label: 'Upgrade'}} dismissible />
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
