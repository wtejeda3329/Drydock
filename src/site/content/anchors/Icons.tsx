import {ArrowSquareOutIcon, PhosphorLogoIcon} from '@phosphor-icons/react'

/** Anchors → Icons. Figma screen 3250:1761: the hero, then a single centred link out to Phosphor (Frame 56551). */
export default function IconsContent() {
    return (
        <section className="flex w-full items-center justify-center px-xl md:px-22xl">
            <a
                href="https://phosphoricons.com"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-density-xl rounded-sm text-center header-xl-bold text-text-secondary transition-colors hover:text-primary-action focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-action"
            >
                <PhosphorLogoIcon size={40} aria-hidden className="shrink-0" />
                <span>Checkout Phosphor Icons</span>
                <ArrowSquareOutIcon size={40} aria-hidden className="shrink-0 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
            </a>
        </section>
    )
}
