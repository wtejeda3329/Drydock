import {ArrowSquareOutIcon, PhosphorLogoIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'

/** Anchors → Icons. Figma screen 3250:1761: the hero, then a single centered tertiary Button out to Phosphor (Frame 56551). */
export default function IconsContent() {
    return (
        <section className="flex w-full items-center justify-center px-xl md:px-22xl">
            <Button hierarchy="tertiary" size="xl" leadingIcon={PhosphorLogoIcon} trailingIcon={ArrowSquareOutIcon} render={<a href="https://phosphoricons.com" target="_blank" rel="noreferrer" />}>
                Check Out Phosphor Icons
            </Button>
        </section>
    )
}
