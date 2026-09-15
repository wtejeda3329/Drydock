import type {ReactNode} from 'react'
import {track} from '../../analytics'
import {Button} from '../../../Components/UI/Button/Button'
import {AlertBanner} from '../../../Components/UI/Notifications/AlertBanner'
import {Snackbar, SnackbarProvider, useSnackbar} from '../../../Components/UI/Notifications/Snackbar'
import {Labelled, SectionCard, Well} from '../shared'

/**
 * `Labelled` parks its demo in a sideways scroller that reserves 48px on every side so the mist shadows are not
 * clipped (`SCROLLER` in `shared.tsx`). A stack of full-width rows never scrolls sideways, and on a phone that
 * reserve costs 96px of a ~300px well — which is what starved a snackbar's copy column down to ~33px and wrapped a
 * one-line message over 4–5 lines. These exhibits keep the 48px inset from `md` up (desktop is unchanged) and run
 * the full width of the well below it, where the room matters more than the shadow.
 */
function RowExhibit({label, children}: {label: ReactNode; children: ReactNode}) {
    return (
        <div className="flex w-full flex-col gap-density-xl">
            <p className="body-xl-medium text-text-secondary">{label}</p>
            <div className="flex w-full flex-col gap-density-md md:px-7xl">{children}</div>
        </div>
    )
}

function ToastButtons() {
    const snackbar = useSnackbar()
    return (
        <div className="flex flex-wrap justify-center gap-sm">
            <Button size="sm" onClick={() => { track('demo_interacted', {page: 'notifications', component: 'Snackbar', action: 'show'}); snackbar.show({reason: 'info', title: 'Saved to your library', action: {label: 'Undo'}}) }}>Show a Snackbar</Button>
            <Button size="sm" hierarchy="secondary" onClick={() => snackbar.show({reason: 'success', title: 'Export finished, good job.'})}>Success</Button>
            <Button size="sm" hierarchy="secondary" onClick={() => snackbar.show({reason: 'warning', title: 'Storage is almost full'})}>Warning</Button>
            <Button size="sm" hierarchy="secondary" destructive onClick={() => snackbar.show({reason: 'error', title: 'Upload failed', description: 'The file is larger than 25 MB.', priority: 'high'})}>Error</Button>
        </div>
    )
}

/** Components → Notifications. Copy from Figma (3341:7778) on the site's section-card pattern; Alert Banner is the Storybook sibling. */
export default function NotificationsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="flex flex-col gap-density-md header-lg text-text-secondary">
                <p>A notification is made up of a few elements that together convey its message. The color and leading icon set the reason — info, success, warning or error — and the text says what happened. If an action is necessary, the notification should provide an affordance for the user to act.</p>
                <p>Snackbars are the passing kind: they appear at the bottom of the screen after a trigger event, carry a close button when they can be dismissed by hand, and disappear on their own after a moment unless they are pinned. Alert banners are the persistent kind: they belong to the page and run edge to edge until they are read or dismissed. If the system needs the user to make a decision, a modal should be used instead.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Snackbar"
                    elevation={2}
                    intro={<p className="body-3xl">Four reasons, one shape: info takes the glass, the others take their status color. Live, they stack from the bottom, pause while you hover them, and clear themselves after five seconds.</p>}
                >
                    <Well>
                        <RowExhibit label="The four reasons — info with an action, error, warning, success">
                            <Snackbar reason="info" title="This is a standard action snackbar" action={{label: 'Action'}} onDismiss={() => undefined} />
                            <Snackbar reason="error" title="This is an error snackbar" onDismiss={() => undefined} />
                            <Snackbar reason="warning" title="This is a warning snackbar" onDismiss={() => undefined} />
                            <Snackbar reason="success" title="This is a success snackbar, good job." onDismiss={() => undefined} />
                        </RowExhibit>
                        <Labelled label="Live — fire one and watch it stack, pause on hover, and clear itself">
                            <SnackbarProvider position="bottom-center">
                                <ToastButtons />
                            </SnackbarProvider>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Alert Banner"
                    elevation={3}
                    intro={<p className="body-3xl">When the message belongs to the page rather than the moment — a service notice, a warning that stays until it's read — the same row runs edge to edge as a banner and can be dismissed.</p>}
                >
                    <Well>
                        <RowExhibit label="The four reasons — info, error, warning with an action, success — all dismissible">
                            <AlertBanner reason="info" title="Scheduled maintenance tonight from 1–2 AM ET." dismissible />
                            <AlertBanner reason="error" title="We couldn't save your changes. Check your connection and try again." dismissible />
                            <AlertBanner reason="warning" title="Your trial ends in 3 days." action={{label: 'Upgrade'}} dismissible />
                            <AlertBanner reason="success" title="Your changes were saved." dismissible />
                        </RowExhibit>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
