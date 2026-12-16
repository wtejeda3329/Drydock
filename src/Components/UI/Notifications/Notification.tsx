import type {ReactElement, ReactNode} from 'react'
import type {Icon} from '@phosphor-icons/react/dist/lib/types'
import {BugIcon, CheeseIcon, InfoIcon, TrophyIcon, WarningIcon, XIcon} from '@phosphor-icons/react'
import {Button} from '../Button/Button'
import {IconButton} from '../IconButton/IconButton'

/**
 * Shared pieces of the Figma **Notifications** page — Snackbar, Alert Banner
 * and Alert Dialogue all use the same Reason (Info · Error · Warning ·
 * Success) palette, the same copy block and the same generic controls.
 *
 * Reason → surface / ink (Figma):
 * - Info: `surface-transparent-primary-action-10-inverted` glass, `text-primary`
 * - Error: `surface-error`, ink `surface-error-inverted`
 * - Warning: `surface-warning`, ink `surface-warning-inverted`
 * - Success: `surface-success`, ink `surface-success-inverted`
 *
 * The floating surfaces carry a Mist Shadow (drop shadows + backdrop blur +
 * the inner glow): lg on the Snackbar, md on the AlertDialogue. The
 * AlertBanner has none: it docks flush under the nav (Tej, 2026-12-09). Icons are Phosphor Light in the reason ink: Cheese (Info,
 * Figma's "new" glyph — the dialogue uses Info), Bug, Warning, Trophy.
 *
 * ── ⚠️ THE ICON RULE (Tej, 2026-09-24) ──────────────────────────────────
 * **The reason's icon is a FALLBACK, not the answer. Pass `icon` whenever
 * the situation has a more relevant glyph.** Every one of these components
 * takes it.
 *
 * `notificationIcon` maps a SEVERITY, and severity is the one thing a
 * message never needs a picture of — the surface colour already says it.
 * What the picture should say is what the message is ABOUT. The default is
 * only right when there is nothing more specific to draw.
 *
 * `error: Bug` makes this concrete and is the one that gets misused: a bug
 * is a SOFTWARE FAULT. "Los Angeles is not available yet" is not a bug, and
 * drawing an insect next to it tells somebody their city is broken. That
 * one wants a map pin. A failed payment wants a card, a rejected upload a
 * file, an expired session a clock.
 *
 * The same rule holds for every icon-bearing component in Drydock, and for
 * the accessible names that become tooltips: pick the glyph for the
 * SUBJECT, and only fall back to the category when the subject has none.
 * ────────────────────────────────────────────────────────────────────────
 * Title is `header-xl-semibold`, the caption `body-sm` (14px — Figma drew it
 * at 12, but body copy sits on the type floor system-wide; Tej 2026-09-08).
 * Controls are the `generic`
 * (mono) Button family so they sit on any reason color: a tertiary `sm`
 * action and a `sm` tertiary circle IconButton with a Light ×, both 40, so
 * the row is one height (Tej, 2026-11-01; Figma's × is 48). The alert
 * dialogue's corner × is in no row and stays `md`.
 */
export type NotificationReason = "info" | "error" | "warning" | "success"

export const NOTIFICATION_REASONS: NotificationReason[] = ["info", "error", "warning", "success"]

/** Reason surface + ink. */
export const notificationSurface: Record<NotificationReason, string> = {
    info: "bg-surface-transparent-primary-action-10-inverted text-text-primary",
    error: "bg-surface-error text-surface-error-inverted",
    warning: "bg-surface-warning text-surface-warning-inverted",
    success: "bg-surface-success text-surface-success-inverted",
}

/**
 * Info, generic (Tej, 2026-10-31): the neutral panel instead of the brand glass, opaque so it reads over a scrim or
 * a map, for internal tools and text-heavy pages. The other reasons are status colours and stay as they are.
 */
