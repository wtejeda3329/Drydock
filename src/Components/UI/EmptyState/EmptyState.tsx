import {type ComponentProps, forwardRef, type ReactNode} from 'react'
import {cva, type VariantProps} from 'class-variance-authority'
import {cn} from '../../../lib/cn'

/**
 * EmptyState — what a list, a table or a page shows when there's nothing in it yet: what would be here, why it's empty,
 * and the one thing to do about it. Code-first (2026-12-18): no Figma set yet, so its `Matrix` story is the reference
 * until there is one. Storybook only (Tej, 2026-12-18): it isn't on drydock.design.
 *
 * An icon in a disc (`surface-transparent-primary-action-10`, `primary-ink`; `generic` neutral), a title, a line of
 * description in `text-secondary`, and `actions` (a primary Button, maybe a tertiary one), centred in a column that
 * caps its line length. `sm` sits inside a card or a panel; `md` fills a page or a main column.
 *
 * Its title is a heading at the level you give it (`headingLevel`, default 2) so it takes its place in the page's
 * outline. It isn't a live region: when it replaces results after a search, announce the change where the search is.
 */
export const emptyStateStyles = cva(["mx-auto flex w-full flex-col items-center text-center"], {
    variants: {
        size: {
            sm: "max-w-[360px] gap-density-sm py-density-xl px-md",
            md: "max-w-[480px] gap-density-md py-density-5xl px-lg",
        },
    },
    defaultVariants: {size: "md"},
})

export const emptyStateIconStyles = cva(["flex shrink-0 items-center justify-center rounded-pill"], {
    variants: {
        size: {
            sm: "size-[48px]",
            md: "size-[64px]",
        },
        generic: {
            false: "bg-surface-transparent-primary-action-10 text-primary-ink",
            true: "bg-surface-transparent-neutral-10 text-text-primary",
        },
    },
    defaultVariants: {size: "md", generic: false},
})

export type EmptyStateVariantProps = VariantProps<typeof emptyStateStyles>
export type EmptyStateSize = NonNullable<EmptyStateVariantProps["size"]>

const titleType: Record<EmptyStateSize, string> = {sm: "header-md-semibold", md: "header-xl-semibold"}
const descriptionType: Record<EmptyStateSize, string> = {sm: "body-sm", md: "body-md"}

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
    /** What would be here, as a Phosphor icon element: `<FolderOpenIcon size={28} weight="light" />`. Name the subject. */
    icon?: ReactNode
    /** Title Case: "No Invoices Yet". */
    title: ReactNode
    /** Sentence case: why it's empty, and what fills it. One or two lines. */
    description?: ReactNode
    /** The thing to do: a primary Button, and at most one more. */
    actions?: ReactNode
    /** The title's heading level. Default 2. */
    headingLevel?: 2 | 3 | 4 | 5 | 6
    size?: EmptyStateSize
    /** Neutral, for internal tools and text-heavy pages. Default false. */
    generic?: boolean
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
    ({icon, title, description, actions, headingLevel = 2, size = "md", generic = false, className, children, ...props}, ref) => {
        const Heading = `h${headingLevel}` as const
        return (
            <div ref={ref} className={cn(emptyStateStyles({size}), className)} {...props}>
                {icon && (
                    <span aria-hidden className={emptyStateIconStyles({size, generic})}>
                        {icon}
                    </span>
                )}
                <div className="flex flex-col gap-density-2xs">
                    <Heading className={cn(titleType[size], "text-text-primary")}>{title}</Heading>
                    {description && <p className={cn(descriptionType[size], "text-text-secondary")}>{description}</p>}
                </div>
                {children}
                {actions && <div className="flex flex-wrap items-center justify-center gap-sm">{actions}</div>}
            </div>
        )
    },
)
EmptyState.displayName = "EmptyState"
