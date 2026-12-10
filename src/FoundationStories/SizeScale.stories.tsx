import {type ReactNode, useLayoutEffect, useRef, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {CompassRoseIcon, CursorClickIcon, MagnifyingGlassIcon, PlusIcon, TabsIcon} from '@phosphor-icons/react';
import {Accordion} from '../Components/UI/Accordion/Accordion';
import {Button} from '../Components/UI/Button/Button';
import {IconButton} from '../Components/UI/IconButton/IconButton';
import {Chip} from '../Components/UI/Chip/Chip';
import {SearchBar} from '../Components/UI/SearchBar/SearchBar';
import {Dropdown} from '../Components/UI/Selections/Dropdown';
import {MenuItem} from '../Components/UI/Selections/MenuItem';
import {StepperPill} from '../Components/UI/Stepper/StepperPill';
import {ClassicTab} from '../Components/UI/Tabs/ClassicTab';
import {ClassicTabBar} from '../Components/UI/Tabs/ClassicTabBar';
import {SegmentedControl} from '../Components/UI/Tabs/SegmentedControl';
import {PillTab} from '../Components/UI/Tabs/PillTab';
import {PillTabBar} from '../Components/UI/Tabs/PillTabBar';
import {TextField} from '../Components/UI/TextField/TextField';
import {VerificationCode} from '../Components/UI/TextField/VerificationCode';
import {Toolbar, ToolbarButton} from '../Components/UI/Toolbar/Toolbar';

// The size scale, measured (Tej, 2026-10-31: "similar components are
// different heights"). Every sized component at every size, each with its
// rendered height read off the element that sits in a row: a button, a
// chip, a field's box, a bar's tray. Scripts read the same numbers through
// `data-measure` (scripts/verify/size-audit.mjs).

const SIZES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'display'] as const;
type Size = (typeof SIZES)[number];

/** A sample and its measured height. `target` picks the element that counts, inside the sample. */
function Sample({name, size, target, children}: {name: string; size: Size; target?: string; children: ReactNode}) {
    const ref = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState<number | null>(null);
    useLayoutEffect(() => {
        const box = ref.current;
        if (!box) return;
        const el = (target ? box.querySelector(target) : box.firstElementChild) as HTMLElement | null;
        if (!el) return;
        const read = () => setHeight(Math.round(el.getBoundingClientRect().height * 10) / 10);
        read();
        const ro = new ResizeObserver(read);
        ro.observe(el);
        return () => ro.disconnect();
    }, [target]);
    return (
        <div className="flex flex-col items-start gap-density-2xs">
            <div ref={ref} data-measure={`${name}|${size}`} data-target={target} className="flex items-center">
                {children}
            </div>
            <span className="body-xs tabular-nums text-text-tertiary">{height === null ? '…' : `${height}px`}</span>
        </div>
    );
}

type Row = {name: string; target?: string; sizes: Partial<Record<Size, ReactNode>>};

const each = <S extends string>(sizes: readonly S[], render: (size: S) => ReactNode) =>
    Object.fromEntries(sizes.map((s) => [s, render(s)])) as Partial<Record<Size, ReactNode>>;

