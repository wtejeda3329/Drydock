import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {Avatar as BaseAvatar} from '@base-ui/react/avatar'
import {UserIcon} from '@phosphor-icons/react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * Avatar — a person (or a team, an account) as a picture, falling back to their initials, or a person glyph when there
 * are none. Code-first (2026-12-18): no Figma set yet, so its `Matrix` story is the reference until there is one.
 *
 * Built on Base UI Avatar: the picture shows only once it has loaded, and the fallback shows until then and whenever
 * it fails, so a broken image never flashes. The picture's `alt` is the name; the initials are hidden from assistive
 * tech and the name is said instead.
 *
 * Sizes sit on the control height scale (2xs 24 to 3xl 80), so an avatar is as tall as the `sm` buttons beside it at
 * `sm`. The fallback is `surface-transparent-primary-action-25` with `primary-ink` initials (`generic`: neutral with
 * `text-primary`), in the header face, so a brand's initials read as that brand.
 *
 * It isn't interactive. To make it a control (an account menu), put it inside a Button or a Menu `trigger`, which
 * brings the hover, held and focus looks.
 */
export const avatarStyles = cva(
    ["relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-pill align-middle"],
    {
        variants: {
            size: {
                "2xs": "size-[24px] min-w-[24px]",
                xs: "size-[32px] min-w-[32px]",
                sm: "size-[40px] min-w-[40px]",
                md: "size-[48px] min-w-[48px]",
                lg: "size-[56px] min-w-[56px]",
                xl: "size-[64px] min-w-[64px]",
                "2xl": "size-[72px] min-w-[72px]",
                "3xl": "size-[80px] min-w-[80px]",
            },
            generic: {
                false: "bg-surface-transparent-primary-action-25 text-primary-ink",
                true: "bg-surface-transparent-neutral-25 text-text-primary",
            },
        },
        defaultVariants: {size: "sm", generic: false},
    },
)

export type AvatarVariantProps = VariantProps<typeof avatarStyles>
export type AvatarSize = NonNullable<AvatarVariantProps["size"]>

/** Initials in the header face, a size per avatar size. */
const initialsType: Record<AvatarSize, string> = {
    "2xs": "header-xs-semibold",
    xs: "header-xs-semibold",
    sm: "header-sm-semibold",
    md: "header-md-semibold",
    lg: "header-lg-semibold",
    xl: "header-xl-semibold",
    "2xl": "header-2xl-semibold",
    "3xl": "header-2xl-semibold",
}

/** The person glyph when there are no initials: about half the avatar. */
export const avatarIconSize: Record<AvatarSize, number> = {"2xs": 14, xs: 16, sm: 20, md: 24, lg: 28, xl: 32, "2xl": 36, "3xl": 40}

/** The first letter of the first and last words: "Maya Chen" → "MC", "Fleet" → "F". */
export function initialsOf(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return ""
    const first = Array.from(words[0])[0] ?? ""
    const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? "") : ""
    return (first + last).toLocaleUpperCase()
}

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
    /** Who it is. The picture's `alt`, the source of the initials, and what a screen reader says. */
    name: string
    /** The picture. Without one (or until it loads, or if it fails) the initials show. */
    src?: string
    /** Initials of your own, when the name's first and last letters aren't right. */
    initials?: string
    /** A glyph for the fallback in place of the initials (a team, a bot). Default a person, when there are no initials. */
    icon?: ReactNode
    size?: AvatarSize
    /** Neutral, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
    /** Hide it from assistive tech, when the name is written beside it. */
    decorative?: boolean
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
    ({name, src, initials, icon, size = "sm", generic = false, decorative = false, className, "aria-label": ariaLabel, ...props}, ref) => {
        const letters = initials ?? initialsOf(name)
        // What it's called: its own `aria-label`, else the name. With neither, or `decorative`, it's hidden.
        const spoken = ariaLabel || name.trim() || undefined
        return (
            <BaseAvatar.Root
                ref={ref}
                {...(decorative || !spoken ? {"aria-hidden": true} : {role: "img", "aria-label": spoken})}
                className={cn(avatarStyles({size, generic}), className)}
                {...props}
            >
                {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
                <BaseAvatar.Fallback aria-hidden className={cn("flex size-full items-center justify-center", initialsType[size])}>
                    {icon ?? (letters ? letters : <UserIcon size={avatarIconSize[size]} weight="light" />)}
                </BaseAvatar.Fallback>
            </BaseAvatar.Root>
        )
    },
)
Avatar.displayName = "Avatar"

export type AvatarGroupProps = ComponentProps<"div"> & {
    /** How many show before the rest collapse into a "+N". Default all. */
    max?: number
    size?: AvatarSize
    generic?: boolean
    /** What the group is, said once ("Editors"). */
    label?: string
}

/**
 * AvatarGroup — a row of avatars that overlap by a quarter, each ringed in the page's own surface so the edges read,
 * with a "+N" past `max`. The group is one image to assistive tech, named by `label` and every name in it.
 */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
    ({max, size = "sm", generic = false, label, className, children, ...props}, ref) => {
        const all = (Array.isArray(children) ? children : [children]).flat().filter(Boolean) as React.ReactElement<AvatarProps>[]
        const shown = max != null && all.length > max ? all.slice(0, Math.max(0, max - 1)) : all
        const rest = all.length - shown.length
        const names = all.map((child) => child.props?.name).filter(Boolean).join(", ")
        return (
            <div
                ref={ref}
                role="img"
                aria-label={label ? `${label}: ${names}` : names}
                className={cn("flex items-center *:not-first:-ms-[calc(var(--avatar-overlap))]", overlap[size], className)}
                {...props}
            >
                {shown.map((child, index) => (
                    <Avatar key={index} {...child.props} size={size} generic={generic} decorative className={cn("ring-2 ring-surface-elevation-0", child.props?.className)} />
                ))}
                {rest > 0 && (
                    <span aria-hidden className={cn(avatarStyles({size, generic}), "ring-2 ring-surface-elevation-0", initialsType[size])}>
                        +{rest}
                    </span>
                )}
            </div>
        )
    },
)
AvatarGroup.displayName = "AvatarGroup"

/** A quarter of each size, as a custom property the overlap reads. */
const overlap: Record<AvatarSize, string> = {
    "2xs": "[--avatar-overlap:6px]",
    xs: "[--avatar-overlap:8px]",
    sm: "[--avatar-overlap:10px]",
    md: "[--avatar-overlap:12px]",
    lg: "[--avatar-overlap:14px]",
    xl: "[--avatar-overlap:16px]",
    "2xl": "[--avatar-overlap:18px]",
    "3xl": "[--avatar-overlap:20px]",
}
