import {ChartLineUpIcon, ExportIcon, PlusIcon} from '@phosphor-icons/react'
import {Avatar, AvatarGroup} from '../../../Components/UI/Avatar/Avatar'
import {Badge} from '../../../Components/UI/Badge/Badge'
import {Button} from '../../../Components/UI/Button/Button'
import {Card} from '../../../Components/UI/Card/Card'
import {DailyLine, type DailyLinePoint} from '../../../Components/UI/Charts/DailyLine'
import {StatTile} from '../../../Components/UI/Charts/StatTile'
import {Chip} from '../../../Components/UI/Chip/Chip'
import {FilterRow} from '../../../Components/UI/FilterRow/FilterRow'
import {ProgressBar} from '../../../Components/UI/Progress/ProgressBar'
import {Checkbox} from '../../../Components/UI/Selections/Checkbox'
import {Toggle} from '../../../Components/UI/Selections/Toggle'
import {Slider} from '../../../Components/UI/Slider/Slider'
import {cn} from '../../../lib/cn'

/**
 * What the home hero's layers hold (2026-12-21): a made-up app, the kit it's built from and the tokens under that,
 * only Drydock's own components in the tokens of whatever `data-brand` scope holds them. Nothing here is a real
 * control for the visitor: the hero renders it `inert`.
 */

/** Two weeks of made-up visits: the same every render, so the pictures never drift. */
const VISITS: DailyLinePoint[] = Array.from({length: 14}, (_, i) => {
    const start = Date.UTC(2026, 11, 7)
    const weekend = new Date(start + i * 86_400_000).getUTCDay() % 6 === 0
    return {day: new Date(start + i * 86_400_000).toISOString().slice(0, 10), value: Math.round(40 + 12 * Math.sin(i / 2.2) + i * 1.6 - (weekend ? 8 : 0))}
})

/** `data-rise` marks the screen's rows, so a smaller pane can show only its first few (DryDockScene's `screen`). */
const rise = () => ({'data-rise': ''})

/** A dashboard: greeting, actions, a range filter, three figures, a chart and a settings card. Lays itself out by
 *  its own width (container queries), so the same screen fills a stage or a phone. */
export function HeroScreen({className}: {className?: string}) {
    return (
        <div className={cn('@container flex flex-col gap-density-lg text-text-primary', className)}>
            <div {...rise()} className="flex items-center justify-between gap-md">
                <div className="flex min-w-0 items-center gap-sm">
                    <Avatar name="Alex Rivera" size="md" decorative/>
                    <div className="flex min-w-0 flex-col">
                        <span className="label-sm text-text-secondary">Good morning, Alex</span>
                        <span className="header-2xl-semibold truncate">Weekly Report</span>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-xs">
                    <Button size="sm" hierarchy="secondary" pill leadingIcon={ExportIcon} className="hidden @lg:inline-flex">Export</Button>
                    <Button size="sm" pill leadingIcon={PlusIcon} className="hidden @md:inline-flex">New Report</Button>
                </div>
            </div>
            <div {...rise()}>
                <FilterRow size="sm" selection="single" dismissible={false} defaultValue={['week']} aria-label="Range">
                    <Chip value="today">Today</Chip>
                    <Chip value="week">This Week</Chip>
                    <Chip value="month">This Month</Chip>
                    <Chip value="year" className="hidden @md:inline-flex">This Year</Chip>
                </FilterRow>
            </div>
            <div {...rise()} className="grid grid-cols-2 gap-sm @2xl:grid-cols-3">
                <StatTile label="Visits" value="2,481" change="+12%" note="against last week"/>
                <StatTile label="Sign-Ups" value="318" change="+4%" note="against last week"/>
                <StatTile label="Refunds" value="3" change="−2" goodWhen="down" note="against last week" className="hidden @2xl:flex"/>
            </div>
            <div {...rise()} className="grid gap-sm @2xl:grid-cols-[1.5fr_1fr]">
                <Card className="gap-density-sm">
                    <div className="flex items-center justify-between gap-sm">
                        <span className="header-lg-semibold flex items-center gap-2xs"><ChartLineUpIcon size={20}/>Visits by Day</span>
                        <Badge tone="success" size="sm">Live</Badge>
                    </div>
                    <DailyLine points={VISITS} label="Visits by day" height={120}/>
                </Card>
                <Card className="hidden gap-density-md @2xl:flex">
                    <span className="header-lg-semibold">Sharing</span>
                    <Toggle defaultChecked label="Weekly email"/>
                    <Checkbox defaultChecked>Include charts</Checkbox>
                    <ProgressBar value={64} label="Storage" showValue size="sm"/>
                    <AvatarGroup size="sm" label="Shared with">
                        <Avatar name="Maya Chen"/>
                        <Avatar name="Ana Souza"/>
                        <Avatar name="Kenji Mori"/>
                    </AvatarGroup>
                </Card>
            </div>
        </div>
    )
}

