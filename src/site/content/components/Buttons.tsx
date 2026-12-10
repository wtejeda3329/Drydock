import {useSectionViewed} from '../../components/PageSection'
import {useState, type ReactNode} from 'react'
import {ArrowRightIcon, DownloadSimpleIcon, HeartIcon, PlusIcon, ShareNetworkIcon, TrashIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'

// The control scale (src/lib/controlSize.ts): a size is the button's height, shared with every control of that size.
const SIZES = ['xl', 'lg', 'md', 'sm', 'xs', '2xs'] as const
const SIZE_LABEL = {xl: 'XL · 64', lg: 'LG · 56', md: 'MD · 48', sm: 'SM · 40', xs: 'XS · 32', '2xs': '2XS · 24'} as const

/** Figma Frame 56541: a corner-lg elevation-2 card — display title, body copy, then the demo row 32 apart. */
function SectionCard({title, description, children}: {title: string; description: ReactNode; children: ReactNode}) {
    return (
        <div className="flex w-full flex-col justify-center gap-density-3xl rounded-lg bg-surface-primary-elevation-2 px-xl py-density-5xl md:px-15xl">
            <div className="flex w-full flex-col gap-density-md text-text-secondary">
                <h3 ref={useSectionViewed(title)} className="display-7xl-semibold">{title}</h3>
                <p className="body-xl">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3xl">{children}</div>
        </div>
    )
}

/** Components → Buttons. Figma 3330:7970 frames the page (intro block, then seven section cards); the copy and demos are ours, from the Storybook Button / IconButton sets. */
export default function ButtonsContent() {
    const [loading, setLoading] = useState(false)
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            {/* Figma Frame 56561: Header xl/Bold title, Header lg/Regular copy, 40 apart. */}
            <div className="flex w-full flex-col gap-density-5xl text-text-secondary">
                <h2 className="header-3xl-bold">Drydock Button Overview</h2>
                <div className="flex flex-col gap-density-md header-2xl">
                    <p>A button is a labeled action. Drydock's buttons come in three hierarchies, six sizes and a handful of variants — pill, icon-only, destructive, generic — and every one of them is the same component underneath, so a brand restyles all of them at once through its tokens.</p>
                    <p>Every button has a hover state, a keyboard focus ring and a disabled look, and can show a loading spinner centered over its content while an action runs.</p>
                </div>
            </div>

            {/* Figma Frame 56564: the section cards, 40 apart. */}
            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard title="Hierarchy" description="Hierarchy conveys importance. Primary is the one action you want taken; secondary is the alternative beside it; tertiary is quiet — no box at rest, a soft fill on hover — for low-emphasis actions like “cancel” or “learn more”. Use one primary per view.">
                    <Button hierarchy="primary" size="xl">Primary</Button>
                    <Button hierarchy="secondary" size="xl">Secondary</Button>
                    <Button hierarchy="tertiary" size="xl">Tertiary</Button>
                </SectionCard>

                <SectionCard title="Sizes" description="XL through 2XS, on the control scale every Drydock control shares: a size is the button's height, so a SM button is exactly as tall as the SM chips, fields and tabs beside it. Size also sets the label style, the corner radius and the icon size together.">
                    {SIZES.map((s) => (
                        <Button key={s} size={s} leadingIcon={PlusIcon}>{SIZE_LABEL[s]}</Button>
                    ))}
                </SectionCard>

                <SectionCard title="Icons" description="A leading icon reinforces the label; a trailing icon points onward. Icons are Light weight and sized with the button.">
                    <Button leadingIcon={DownloadSimpleIcon}>Leading Icon</Button>
                    <Button hierarchy="secondary" trailingIcon={ArrowRightIcon}>Trailing Icon</Button>
                    <Button hierarchy="tertiary" leadingIcon={ShareNetworkIcon} trailingIcon={ArrowRightIcon}>Both</Button>
                </SectionCard>

                <SectionCard title="Icon Buttons" description="When the icon says it all, the label moves into a tooltip and the button becomes a square — or a circle. Icon buttons always carry an accessible name, and show it on hover. XL through 2XS, left to right, each a square as wide as it is tall.">
                    {SIZES.map((s) => (
                        <div key={s} className="flex items-center gap-sm">
                            <IconButton size={s} icon={HeartIcon} aria-label={`Favorite (${SIZE_LABEL[s]})`} />
                            <IconButton size={s} hierarchy="secondary" circle icon={ShareNetworkIcon} aria-label={`Share (${SIZE_LABEL[s]})`} />
                            <IconButton size={s} hierarchy="tertiary" circle icon={PlusIcon} aria-label={`Add (${SIZE_LABEL[s]})`} />
                        </div>
                    ))}
                </SectionCard>

                <SectionCard title="Pills" description="The pill variant keeps the same hierarchy and sizes with fully rounded ends. Primary and secondary buttons tighten their corners on hover; pills and tertiary buttons don't.">
                    <Button hierarchy="primary" pill leadingIcon={PlusIcon}>Primary Pill</Button>
                    <Button hierarchy="secondary" pill leadingIcon={PlusIcon}>Secondary Pill</Button>
                    <Button hierarchy="tertiary" pill leadingIcon={PlusIcon}>Tertiary Pill</Button>
                </SectionCard>

                <SectionCard title="States" description="Hover and focus are built in. Loading locks the button and keeps it exactly the same size — the label and icons turn invisible and a spinner sits centered over them — so nothing around it shifts; click the first one to try it. Disabled dims a button and takes it out of the tab order; the disabled ones here are set to stay focusable, so keyboard users still find them.">
                    <Button loading={loading} leadingIcon={DownloadSimpleIcon} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1800) }}>
                        Save Changes
                    </Button>
                    <Button disabled focusableWhenDisabled>Disabled</Button>
                    <Button hierarchy="secondary" disabled focusableWhenDisabled>Disabled</Button>
                    <Button hierarchy="tertiary" disabled focusableWhenDisabled>Disabled</Button>
                </SectionCard>

                <SectionCard title="Destructive & Generic" description="Destructive buttons take the error color for actions that delete or can't be undone. Generic buttons drop the brand color for a neutral black-or-white treatment — the footer of a modal uses them so the dialog reads the same on every brand.">
                    <Button destructive leadingIcon={TrashIcon}>Delete</Button>
                    <Button destructive hierarchy="secondary" leadingIcon={TrashIcon}>Delete</Button>
                    <Button generic>Generic</Button>
                    <Button generic hierarchy="secondary">Generic</Button>
                </SectionCard>
            </div>
        </section>
    )
}
