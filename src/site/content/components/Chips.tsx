import {TargetIcon} from '@phosphor-icons/react'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {GraphicBlock, PageSection} from '../../components/PageSection'
import {DemoCard, Example} from '../shared'

/** Components → Chips. Figma (3341:7214) lists the states; the Filter Row is the Storybook grouping. */
export default function ChipsContent() {
    return (
        <>
            <PageSection>
                <p>A chip is a compact, tappable tag. On its own it toggles: rest, hover, selected. In a row it becomes a filter, where one or several can be on at once. A selected chip can carry a trailing × to switch it off, and chips floating over content pick up the mist shadow so they read as controls, not labels.</p>
            </PageSection>

            <PageSection title="Chip Examples">
                <DemoCard contentClassName="gap-xl">
                    <Example label="Label Only"><Chip elevated={false}>Label Only</Chip></Example>
                    <Example label="Hover State"><Chip elevated={false} {...({'data-hover': ''} as object)}>Hover State</Chip></Example>
                    <Example label="Selected State"><Chip elevated={false} defaultSelected>Selected State</Chip></Example>
                    <Example label="With Leading Icon"><Chip elevated={false} leadingIcon={TargetIcon}>With Leading Icon</Chip></Example>
                    <Example label="Actionable Trailing Icon"><Chip elevated={false} defaultSelected dismissible>Dismissible</Chip></Example>
                    <Example label="Elevated (over content)"><Chip elevated>Elevated</Chip></Example>
                </DemoCard>
                <p>Three sizes match the button sizes they sit beside.</p>
                <DemoCard contentClassName="items-end gap-xl">
                    {(['lg', 'md', 'sm'] as const).map((s) => (
                        <Example key={s} label={s}><Chip size={s} elevated={false} leadingIcon={TargetIcon}>Chip</Chip></Example>
                    ))}
                </DemoCard>
            </PageSection>

            <PageSection title="Filter Row">
                <p>A row of chips that owns the selection. Multiple selection is the default; single selection behaves like a radio group. Selected chips show the × to clear.</p>
                <DemoCard contentClassName="flex-col items-start gap-density-lg">
                    <Example label="multiple">
                        <FilterRow aria-label="Filters" defaultValue={['open', 'mine']}>
                            <Chip value="open">Open</Chip>
                            <Chip value="mine">Assigned to me</Chip>
                            <Chip value="urgent">Urgent</Chip>
                            <Chip value="done">Done</Chip>
                        </FilterRow>
                    </Example>
                    <Example label="single">
                        <FilterRow aria-label="Sort" selection="single" defaultValue={['newest']} dismissible={false}>
                            <Chip value="newest">Newest</Chip>
                            <Chip value="oldest">Oldest</Chip>
                            <Chip value="az">A → Z</Chip>
                        </FilterRow>
                    </Example>
                </DemoCard>
            </PageSection>
            <GraphicBlock />
        </>
    )
}