export const notificationGenericInfo = "bg-surface-elevation-1 bg-none text-text-primary border-stroke-neutral-subtle"

/** Reason icons for Snackbar / Alert Banner (Figma: Cheese, Bug, Warning, Trophy). */
export const notificationIcon: Record<NotificationReason, Icon> = {
    info: CheeseIcon,
    error: BugIcon,
    warning: WarningIcon,
    success: TrophyIcon,
}

/** Reason icons for the Alert Dialogue (Figma swaps Cheese for Info). */
export const alertDialogueIcon: Record<NotificationReason, Icon> = {...notificationIcon, info: InfoIcon}

export type NotificationAction = {
    label: ReactNode
    onClick?: () => void
    /** Render the action as a destructive primary button (delete, remove). Alert dialogues default to it for `reason="error"`. */
    destructive?: boolean
}

export type NotificationCopyProps = {
    /** Figma Reason. */
    reason?: NotificationReason
    /** Replace the reason's icon. */
    icon?: Icon
    title: ReactNode
    /** Figma "caption copy". */
    description?: ReactNode
}

/** Text block shared by the row layouts. */
/**
 * A notification row's reason icon WITH its copy: the icon in line with the
 * title's first line, not centred on title and description together (Tej,
 * 2026-10-21: "in line is better"). The icon's box is one line of the title's
 * type tall (`h-lh` under `header-xl-semibold`, the title's style) at the top
 * of the pair, the rule Checkbox and Toggle use for their control.
 *
 * ⚠️ Icon and copy are ONE group the row centres. Pinning the icon to the
 * row's top instead put it above a one-line title whenever something else
 * (the ×, or an action) made the row taller than the copy.
 */
export function NotificationIcon({icon: Glyph, children}: {icon: Icon; children: ReactNode}) {
    return (
        <div className="flex min-w-0 flex-1 items-start gap-xs">
            <span className="flex h-lh shrink-0 items-center header-xl-semibold" aria-hidden>
                <Glyph size={24} weight="light" />
            </span>
            {children}
        </div>
    )
}

export function NotificationCopy({title, description, center = false}: {title: ReactNode; description?: ReactNode; center?: boolean}) {
    return (
        // ⚠️ The CENTRED variant is the alert dialogue's stack and moves with
        // it: `body-md` (16px) and `density-sm` between the heading and the
        // subtext, which were flush (Tej, 2026-09-24). The row variant is a
        // toast and is unchanged — a notification line is not a dialogue.
        <div
            className={
                center
                    ? "flex w-full flex-col items-center gap-density-sm pt-density-xs pb-density-md text-center"
                    : "flex min-w-0 flex-1 flex-col"
            }
        >
            {/* A word with no spaces (a file name) breaks rather than running out of the panel: `anywhere`, not
                `break-word`, so a centred column is sized to the panel and not to the word. */}
            <div className="max-w-full header-xl-semibold wrap-anywhere">{title}</div>
            {description != null && <div className={center ? "body-md" : "body-sm"}>{description}</div>}
        </div>
    )
}

/** The Small generic tertiary text button Figma draws as the row action. */
export function NotificationActionButton({action}: {action: NotificationAction | ReactElement}) {
    if ("label" in action) {
        return (
            <Button hierarchy="tertiary" size="sm" generic onClick={action.onClick}>
                {action.label}
            </Button>
        )
    }
    return action
}

/**
 * The generic circle × at the end of every notification. `sm` in a row, the height of the `sm` action beside it (Tej,
 * 2026-11-01: Figma drew it 48 beside a 44 action); the alert dialogue passes `md` for its corner ×.
 */
export function NotificationCloseButton({onClick, label = "Dismiss", size = "sm", className}: {onClick?: () => void; label?: string; size?: "sm" | "md"; className?: string}) {
    return <IconButton hierarchy="tertiary" size={size} circle generic icon={XIcon} aria-label={label} onClick={onClick} className={className} />
}
