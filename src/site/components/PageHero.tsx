import type {ReactNode} from 'react'
import {cn} from '../../lib/cn'

/**
 * The hero at the top of every hub page (Figma DD Site). Two shapes, picked
 * per page — not by Anchors / Components ancestry (Tej 2026-09-08):
 *
 * - `single`: one 1256-wide `surface-primary-elevation-2` card (`corner-lg`), `7xl` padding,
 *   text column and graphic column side by side with an `xl` gap
 *   (Figma Anchors screens, e.g. Design Tokens).
 * - `split`: two cards with an `md` gap — the text card (`7xl` padding, an
 *   optional script `eyebrow` above the title) and the graphic card
 *   (Figma Components screens, e.g. Buttons).
 *
 * `graphicSide` flips which side the graphic sits on. The graphic itself is
 * a slot: the animated SVGs come later, so the default is a labeled
 * placeholder.
 */
export type PageHeroProps = {
    layout?: "single" | "split"
    graphicSide?: "left" | "right"
    /** The hub name in the accent face, pinned small to the text card's top-right corner (Figma: Accent/sm, primary-contrast). */
    eyebrow?: ReactNode
    title: ReactNode
    description: ReactNode
    /** The (eventually animated) graphic. Default: a placeholder. */
    graphic?: ReactNode
    className?: string
}

export function GraphicPlaceholder({label = "Animated graphic — added after the content pass", className}: {label?: string; className?: string}) {
    return (
        <div
            aria-hidden
            className={cn(
                "flex min-h-[280px] w-full flex-1 items-center justify-center rounded-lg border border-dashed border-stroke-neutral-primary bg-surface-transparent-primary-action-10 px-xl py-density-xl text-center body-md text-text-tertiary",
                className,
            )}
        >
            {label}
        </div>
    )
}

function HeroText({eyebrow, title, description}: Pick<PageHeroProps, "eyebrow" | "title" | "description">) {
    return (
        <div className="relative flex min-w-0 flex-1 flex-col justify-center gap-density-xl">
            {/* Figma: the hub name in the accent face, small, pinned to the card's top-right corner (px-xl py-density-md). */}
            {eyebrow != null && (
                <span aria-hidden className="pointer-events-none absolute -top-density-7xl -right-7xl px-xl py-density-md accent-2xl text-primary-contrast">
                    {eyebrow}
                </span>
            )}
            <h1 className="display-9xl-bold text-text-secondary">{title}</h1>
            <div className="flex flex-col gap-density-md header-3xl text-text-secondary">
                {typeof description === 'string' ? description.split('\n\n').map((para, i) => <p key={i}>{para}</p>) : description}
            </div>
        </div>
    )
}

export function PageHero({layout = "single", graphicSide = "right", eyebrow, title, description, graphic, className}: PageHeroProps) {
    const art = graphic ?? <GraphicPlaceholder />
    const order = graphicSide === "left" ? "md:flex-row-reverse" : "md:flex-row"
    if (layout === "split") {
        return (
            <section className={cn("flex flex-col gap-md", order, className)}>
                <div className="relative flex flex-1 flex-col rounded-lg bg-surface-primary-elevation-2 px-7xl py-density-7xl">
                    <HeroText eyebrow={eyebrow} title={title} description={description} />
                </div>
                <div className="flex flex-1 items-stretch overflow-hidden rounded-lg bg-surface-primary-elevation-2">{art}</div>
            </section>
        )
    }
    // Tej 2026-09-08: the single-card hero carries no hub label — only the split layout does.
    return (
        <section className={cn("relative rounded-lg bg-surface-primary-elevation-2 px-7xl py-density-7xl", className)}>
            <div className={cn("flex flex-col gap-xl", order)}>
                <HeroText title={title} description={description} />
                <div className="flex min-w-0 flex-1 items-stretch">{art}</div>
            </div>
        </section>
    )
}
