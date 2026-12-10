import {type ComponentProps, forwardRef, type ReactElement, type ReactNode, useState} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'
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
 * AlertBanner — mirrors the Figma `Notification/AlertBanner` set 1:1
 * (Reason: Info · Error · Warning · Success).
 *
 * The Snackbar row without the panel's corners: full width, square corners, a
 * bottom rule (`stroke-subtle` for Info, `stroke-neutral-primary` for the
 * status reasons) so it docks under a nav bar, edge to edge: never inside a
 * card, panel or column (Tej, 2026-11-10 and 2026-11-23). Persistent rather
 * than transient — it stays until dismissed or the condition clears.
 *
 * **Where it goes:** directly under the top nav, with no gap, and full width,
 * edge to edge of the screen. Never inside the page's padding, never as a
 * card among the content, never floating: it has no radius precisely so it
 * docks flush (Tej, 2026-10-21). Several at once stack, flush, in the same
 * spot. A message that belongs to one card or one dialog is not a banner.
 *
 * No shadow (Tej, 2026-12-09, in the Figma set): it docks flush under the
 * nav as part of the page's chrome, so the Mist Shadow lg the floating
 * Snackbar wears made a docked bar look like it hovered.
 *
 * Base UI has no primitive for a static banner, so the semantics are here:
 * Info / Success are `role="status"` (polite), Error / Warning are
 * `role="alert"` (assertive). `dismissible` shows the × and the banner
 * removes itself (uncontrolled) or reports through `onOpenChange`.
 */
export const alertBannerStyles = cva(["relative flex w-full items-start gap-xs border-b px-xl py-density-sm md:items-center"], {
    variants: {
        reason: {
            info: cn(notificationSurface.info, "border-stroke-subtle"),
            error: cn(notificationSurface.error, "border-stroke-neutral-primary"),
            warning: cn(notificationSurface.warning, "border-stroke-neutral-primary"),
            success: cn(notificationSurface.success, "border-stroke-neutral-primary"),
        },
        /** Info on the neutral panel instead of the brand glass (`notificationGenericInfo`). */
        generic: {true: "", false: ""},
    },
    compoundVariants: [{reason: "info", generic: true, className: notificationGenericInfo}],
    defaultVariants: {reason: "info", generic: false},
})

export type AlertBannerVariantProps = VariantProps<typeof alertBannerStyles>

export type AlertBannerProps = Omit<ComponentProps<"div">, "title"> & {
    /** Figma Reason. */
    /** Info on the neutral panel instead of the brand glass, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    reason?: NotificationReason
    /** Replace the reason's icon. */
    icon?: Icon
    title: ReactNode
    /** Figma "caption copy". */
    description?: ReactNode
    /** Trailing text action — `{label, onClick}` or your own element. */
    action?: NotificationAction | ReactElement
    /** Show the ×. Default true (Figma always draws it). */
    dismissible?: boolean
    dismissLabel?: string
    /** Controlled visibility. */
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

export const AlertBanner = forwardRef<HTMLDivElement, AlertBannerProps>(
    (
        {reason = "info", generic = false, icon, title, description, action, dismissible = true, dismissLabel = "Dismiss", open, defaultOpen = true, onOpenChange, className, role, ...props},
        ref,
    ) => {
        const [internal, setInternal] = useState(defaultOpen)
        const isOpen = open ?? internal
        if (!isOpen) return null
        const ReasonIcon = icon ?? notificationIcon[reason]
        const dismiss = () => {
            if (open === undefined) setInternal(false)
            onOpenChange?.(false)
        }
        return (
            <div
                ref={ref}
                role={role ?? (reason === "error" || reason === "warning" ? "alert" : "status")}
                className={cn(alertBannerStyles({reason, generic}), className)}
                {...props}
            >
                {/* ⚠️ Below md the action goes UNDER the copy (Tej's CombJelly
                    portal, 2026-10-21): beside it, a two-word action left the
                    title and description a few words wide on a phone. From md
                    up it's the Figma row; the × top-aligns on a phone so it
                    sits by the title. */}
                <div className="flex min-w-0 flex-1 flex-col items-start gap-density-xs md:flex-row md:items-center md:gap-xs">
                    <NotificationIcon icon={ReasonIcon}>
                        <NotificationCopy title={title} description={description} />
                    </NotificationIcon>
                    {action != null && <NotificationActionButton action={action} />}
                </div>
                {dismissible && <NotificationCloseButton onClick={dismiss} label={dismissLabel} />}
            </div>
        )
    },
)
AlertBanner.displayName = "AlertBanner"
