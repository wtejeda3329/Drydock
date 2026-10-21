import {type ComponentProps, forwardRef, type ReactElement, type ReactNode, useMemo} from 'react'
import {Toast} from '@base-ui/react/toast'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {XIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'
import {
    NotificationActionButton,
    NotificationCloseButton,
    NotificationCopy,
    NotificationIcon,
    notificationIcon,
    notificationSurface,
    type NotificationAction,
    type NotificationReason,
} from './Notification'

/**
 * Snackbar — mirrors the Figma `Notification/Snackbar` set 1:1
 * (Reason: Info · Error · Warning · Success).
 *
 * A 600px pill (`px-xl py-density-sm`, `gap-xs`) on the reason surface with
 * the Mist Shadow lg: reason icon (24, Light), title + caption, an optional
 * generic tertiary action, and the 48px circle ×.
 *
 * Two ways to use it:
 * - **Transient toasts** — wrap the app in `SnackbarProvider` and call
 *   `useSnackbar().show({reason, title, description, action})`. Built on
 *   Base UI Toast: a polite live region, stacking with a limit, auto-dismiss
 *   with hover / focus pause, swipe to dismiss, F6 to reach the stack, and
 *   focus management on close. Toasts enter and leave with a rise / fade.
 * - **Inline** — render `<Snackbar>` yourself for a persistent message
 *   (`role="status"`, or pass `role="alert"` for errors that must interrupt).
 */
export const snackbarStyles = cva(
    ["relative flex w-full items-center gap-xs rounded-pill px-xl py-density-sm mist-shadow-lg"],
    {
        variants: {
            reason: notificationSurface,
        },
        defaultVariants: {reason: "info"},
    },
)

export type SnackbarVariantProps = VariantProps<typeof snackbarStyles>

export type SnackbarProps = Omit<ComponentProps<"div">, "title"> & {
    /** Figma Reason. */
    reason?: NotificationReason
    /** Replace the reason's icon. */
    icon?: Icon
    title: ReactNode
    /** Figma "caption copy". */
    description?: ReactNode
    /** Trailing text action — `{label, onClick}` or your own element. */
    action?: NotificationAction | ReactElement
    /** Show the × and call this when it is pressed. */
    onDismiss?: () => void
    dismissLabel?: string
}

export const Snackbar = forwardRef<HTMLDivElement, SnackbarProps>(
    ({reason = "info", icon, title, description, action, onDismiss, dismissLabel = "Dismiss", className, ...props}, ref) => {
        const ReasonIcon = icon ?? notificationIcon[reason]
        return (
            <div ref={ref} role="status" className={cn(snackbarStyles({reason}), className)} {...props}>
                <NotificationIcon icon={ReasonIcon}>
                    <NotificationCopy title={title} description={description} />
                </NotificationIcon>
                {action != null && <NotificationActionButton action={action} />}
                {onDismiss && <NotificationCloseButton onClick={onDismiss} label={dismissLabel} />}
            </div>
        )
    },
)
Snackbar.displayName = "Snackbar"

/* ── Toasts (Base UI Toast) ────────────────────────────────────────────── */

export type SnackbarPosition = "bottom-center" | "bottom-end" | "top-center" | "top-end"

const viewportPosition: Record<SnackbarPosition, string> = {
    "bottom-center": "bottom-xl left-1/2 -translate-x-1/2 flex-col-reverse",
    "bottom-end": "bottom-xl right-xl flex-col-reverse",
    "top-center": "top-xl left-1/2 -translate-x-1/2 flex-col",
    "top-end": "top-xl right-xl flex-col",
}

/** Motion per edge: toasts rise in from the bottom edge, drop in from the top. */
const toastMotion: Record<SnackbarPosition, string> = {
    "bottom-center": "data-starting-style:translate-y-[24px] data-ending-style:translate-y-[24px]",
    "bottom-end": "data-starting-style:translate-y-[24px] data-ending-style:translate-y-[24px]",
    "top-center": "data-starting-style:-translate-y-[24px] data-ending-style:-translate-y-[24px]",
    "top-end": "data-starting-style:-translate-y-[24px] data-ending-style:-translate-y-[24px]",
}

export type SnackbarToastData = {
    icon?: Icon
}

export type SnackbarOptions = {
    reason?: NotificationReason
    title: ReactNode
    description?: ReactNode
    action?: NotificationAction
    /** Replace the reason's icon. */
    icon?: Icon
    /** ms before auto-dismiss; `0` keeps it until dismissed. Defaults to the provider's `timeout`. */
    timeout?: number
    /** Re-using an id updates that toast instead of adding one. */
    id?: string
    /** `high` announces assertively (errors), `low` politely. */
    priority?: "low" | "high"
    onClose?: () => void
}

function SnackbarToast({toast, position}: {toast: Toast.Root.ToastObject<SnackbarToastData>; position: SnackbarPosition}) {
    const reason = (toast.type as NotificationReason | undefined) ?? "info"
    const ReasonIcon = toast.data?.icon ?? notificationIcon[reason]
    return (
        <Toast.Root
            toast={toast}
            className={cn(
                snackbarStyles({reason}),
                "transition-[opacity,translate] duration-300 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
                toastMotion[position],
            )}
        >
            <NotificationIcon icon={ReasonIcon}>
                <div className="flex min-w-0 flex-1 flex-col">
                    <Toast.Title className="header-md-semibold" />
                    <Toast.Description className="body-lg" />
                </div>
            </NotificationIcon>
            {toast.actionProps && <Toast.Action render={<Button hierarchy="tertiary" size="sm" generic />} />}
            <Toast.Close
                aria-label="Dismiss"
                render={<IconButton hierarchy="tertiary" size="md" circle generic icon={XIcon} aria-label="Dismiss" />}
            />
        </Toast.Root>
    )
}

function SnackbarViewport({position, className}: {position: SnackbarPosition; className?: string}) {
    const {toasts} = Toast.useToastManager()
    return (
        <Toast.Viewport
            className={cn(
                "fixed z-50 flex w-[600px] max-w-[calc(100vw-2*var(--spacing-xl))] gap-xs outline-none",
                viewportPosition[position],
                className,
            )}
        >
            {toasts.map((toast) => (
                <SnackbarToast key={toast.id} toast={toast as Toast.Root.ToastObject<SnackbarToastData>} position={position} />
            ))}
        </Toast.Viewport>
    )
}

export type SnackbarProviderProps = {
    children: ReactNode
    /** Default auto-dismiss in ms. Drydock default 5000. */
    timeout?: number
    /** How many toasts stack before the oldest is dropped. */
    limit?: number
    /** Where the stack lives. Figma shows them centered at the bottom. */
    position?: SnackbarPosition
    /** Extra classes for the stack container. */
    className?: string
}

/** Put one of these around the app (inside the `[data-brand]` scope) to enable `useSnackbar()`. */
export function SnackbarProvider({children, timeout = 5000, limit = 3, position = "bottom-center", className}: SnackbarProviderProps) {
    return (
        <Toast.Provider timeout={timeout} limit={limit}>
            {children}
            <SnackbarViewport position={position} className={className} />
        </Toast.Provider>
    )
}

/** `show` / `close` / `update` for the nearest `SnackbarProvider`. */
export function useSnackbar() {
    const manager = Toast.useToastManager()
    return useMemo(
        () => ({
            show: ({reason = "info", title, description, action, icon, timeout, id, priority, onClose}: SnackbarOptions) =>
                manager.add<SnackbarToastData>({
                    id,
                    type: reason,
                    title,
                    description,
                    timeout,
                    priority,
                    onClose,
                    data: icon ? {icon} : undefined,
                    actionProps: action ? {children: action.label, onClick: action.onClick} : undefined,
                }),
            close: (id: string) => manager.close(id),
            update: (id: string, options: Partial<SnackbarOptions>) =>
                manager.update<SnackbarToastData>(id, {
                    type: options.reason,
                    title: options.title,
                    description: options.description,
                    timeout: options.timeout,
                    priority: options.priority,
                    data: options.icon ? {icon: options.icon} : undefined,
                    actionProps: options.action ? {children: options.action.label, onClick: options.action.onClick} : undefined,
                }),
            toasts: manager.toasts,
        }),
        [manager],
    )
}
