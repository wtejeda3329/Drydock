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
 *   Several at once sit behind the newest, and open into a column while the
 *   stack is hovered or focused (Tej, 2026-12-04; `stacked={false}` keeps
 *   the plain column).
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

/**
 * Where the stack sits: `xl` from its edge. At the bottom, the edge is the top of a docked `BottomNav` where there
 * is one (it says how much of the screen it covers in `--dd-bottom-nav-inset`), so a toast never lies over the
 * tabs (Tej, 2026-12-08). With no bar, or a hidden one, that is the bottom of the screen as before.
 */
const viewportPosition: Record<SnackbarPosition, string> = {
    "bottom-center": "bottom-[calc(var(--spacing-xl)+var(--dd-bottom-nav-inset,0px))] left-1/2 -translate-x-1/2",
    "bottom-end": "bottom-[calc(var(--spacing-xl)+var(--dd-bottom-nav-inset,0px))] right-xl",
    "top-center": "top-xl left-1/2 -translate-x-1/2",
    "top-end": "top-xl right-xl",
}

/** The edge a stack sits on: its toasts come in from there and pile up away from it. */
const edgeOf = (position: SnackbarPosition) => (position.startsWith("top") ? "top" : "bottom")

/**
 * Stacked (the default): toasts sit behind the newest and open into a column on hover or focus. The geometry is
 * the `.dd-toast` rules in `styles/utilities.css`, which read the numbers Base UI puts on each toast.
 */
const stackedToast = {
    bottom: "dd-toast dd-toast-from-bottom",
    top: "dd-toast dd-toast-from-top",
}

/** The plain column (`stacked={false}`): every toast in full, the newest nearest the edge. */
const columnViewport = {
    bottom: "flex flex-col-reverse gap-xs",
    top: "flex flex-col gap-xs",
}

/**
 * Motion in the plain column: toasts rise in from the bottom edge, drop in from the top. Past the `limit` a toast is
 * gone (`data-limited`, which Base UI also makes inert) until one in front of it leaves, as in the stack: only the
 * stack's `.dd-toast[data-limited]` rule hid it, so the column kept the oldest on screen with dead buttons.
 */
const columnToast = {
    bottom: "transition-[opacity,translate] duration-300 ease-out data-starting-style:translate-y-[24px] data-starting-style:opacity-0 data-ending-style:translate-y-[24px] data-ending-style:opacity-0 data-limited:hidden",
    top: "transition-[opacity,translate] duration-300 ease-out data-starting-style:-translate-y-[24px] data-starting-style:opacity-0 data-ending-style:-translate-y-[24px] data-ending-style:opacity-0 data-limited:hidden",
}

/** A toast is thrown away toward its edge, or off to the side. */
const swipeTo = {
    bottom: ["down", "right"],
    top: ["up", "right"],
} satisfies Record<string, ("up" | "down" | "left" | "right")[]>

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

function SnackbarToast({toast, position, stacked}: {toast: Toast.Root.ToastObject<SnackbarToastData>; position: SnackbarPosition; stacked: boolean}) {
    const reason = (toast.type as NotificationReason | undefined) ?? "info"
    const ReasonIcon = toast.data?.icon ?? notificationIcon[reason]
    const providerGeneric = useContext(SnackbarGenericContext)
    const edge = edgeOf(position)
    return (
        <Toast.Root
            toast={toast}
            swipeDirection={swipeTo[edge]}
            className={cn(snackbarStyles({reason, generic: toast.data?.generic ?? providerGeneric}), stacked ? stackedToast[edge] : columnToast[edge])}
        >
            {/* The row is Base UI's Content, which knows when its toast is behind another: the stack hides it then. */}
            <Toast.Content className={cn("flex min-w-0 flex-1 items-center gap-xs self-stretch", stacked && "dd-toast-content")}>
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
            </Toast.Content>
        </Toast.Root>
    )
}

function SnackbarViewport({position, stacked, className}: {position: SnackbarPosition; stacked: boolean; className?: string}) {
    const {toasts} = Toast.useToastManager()
    return (
        <Toast.Viewport
            className={cn(
                // Above Modal and Menu (z-50): a toast fired from inside a modal shows over it. Tooltips are z-70.
                // Stacked, the toasts are placed from this box's edge, so it has no height of its own.
                "fixed z-60 w-[600px] max-w-[calc(100vw-2*var(--spacing-xl))] outline-none",
                viewportPosition[position],
                !stacked && columnViewport[edgeOf(position)],
                className,
            )}
        >
            {toasts.map((toast) => (
                <SnackbarToast key={toast.id} toast={toast as Toast.Root.ToastObject<SnackbarToastData>} position={position} stacked={stacked} />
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
    /**
     * Several toasts sit behind the newest and open into a column on hover or focus (Tej, 2026-12-04). `false` keeps
     * every toast in full, one above the other. Default true.
     */
    stacked?: boolean
    /** Extra classes for the stack container. */
    className?: string
    /** Every toast's info reason on the neutral panel, for internal tools (Tej, 2026-10-31). Default false. */
    generic?: boolean
}

/** Put one of these around the app (inside the `[data-brand]` scope) to enable `useSnackbar()`. */
export function SnackbarProvider({children, timeout = 5000, limit = 3, position = "bottom-center", stacked = true, className, generic = false}: SnackbarProviderProps) {
    return (
        <Toast.Provider timeout={timeout} limit={limit}>
            <SnackbarGenericContext.Provider value={generic}>
                {children}
                <SnackbarViewport position={position} stacked={stacked} className={className} />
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
            // Only what it's given: Base UI merges an update over the toast, so a key sent as `undefined` erased that
            // option (the reason, caption, icon, action), and `timeout: undefined` re-armed the provider's timer on a
            // toast that was meant to stay.
            update: (id: string, options: Partial<SnackbarOptions>) =>
                manager.update<SnackbarToastData>(id, (prev) => ({
                    ...("reason" in options && {type: options.reason}),
                    ...("title" in options && {title: options.title}),
                    ...("description" in options && {description: options.description}),
                    ...("timeout" in options && {timeout: options.timeout}),
                    ...("priority" in options && {priority: options.priority}),
                    ...(("icon" in options || "generic" in options) && {
                        data: {
                            ...prev.data,
                            ...("icon" in options && {icon: options.icon}),
                            ...("generic" in options && {generic: options.generic}),
                        },
                    }),
                    ...("action" in options && {
                        actionProps: options.action ? {children: options.action.label, onClick: options.action.onClick} : undefined,
                    }),
                })),
            toasts: manager.toasts,
        }),
        [manager],
    )
}