const BUTTONS = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const CHIPS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const TRAYS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const;
const TOOLBARS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const CLASSIC = ['sm', 'md', 'lg', 'xl', '2xl', '3xl', 'display'] as const;
const SEARCH = ['xs', 'sm', 'md', 'lg'] as const;
const FIELDS = ['sm', 'md', 'lg', 'xl', 'display'] as const;
const CODES = ['sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const;
const ROWS3 = ['sm', 'md', 'lg'] as const;
const MENU = ['sm', 'md', 'lg', 'display'] as const;

const ROWS: {group: string; rows: Row[]}[] = [
    {
        group: 'Buttons and chips',
        rows: [
            {name: 'Button', sizes: each(BUTTONS, (s) => <Button size={s}>Label</Button>)},
            {name: 'IconButton', sizes: each(BUTTONS, (s) => <IconButton size={s} icon={PlusIcon} aria-label="Add" tooltip={false} />)},
            {name: 'Chip', sizes: each(CHIPS, (s) => <Chip size={s} value="a">Label</Chip>)},
        ],
    },
    {
        group: 'Tabs and toolbars',
        rows: [
            {
                name: 'Tabs inside that bar',
                target: '[role="tab"]',
                sizes: each(TRAYS, (s) => (
                    <PillTabBar size={s} labels="always" aria-label={`PillTab ${s}`} defaultValue="a" elevated={false} className="bg-transparent p-0">
                        <PillTab value="a" icon={TabsIcon}>Label</PillTab>
                    </PillTabBar>
                )),
            },
            {
                name: 'PillTabBar',
                target: '[role="tablist"]',
                sizes: each(TRAYS, (s) => (
                    <PillTabBar size={s} labels="always" aria-label={`PillTabBar ${s}`} defaultValue="a">
                        <PillTab value="a" icon={TabsIcon}>Label</PillTab>
                        <PillTab value="b" icon={CompassRoseIcon}>Label</PillTab>
                    </PillTabBar>
                )),
            },
            {
                name: 'SegmentedControl',
                target: '[role="tablist"]',
                sizes: each(TRAYS, (s) => (
                    <div style={{width: 200}}>
                        <SegmentedControl size={s} aria-label={`Segmented ${s}`} defaultValue="a">
                            <PillTab value="a" icon={TabsIcon}>One</PillTab>
                            <PillTab value="b" icon={CompassRoseIcon}>Two</PillTab>
                        </SegmentedControl>
                    </div>
                )),
            },
            {
                name: 'Toolbar',
                target: '[role="toolbar"]',
                sizes: each(TOOLBARS, (s) => (
                    <Toolbar size={s} aria-label={`Toolbar ${s}`}>
                        <ToolbarButton leadingIcon={CursorClickIcon}>Label</ToolbarButton>
                    </Toolbar>
                )),
            },
            {
                name: 'ClassicTab',
                target: '[role="tab"]',
                sizes: each(CLASSIC, (s) => (
                    <ClassicTabBar size={s} align="start" aria-label={`Classic ${s}`} defaultValue="a">
                        <ClassicTab value="a">Label</ClassicTab>
                        <ClassicTab value="b">Label</ClassicTab>
                    </ClassicTabBar>
                )),
            },
        ],
    },
    {
        group: 'Inputs',
        rows: [
            {name: 'SearchBar', target: '[role="search"]', sizes: each(SEARCH, (s) => <div style={{width: 160}}><SearchBar size={s} aria-label={`Search ${s}`} shortcut={false} /></div>)},
            {
                name: 'TextField',
                target: '*:has(> input)',
                sizes: each(FIELDS, (s) => <div style={{width: 160}}><TextField size={s} aria-label={`Field ${s}`} placeholder="Label" icon={MagnifyingGlassIcon} /></div>),
            },
            {
                name: 'Dropdown',
                target: 'button, [role="combobox"]',
                sizes: each(FIELDS, (s) => (
                    <div style={{width: 160}}>
                        <Dropdown size={s} aria-label={`Dropdown ${s}`} placeholder="Label" options={[{value: 'a', label: 'One'}, {value: 'b', label: 'Two'}]} />
                    </div>
                )),
            },
            {name: 'VerificationCode', target: 'input', sizes: each(CODES, (s) => <VerificationCode size={s} digits={4} aria-label={`Code ${s}`} />)},
        ],
    },
    {
        group: 'Rows',
        rows: [
            {name: 'MenuItem', sizes: each(MENU, (s) => <div style={{width: 160}}><MenuItem size={s} type="checkbox">Label</MenuItem></div>)},
            {name: 'StepperPill', sizes: each(ROWS3, (s) => <StepperPill size={s} label="Label" index={0} status="active" />)},
            {
                name: 'Accordion',
                sizes: each(ROWS3, (s) => (
                    <div style={{width: 300}}>
                        <Accordion size={s} icon={TabsIcon} title="Label" isOpen={false} onToggle={() => {}} responsive={false}>
                            <p>Body</p>
                        </Accordion>
                    </div>
                )),
            },
        ],
    },
];

function AuditTable() {
    return (
        <div className="flex flex-col gap-density-3xl p-xl">
            <div className="grid items-end gap-x-xl" style={{gridTemplateColumns: `11rem repeat(${SIZES.length}, minmax(0, 1fr))`}}>
                <span />
                {SIZES.map((s) => (
                    <span key={s} className="header-md-semibold text-text-secondary">{s}</span>
                ))}
            </div>
            {ROWS.map(({group, rows}) => (
                <section key={group} className="flex flex-col gap-density-lg">
                    <h2 className="header-xl-semibold text-text-primary">{group}</h2>
                    {rows.map((row) => (
                        <div key={row.name} className="grid items-center gap-x-xl" style={{gridTemplateColumns: `11rem repeat(${SIZES.length}, minmax(0, 1fr))`}}>
                            <span className="body-sm text-text-secondary">{row.name}</span>
                            {SIZES.map((s) => (
                                <div key={s}>
                                    {row.sizes[s] ? (
                                        <Sample name={row.name} size={s} target={row.target}>
                                            {row.sizes[s]}
                                        </Sample>
                                    ) : (
                                        <span className="body-xs text-text-disabled">—</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </section>
            ))}
        </div>
    );
}

const meta: Meta = {
    title: 'Anchors/Size Scale',
    parameters: {layout: 'fullscreen'},
};
export default meta;

/** Every sized component at every size, with its measured height. */
export const Audit: StoryObj = {
    render: () => <AuditTable />,
    parameters: {
        // An exhibit of every control at once: several landmarks and tab lists share names by design.
        a11y: {test: 'off'},
    },
};
