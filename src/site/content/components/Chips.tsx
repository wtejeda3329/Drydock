import {CaretDownIcon, FunnelIcon, TargetIcon} from '@phosphor-icons/react'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {Labelled, SectionCard, Well} from '../shared'

const SIZES = [
    ['lg', 'Large', '68px tall, 24px label, 28px icons'],
    ['md', 'Medium', '54px tall, 20px label, 24px icons'],
    ['sm', 'Small', '40px tall, 16px label, 18px icons'],
    ['xs', 'Xs', '26px tall, 12px label, 14px icons'],
] as const
const FILTERS = ['Open', 'Assigned to me', 'Urgent', 'Done']

/** Components → Chips. Figma (3341:7214) lists the states; sizes and the Filter Row follow the component sets (Xs added 2026-09-08). */
export default function ChipsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="header-lg text-text-secondary">
                <p>A chip is a compact, tappable tag. On its own it toggles: rest, hover, selected. In a row it becomes a filter, where one or several can be on at once. A selected chip can carry a trailing × to switch it off, and chips floating over content pick up the mist shadow so they read as controls, not labels.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Chip"
                    elevation={2}
                    intro={<p className="body-3xl">Four states — default, hover, selected and selected-hover — plus disabled. Hover lifts a faint fill behind the outline; selected fills the pill with the action colour and flips the ink. Every chip below is live.</p>}
                >
                    <Well>
                        <Labelled label="States — default, hover, selected, selected and hovered, disabled">
                            <div className="flex flex-wrap items-center justify-center gap-xl">
                                <Chip elevated={false}>Default</Chip>
                                <Chip elevated={false} {...({'data-hover': ''} as object)}>Hover</Chip>
                                <Chip elevated={false} defaultSelected>Selected</Chip>
                                <Chip elevated={false} defaultSelected {...({'data-hover': ''} as object)}>Selected hover</Chip>
                                <Chip elevated={false} disabled>Disabled</Chip>
                                <Chip elevated={false} disabled defaultSelected>Selected, disabled</Chip>
                            </div>
                        </Labelled>
                        <Labelled label="Icons — leading, trailing, the trailing × while selected, and the mist shadow over content">
                            <div className="flex flex-wrap items-center justify-center gap-xl">
                                <Chip elevated={false} leadingIcon={TargetIcon}>Leading icon</Chip>
                                <Chip elevated={false} trailingIcon={CaretDownIcon}>Trailing icon</Chip>
                                <Chip elevated={false} defaultSelected dismissible>Dismissible</Chip>
                                <Chip elevated leadingIcon={FunnelIcon}>Elevated</Chip>
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Sizes"
                    elevation={3}
                    intro={<p className="body-3xl">Four sizes. Each one sets the padding, the header-medium label style and the icon size together, and the leading and trailing icons always match. Large and Medium sit beside the buttons of the same size; Small and Xs are for dense rows and tags inside cards.</p>}
                >
                    <Well>
                        {SIZES.map(([size, label, note]) => (
                            <Labelled key={size} label={`${label} — ${note}`}>
                                <div className="flex flex-wrap items-center justify-center gap-xl">
                                    <Chip size={size} elevated={false} leadingIcon={TargetIcon}>{label}</Chip>
                                    <Chip size={size} elevated={false} defaultSelected leadingIcon={TargetIcon} trailingIcon={CaretDownIcon}>{label}</Chip>
                                    <Chip size={size} elevated={false} defaultSelected dismissible>{label}</Chip>
                                </div>
                            </Labelled>
                        ))}
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Filter Row"
                    elevation={4}
                    intro={<p className="body-3xl">A row of chips that owns the selection. Multiple selection is the default; single selection behaves like a radio group. Selected chips show the × to clear, the row sizes every chip in it, and arrow keys move between them.</p>}
                >
                    <Well>
                        <Labelled label="Multiple selection (the default)">
                            <FilterRow aria-label="Filters" defaultValue={['Open', 'Assigned to me']}>
                                {FILTERS.map((f) => <Chip key={f} value={f}>{f}</Chip>)}
                            </FilterRow>
                        </Labelled>
                        <Labelled label="Single selection — one on at a time, like a radio group">
                            <FilterRow aria-label="Sort" selection="single" defaultValue={['Newest']} dismissible={false}>
                                <Chip value="Newest">Newest</Chip>
                                <Chip value="Oldest">Oldest</Chip>
                                <Chip value="A → Z">A → Z</Chip>
                            </FilterRow>
                        </Labelled>
                    </Well>
                    <Well>
                        {SIZES.map(([size, label]) => (
                            <Labelled key={size} label={`${label} row`}>
                                <FilterRow aria-label={`${label} filters`} size={size} defaultValue={['Open']}>
                                    {FILTERS.map((f) => <Chip key={f} value={f}>{f}</Chip>)}
                                </FilterRow>
                            </Labelled>
                        ))}
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
