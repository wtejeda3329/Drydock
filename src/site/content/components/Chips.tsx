import {BellIcon, CaretDownIcon, ChatCircleIcon, FunnelIcon, TargetIcon} from '@phosphor-icons/react'
import {Badge} from '../../../Components/UI/Badge/Badge'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {IconButton} from '../../../Components/UI/IconButton/IconButton'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {Labelled, SectionCard, Well} from '../shared'

// The control scale (src/lib/controlSize.ts): a size is the chip's height, shared with every control of that size.
const SIZES = [
    ['2xl', '2XL', '72px tall, 28px icons'],
    ['xl', 'XL', '64px tall, 24px icons'],
    ['lg', 'LG', '56px tall, 24px icons'],
    ['md', 'MD', '48px tall, 20px icons'],
    ['sm', 'SM', '40px tall, 18px icons'],
    ['xs', 'XS', '32px tall, 14px icons'],
] as const
const FILTERS = ['Open', 'Assigned to me', 'Urgent', 'Done']

/**
 * Components → Chips. Figma (3341:7214) lists the states; sizes and the Filter Row follow the component sets (Xs added
 * 2026-09-08). Badges sit here, with how they differ from a chip (Tej, 2026-12-18).
 */
export default function ChipsContent() {
    return (
        <section className="mx-auto flex w-full max-w-[968px] flex-col gap-density-15xl">
            <div className="header-2xl text-text-secondary">
                <p>A chip is a compact, tappable tag. On its own it toggles: rest, hover, selected. In a row it becomes a filter, where one or several can be on at once. A selected chip can carry a trailing × to switch it off, and chips floating over content pick up the mist shadow so they read as controls, not labels.</p>
            </div>

            <div className="flex w-full flex-col gap-density-5xl">
                <SectionCard
                    title="Chip"
                    elevation={2}
                    intro={<p className="body-xl">Four states — default, hover, selected and selected-hover — plus disabled. Hover lifts a faint fill behind the outline; selected fills the pill with the action color and flips the ink. Every chip below is live.</p>}
                >
                    <Well>
                        <Labelled label="States — default, hover, selected, selected and hovered, disabled">
                            <div className="flex flex-wrap items-center justify-center gap-xl">
                                <Chip size="lg" elevated={false}>Default</Chip>
                                <Chip size="lg" elevated={false} {...({'data-hover': ''} as object)}>Hover</Chip>
                                <Chip size="lg" elevated={false} defaultSelected>Selected</Chip>
                                <Chip size="lg" elevated={false} defaultSelected {...({'data-hover': ''} as object)}>Selected Hover</Chip>
                                <Chip size="lg" elevated={false} disabled>Disabled</Chip>
                                <Chip size="lg" elevated={false} disabled defaultSelected>Selected, Disabled</Chip>
                            </div>
                        </Labelled>
                        <Labelled label="Icons — leading, trailing, the trailing × while selected, and the mist shadow over content">
                            <div className="flex flex-wrap items-center justify-center gap-xl">
                                <Chip size="lg" elevated={false} leadingIcon={TargetIcon}>Leading Icon</Chip>
                                <Chip size="lg" elevated={false} trailingIcon={CaretDownIcon}>Trailing Icon</Chip>
                                <Chip size="lg" elevated={false} defaultSelected dismissible>Dismissible</Chip>
                                <Chip size="lg" elevated leadingIcon={FunnelIcon}>Elevated</Chip>
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>

                <SectionCard
                    title="Sizes"
                    elevation={3}
                    intro={<p className="body-xl">Six sizes on the control scale every Drydock control shares: a size is the chip's height, so a SM chip sits level with the SM buttons, fields and segmented controls beside it. Each size also sets the header-medium label style and the icon size, and the leading and trailing icons always match. XS and SM are for dense rows and tags inside cards.</p>}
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
                    intro={<p className="body-xl">A row of chips that owns the selection. Multiple selection is the default; single selection behaves like a radio group. Selected chips show the × to clear, the row sizes every chip in it, and arrow keys move between them.</p>}
                >
                    <Well>
                        <Labelled label="Multiple selection (the default)">
                            <FilterRow size="lg" aria-label="Filters" defaultValue={['Open', 'Assigned to me']}>
                                {FILTERS.map((f) => <Chip key={f} value={f}>{f}</Chip>)}
                            </FilterRow>
                        </Labelled>
                        <Labelled label="Single selection — one on at a time, like a radio group">
                            <FilterRow size="lg" aria-label="Sort" selection="single" defaultValue={['Newest']} dismissible={false}>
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

                <SectionCard
                    title="Badges"
                    elevation={5}
                    intro={
                        <div className="flex flex-col gap-density-md body-xl">
                            <p>A badge looks a lot like a chip, but it does the opposite job. A chip is a control: it filters, toggles, and gets picked, so it has hover, held, and focus states. A badge is only ever read. It describes what it sits on, like a status, a count of what's waiting, or a dot that says something is new, so it has no states at all.</p>
                            <p>The rule of thumb: if clicking it should do something, it's a chip. If it only tells the user something, it's a badge.</p>
                        </div>
                    }
                >
                    <Well>
                        <Labelled label="The same word, as a chip and as a badge">
                            <div className="flex flex-wrap items-center gap-xl">
                                <Chip size="sm" leadingIcon={FunnelIcon}>Urgent</Chip>
                                <Badge tone="error">Urgent</Badge>
                            </div>
                        </Labelled>
                        <Labelled label="Statuses, by meaning">
                            <div className="flex flex-wrap items-center gap-sm">
                                <Badge tone="success">Live</Badge>
                                <Badge tone="warning">In Review</Badge>
                                <Badge tone="error">Failed</Badge>
                                <Badge tone="neutral">Draft</Badge>
                                <Badge tone="brand">Beta</Badge>
                            </div>
                        </Labelled>
                        <Labelled label="A count and a dot on a control, said in the control's own name">
                            <div className="flex flex-wrap items-center gap-xl">
                                <span className="relative inline-flex">
                                    <IconButton icon={BellIcon} aria-label="Notifications, 3 unread" hierarchy="tertiary" circle />
                                    <Badge tone="strong" size="sm" count={3} aria-hidden className="pointer-events-none absolute -end-3xs -top-3xs" />
                                </span>
                                <span className="relative inline-flex">
                                    <IconButton icon={ChatCircleIcon} aria-label="Messages, new" hierarchy="tertiary" circle />
                                    <Badge tone="strong" size="sm" dot aria-hidden className="pointer-events-none absolute end-xs top-xs" />
                                </span>
                            </div>
                        </Labelled>
                    </Well>
                </SectionCard>
            </div>
        </section>
    )
}
