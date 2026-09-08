import {useState} from 'react'
import {ArrowRightIcon, DownloadSimpleIcon, HeartIcon, PlusIcon, ShareNetworkIcon, TrashIcon} from '@phosphor-icons/react'
import {Button} from '../../../Components/UI/Button/Button'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

const HIERARCHIES = ['primary', 'secondary', 'tertiary'] as const
const SIZES = ['lg', 'md', 'sm', 'xs'] as const

/** Components → Buttons. Figma (3330:7970) frames the sections; copy and demos follow the Storybook Button / IconButton sets. */
export default function ButtonsContent() {
    const [loading, setLoading] = useState(false)
    return (
        <>
            <PageSection title="Drydock Button Overview">
                <p>A button is a labelled action. Drydock's buttons come in three hierarchies, four sizes and a handful of variants — pill, icon-only, destructive, generic — and every one of them is the same component underneath, so a brand restyles all of them at once through its tokens.</p>
                <p>Every button has a hover state, a keyboard focus ring and a disabled look, and can show a loading spinner in place of its icon while an action runs.</p>
            </PageSection>

            <PageSection title="Hierarchy">
                <p>Hierarchy conveys importance. Primary is the one action you want taken; secondary is the alternative beside it; tertiary is quiet — no box at rest, a soft fill on hover — for low-emphasis actions like “cancel” or “learn more”. Use one primary per view.</p>
                <DemoCard contentClassName="gap-xl">
                    {HIERARCHIES.map((h) => (
                        <Example key={h} label={h}>
                            <Button hierarchy={h} size="md">Action</Button>
                        </Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="Sizes">
                <p>Large through Xs. Size changes the padding, the label style, the corner radius and the icon size together, so a small button is a small button everywhere.</p>
                <DemoCard contentClassName="items-end gap-xl">
                    {SIZES.map((s) => (
                        <Example key={s} label={s}>
                            <Button size={s} leadingIcon={PlusIcon}>Add item</Button>
                        </Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="Icons">
                <p>A leading icon reinforces the label; a trailing icon points onward. Icons are Light weight and sized with the button.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="leading"><Button leadingIcon={DownloadSimpleIcon}>Download</Button></Example>
                    <Example label="trailing"><Button hierarchy="secondary" trailingIcon={ArrowRightIcon}>Continue</Button></Example>
                    <Example label="both"><Button hierarchy="tertiary" leadingIcon={ShareNetworkIcon} trailingIcon={ArrowRightIcon}>Share</Button></Example>
                </DemoCard>
            </PageSection>

            <PageSection title="Icon buttons">
                <p>When the icon says it all, the label moves into a tooltip and the button becomes a square — or a circle. Icon buttons always carry an accessible name, and show it on hover.</p>
                <DemoCard contentClassName="items-end gap-xl">
                    {SIZES.map((s) => (
                        <Example key={s} label={s}>
                            <div className="flex items-center gap-sm">
                                <IconButton size={s} icon={HeartIcon} aria-label="Favourite" />
                                <IconButton size={s} hierarchy="secondary" circle icon={ShareNetworkIcon} aria-label="Share" />
                                <IconButton size={s} hierarchy="tertiary" circle icon={PlusIcon} aria-label="Add" />
                            </div>
                        </Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="Pills">
                <p>The pill variant keeps the same hierarchy and sizes with fully rounded ends. Primary and secondary buttons tighten their corners on hover; pills and tertiary buttons don't.</p>
                <DemoCard contentClassName="gap-xl">
                    {HIERARCHIES.map((h) => (
                        <Example key={h} label={`${h} pill`}>
                            <Button hierarchy={h} pill leadingIcon={PlusIcon}>Pill button</Button>
                        </Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="States">
                <p>Hover and focus are built in. Loading swaps the icon for a spinner (on CombJelly, the Lights strip) and locks the button; disabled dims it and stays focusable so keyboard users still find it.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="loading — click to try">
                        <Button loading={loading} leadingIcon={DownloadSimpleIcon} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1800) }}>
                            {loading ? 'Saving…' : 'Save changes'}
                        </Button>
                    </Example>
                    <Example label="disabled"><Button disabled>Unavailable</Button></Example>
                    <Example label="secondary disabled"><Button hierarchy="secondary" disabled>Unavailable</Button></Example>
                </DemoCard>
            </PageSection>

            <PageSection title="Destructive & generic">
                <p>Destructive buttons take the error colour for actions that delete or can't be undone. Generic buttons drop the brand colour for a neutral black-or-white treatment — the footer of a modal uses them so the dialog reads the same on every brand.</p>
                <DemoCard contentClassName="gap-xl">
                    <Example label="destructive"><Button destructive leadingIcon={TrashIcon}>Delete</Button></Example>
                    <Example label="destructive secondary"><Button destructive hierarchy="secondary" leadingIcon={TrashIcon}>Delete</Button></Example>
                    <Example label="generic"><Button generic size="sm">Confirm</Button></Example>
                    <Example label="generic secondary"><Button generic hierarchy="secondary" size="sm">Cancel</Button></Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