/**
 * The kit: one of each everyday control, the middle layer of the dry dock. The pane above covers this one's far corner
 * (the top right here), so the controls sit along its near edges: a column down the left, and a band along the
 * bottom.
 */
export function HeroKit({className}: {className?: string}) {
    return (
        <div className={cn('flex h-full flex-col justify-between text-text-primary', className)}>
            <div className="flex flex-col items-start gap-density-sm">
                <Button size="sm" pill>Get Started</Button>
                <Chip size="sm" defaultSelected>Design</Chip>
                <Toggle defaultChecked label="Alerts"/>
            </div>
            <div className="flex flex-col gap-density-sm">
                <div className="flex items-center justify-between gap-sm">
                    <Checkbox defaultChecked>Saved</Checkbox>
                    <Chip size="sm">Code</Chip>
                    <Badge tone="strong" size="sm">New</Badge>
                </div>
                <Slider defaultValue={62} label="Volume"/>
            </div>
        </div>
    )
}

/** The brand's colours, the bottom layer. Swatches are token fills, not components: what the components above are
 *  made of. */
export function HeroColors({className}: {className?: string}) {
    const swatch = 'min-h-0 rounded-sm'
    return (
        <div className={cn('grid h-full grid-cols-4 grid-rows-2 gap-xs', className)}>
            <span className={cn(swatch, 'col-span-2 row-span-2 bg-primary-action')}/>
            <span className={cn(swatch, 'bg-primary-contrast')}/>
            <span className={cn(swatch, 'bg-secondary-action')}/>
            <span className={cn(swatch, 'bg-tertiary-action')}/>
            <span className={cn(swatch, 'bg-surface-primary-elevation-4')}/>
        </div>
    )
}

/** One line of the type plate's ladder: the style's size, then the role in that style. */
function Rung({role, style, size}: {role: string; style: string; size: string}) {
    return (
        <li className="flex items-baseline gap-xs">
            <span className="label-xs w-xl shrink-0 text-text-tertiary">{size}</span>
            <span className={cn(style, 'truncate leading-tight')}>{role}</span>
        </li>
    )
}

/**
 * The brand's type, the layer above the colours, set as a specimen sheet: a ladder of the roles (each in its own text
 * style after its size, the accent script last), the display face big, and the header face in its four weights.
 * Real text in Drydock's own text styles, so every line is the brand's. Laid out for the drawing: the pane above
 * covers this one's far corner (the top right here), so everything sits along its near edges, the left and the
 * bottom.
 */
export function HeroType({className}: {className?: string}) {
    return (
        <div className={cn('grid h-full grid-cols-[minmax(0,15fr)_minmax(0,17fr)] grid-rows-[minmax(0,1fr)_auto] text-text-primary', className)}>
            <ul className="flex min-w-0 flex-col justify-between border-r border-stroke-subtle pb-density-xs pr-sm">
                <Rung role="Display" style="display-3xl-bold" size="3xl"/>
                <Rung role="Header" style="header-lg-semibold" size="lg"/>
                <Rung role="Body text" style="body-md" size="md"/>
                <Rung role="Label" style="label-sm" size="sm"/>
                <Rung role="Accent" style="accent-2xl text-primary-ink" size="2xl"/>
            </ul>
            <span className="display-9xl-bold self-end justify-self-center">Ag</span>
            <div className="col-span-2 flex items-baseline justify-between gap-xs border-t border-stroke-subtle pt-density-xs text-text-secondary">
                <span className="header-sm">Regular</span>
                <span className="header-sm-medium">Medium</span>
                <span className="header-sm-semibold">Semibold</span>
                <span className="header-sm-bold text-text-primary">Bold</span>
            </div>
        </div>
    )
}
