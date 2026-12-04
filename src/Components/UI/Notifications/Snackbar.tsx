import {type ComponentProps, createContext, forwardRef, type ReactElement, type ReactNode, useContext, useMemo} from 'react'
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
    notificationGenericInfo,
    notificationSurface,
    type NotificationAction,
    type NotificationReason,
} from './Notification'

/**
 * Snackbar — mirrors the Figma `Notification/Snackbar` set 1:1
 * (Reason: Info · Error · Warning · Success).
 *
 * A 600px panel with `corner-sm` corners (`px-xl py-density-sm`, `gap-xs`; a pill until Tej's 2026-12-03 call) on the
 * reason surface with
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
    ["relative flex w-full items-center gap-xs rounded-sm px-xl py-density-sm mist-shadow-lg"],
    {
        variants: {
            reason: notificationSurface,
            /** Info on the neutral panel instead of the brand glass (`notificationGenericInfo`). */
            generic: {true: "", false: ""},
        },
        compoundVariants: [{reason: "info", generic: true, className: notificationGenericInfo}],
        defaultVariants: {reason: "info", generic: false},
    },
)

export type SnackbarVariantProps = VariantProps<typeof snackbarStyles>

export type SnackbarProps = Omit<ComponentProps<"div">, "title"> & {
    /** Figma Reason. */
    reason?: NotificationReason
    /** Info on the neutral panel instead of the brand glass, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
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
    ({reason = "info", generic = false, icon, title, description, action, onDismiss, dismissLabel = "Dismiss", className, ...props}, ref) => {
        const ReasonIcon = icon ?? notificationIcon[reason]
        return (
            <div ref={ref} role="status" className={cn(snackbarStyles({reason, generic}), className)} {...props}>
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
    generic?: boolean
}

/** Set by `SnackbarProvider generic`: every toast's info reason is neutral unless the toast says otherwise. */
const SnackbarGenericContext = createContext(false)

export type SnackbarOptions = {
    reason?: NotificationReason
    title: ReactNode
    description?: ReactNode
    action?: NotificationAction
    /** Replace the reason's icon. */
    icon?: Icon
    /** Info on the neutral panel. Defaults to the provider's `generic`. */
    generic?: boolean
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
    const providerGeneric = useContext(SnackbarGenericContext)
    return (
        <Toast.Root
            toast={toast}
            className={cn(
                snackbarStyles({reason, generic: toast.data?.generic ?? providerGeneric}),
                "transition-[opacity,translate] duration-300 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0",
                toastMotion[position],
            )}
        >
            <NotificationIcon icon={ReasonIcon}>
                <div className="flex min-w-0 flex-1 flex-col">
                    <Toast.Title className="header-xl-semibold" />
                    <Toast.Description className="body-sm" />
                </div>
            </NotificationIcon>
            {toast.actionProps && <Toast.Action render={<Button hierarchy="tertiary" size="sm" generic />} />}
            <Toast.Close
                aria-label="Dismiss"
                render={<IconButton hierarchy="tertiary" size="sm" circle generic icon={XIcon} aria-label="Dismiss" />}
            />
        </Toast.Root>
    )
}

function SnackbarViewport({position, className}: {position: SnackbarPosition; className?: string}) {
    const {toasts} = Toast.useToastManager()
    return (
        <Toast.Viewport
            className={cn(
                // Above Modal and Menu (z-50): a toast fired from inside a modal shows over it. Tooltips are z-70.
                "fixed z-60 flex w-[600px] max-w-[calc(100vw-2*var(--spacing-xl))] gap-xs outline-none",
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
    /** Every toast's info reason on the neutral panel, for internal tools (Tej, 2026-10-31). Default false. */
    generic?: boolean
}

/** Put one of these around the app (inside the `[data-brand]` scope) to enable `useSnackbar()`. */
export function SnackbarProvider({children, timeout = 5000, limit = 3, position = "bottom-center", className, generic = false}: SnackbarProviderProps) {
    return (
        <Toast.Provider timeout={timeout} limit={limit}>
            <SnackbarGenericContext.Provider value={generic}>
                {children}
                <SnackbarViewport position={position} className={className} />
            </SnackbarGenericContext.Provider>
        </Toast.Provider>
    )
}

/** `show` / `close` / `update` for the nearest `SnackbarProvider`. */
export function useSnackbar() {
    const manager = Toast.useToastManager()
    return useMemo(
        () => ({
            show: ({reason = "info", title, description, action, icon, generic, timeout, id, priority, onClose}: SnackbarOptions) =>
                manager.add<SnackbarToastData>({
                    id,
                    type: reason,
                    title,
                    description,
                    timeout,
                    priority,
                    onClose,
                    data: icon || generic != null ? {icon, generic} : undefined,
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
                    data: options.icon || options.generic != null ? {icon: options.icon, generic: options.generic} : undefined,
                    actionProps: options.action ? {children: options.action.label, onClick: options.action.onClick} : undefined,
                }),
            toasts: manager.toasts,
        }),
        [manager],
    )
}
