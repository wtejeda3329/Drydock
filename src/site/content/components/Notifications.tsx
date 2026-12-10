import {CloudCheckIcon, HourglassMediumIcon, WifiSlashIcon, WrenchIcon} from '@phosphor-icons/react'
import {track} from '../../analytics'
import {Button} from '../../../Components/UI/Button/Button'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import type {NotificationReason} from '../../../Components/UI/Notifications/Notification'
import {Snackbar, SnackbarProvider, useSnackbar} from '../../../Components/UI/Notifications/Snackbar'
import {type SiteBannerMessage, useSiteBanner} from '../../components/SiteBanner'
import {Labelled, SectionCard, Well} from '../shared'

/**
 * Snackbars are `w-full` rows, so an exhibit of them is only ever as wide as what holds it. On desktop that is the
 * whole well (728) — wider than the 600 snackbar Figma draws — so the rows keep a 48px inset there and show the
 * component near its designed width. On a phone the well is ~302 and every pixel of it belongs to the message: the
 * same inset used to leave the copy column at ~33px and wrap a one-line message over 4–5 lines.
 */
const ROWS = 'flex w-full flex-col gap-density-md md:px-7xl'

/**
 * The Alert Banner demo's four banners, one per reason. A banner is full width only, docked under the header (never in
 * a card, never stacked), so the demo docks the real thing there through the site shell (`useSiteBanner`). Each icon
 * names the message's subject; the color already says the reason.
 */
const BANNERS: Record<NotificationReason, SiteBannerMessage & {label: string}> = {
    info: {id: 'info', label: 'Info', reason: 'info', icon: WrenchIcon, title: 'Scheduled maintenance tonight from 1–2 AM ET.'},
    error: {id: 'error', label: 'Error', reason: 'error', icon: WifiSlashIcon, title: "We couldn't save your changes. Check your connection and try again."},
    warning: {id: 'warning', label: 'Warning', reason: 'warning', icon: HourglassMediumIcon, title: 'Your trial ends in 3 days.', action: {label: 'Upgrade'}},
    success: {id: 'success', label: 'Success', reason: 'success', icon: CloudCheckIcon, title: 'Your changes were saved.'},
}
const REASONS = ['info', 'error', 'warning', 'success'] as const

/** One reason at a time: picking one docks its banner, picking it again (or its ×) takes it away. */
function BannerPicker() {
    const [banner, setBanner] = useSiteBanner()
    return (
        <FilterRow
            selection="single"
            aria-label="Alert banner reason"
            value={banner ? [banner.id] : []}
            onValueChange={(value) => {
                const reason = REASONS.find((r) => r === value[0])
                track('demo_interacted', {page: 'notifications', component: 'AlertBanner', action: reason ? `show_${reason}` : 'hide'})
                setBanner(reason ? BANNERS[reason] : null)
            }}
        >
            {REASONS.map((reason) => (
                <Chip key={reason} value={reason}>{BANNERS[reason].label}</Chip>
            ))}
        </FilterRow>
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
            <div className="flex flex-col gap-density-md header-2xl text-text-secondary">
                <p>A notification is made up of a few elements that together convey its message. The color and leading icon set the reason — info, success, warning or error — and the text says what happened. If an action is necessary, the notification should provide an affordance for the user to act.</p>
                <p>Snackbars are the passing kind: they appear at the bottom of the screen after a trigger event, carry a close button when they can be dismissed by hand, and disappear on their own after a moment unless they are pinned. Alert banners are the persistent kind: they belong to the page and run edge to edge until they are read or dismissed. If the system needs the user to make a decision, a modal should be used instead.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Snackbar"
                    elevation={2}
                    intro={<p className="body-xl">Four reasons, one shape: info takes the glass, the others take their status color. Live, they stack from the bottom with the newest in front, open into a column and pause while you hover, focus, or tap the stack, and clear themselves after five seconds.</p>}
                >
                    <Well>
                        <Labelled label="The four reasons — info with an action, error, warning, success" align="start">
                            <div className={ROWS}>
                                <Snackbar reason="info" title="This is a standard action snackbar" action={{label: 'Action'}} onDismiss={() => undefined} />
                                <Snackbar reason="error" title="This is an error snackbar" onDismiss={() => undefined} />
                                <Snackbar reason="warning" title="This is a warning snackbar" onDismiss={() => undefined} />
                                <Snackbar reason="success" title="This is a success snackbar, good job." onDismiss={() => undefined} />
                            </div>
                        </Labelled>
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
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>When the message belongs to the page rather than the moment, like a service notice or a trial that's about to end, the same row runs as a banner. A banner is full width only: docked right under the header, edge to edge of the screen, and never boxed into a card or a column, which is why there isn't one sitting in this card.</p>
                            <p>Pick a reason below and a real one docks under the header, one at a time, because a stack of banners buries the page. Pick it again or dismiss it with the × to take it away, and it clears itself when you leave the page.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="Pick a reason to dock its banner under the header">
                            <BannerPicker />
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
