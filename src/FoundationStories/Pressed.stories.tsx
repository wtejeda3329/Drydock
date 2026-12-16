import {type ReactNode, useLayoutEffect, useRef, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, within} from 'storybook/test';
import {Field} from '@base-ui/react/field';
import {RadioGroup} from '@base-ui/react/radio-group';
import {CompassRoseIcon, DotsThreeIcon, GridFourIcon, HouseIcon, MapTrifoldIcon, PlusIcon, TabsIcon, WifiSlashIcon} from '@phosphor-icons/react';
import {Accordion} from '../Components/UI/Accordion/Accordion';
import {Button} from '../Components/UI/Button/Button';
import {Card, CardBody, CardTitle} from '../Components/UI/Card/Card';
import {StatTile} from '../Components/UI/Charts/StatTile';
import {Chip} from '../Components/UI/Chip/Chip';
import {DatePicker} from '../Components/UI/DatePicker/DatePicker';
import {IconButton} from '../Components/UI/IconButton/IconButton';
import {BottomNav, BottomNavItem} from '../Components/UI/Navigation/BottomNav';
import {SectionNav, SectionNavGroup, SectionNavItem} from '../Components/UI/Navigation/SectionNav';
import {SideNav, SideNavItem} from '../Components/UI/Navigation/SideNav';
import {TopNav, TopNavItem} from '../Components/UI/Navigation/TopNav';
import {SearchBar} from '../Components/UI/SearchBar/SearchBar';
import {Checkbox, Radio} from '../Components/UI/Selections/Checkbox';
import {Dropdown} from '../Components/UI/Selections/Dropdown';
import {Menu} from '../Components/UI/Selections/Menu';
import {MenuItem} from '../Components/UI/Selections/MenuItem';
import {Toggle} from '../Components/UI/Selections/Toggle';
import {StepperPill} from '../Components/UI/Stepper/StepperPill';
import {ClassicTab} from '../Components/UI/Tabs/ClassicTab';
import {ClassicTabBar} from '../Components/UI/Tabs/ClassicTabBar';
import {PillTab} from '../Components/UI/Tabs/PillTab';
import {PillTabBar} from '../Components/UI/Tabs/PillTabBar';
import {SegmentedControl} from '../Components/UI/Tabs/SegmentedControl';
import {TextField} from '../Components/UI/TextField/TextField';
import {TextLink} from '../Components/UI/TextLink/TextLink';
import {Toolbar, ToolbarIconButton, ToolbarToggle} from '../Components/UI/Toolbar/Toolbar';

/*
 * Pressed (Tej, 2026-12-11: "we're missing pressed states for everything.. we do NOT need these in Figma, but in code we
 * should definitely have them"; his pick "Deeper Fill + Press-In"). The rule is in src/styles/base.css: one rung past
 * hover, solids keep their hover fill, and buttons, icon buttons, chips, cards and stepper pills press in 3 %.
 *
 * Each cell renders the real component and marks it `data-hover` or `data-pressing`, the same static hooks a story
 * uses for hover, so the three states sit side by side. The test reads what each one paints and fails on any control
 * whose held state is the same as its hover or its rest: a phone never hovers, so held is all a tap shows there.
 */

type State = 'rest' | 'hover' | 'held';
const STATES: State[] = ['rest', 'hover', 'held'];
const ATTRIBUTE: Record<State, string | null> = {rest: null, hover: 'data-hover', held: 'data-pressing'};

type Row = {
    name: string;
    /** Which element inside the cell is the control (default: the cell's first element). */
    target?: string;
    render: (generic: boolean, state: State, id: string) => ReactNode;
};

const ROWS: Row[] = [
    {name: 'Button, primary', render: (g) => <Button generic={g} size="sm">Save</Button>},
    {name: 'Button, secondary', render: (g) => <Button generic={g} size="sm" hierarchy="secondary">Save</Button>},
    {name: 'Button, tertiary', render: (g) => <Button generic={g} size="sm" hierarchy="tertiary">Save</Button>},
    {name: 'Button, destructive', render: (g) => <Button generic={g} size="sm" hierarchy="secondary" destructive>Delete</Button>},
    {name: 'IconButton', render: (g, _s, id) => <IconButton generic={g} size="sm" circle hierarchy="tertiary" icon={PlusIcon} aria-label={`Add ${id}`} tooltip={false} />},
    {name: 'Chip', render: (g) => <Chip generic={g} size="sm" elevated={false}>Online</Chip>},
    {name: 'Chip, selected', render: (g) => <Chip generic={g} size="sm" elevated={false} defaultSelected dismissible={false}>Online</Chip>},
    {
        name: 'Card',
        render: (g) => (
            <Card interactive tint={g ? 'neutral' : 'brand'} elevated={false} style={{width: 200}}>
                <CardTitle>Shop</CardTitle>
                <CardBody>Two routers</CardBody>
            </Card>
        ),
    },
    {name: 'StatTile', render: (g) => <div style={{width: 200}}><StatTile generic={g} label="Online" value="12" onClick={() => {}} /></div>, target: 'button'},
    {name: 'MenuItem', render: (g) => <div style={{width: 200}}><MenuItem generic={g} size="sm" value="live">Live Fleet</MenuItem></div>, target: ':scope > div > *'},
    {name: 'MenuItem, destructive', render: (g) => <div style={{width: 200}}><MenuItem generic={g} size="sm" value="delete" destructive>Delete</MenuItem></div>, target: ':scope > div > *'},
    {
        name: 'PillTab',
        target: '[role=tab]:not([data-active])',
        render: (g, _s, id) => (
            <PillTabBar size="sm" generic={g} elevated={false} defaultValue="map" aria-label={`Views ${id}`}>
                <PillTab value="map" icon={MapTrifoldIcon}>Map</PillTab>
                <PillTab value="tabs" icon={TabsIcon}>Tabs</PillTab>
            </PillTabBar>
        ),
    },
    {
        name: 'SegmentedControl',
        target: '[role=tab]:not([data-active])',
        render: (g, _s, id) => (
            <div style={{width: 200}}>
                <SegmentedControl size="sm" generic={g} tint={g ? 'neutral' : 'base'} elevated={false} defaultValue="day" aria-label={`Range ${id}`}>
                    <PillTab value="day">Day</PillTab>
                    <PillTab value="week">Week</PillTab>
                </SegmentedControl>
            </div>
        ),
    },
    {
        name: 'ClassicTab',
        target: '[role=tab]:not([data-active])',
        render: (g, _s, id) => (
            <ClassicTabBar size="sm" align="start" generic={g} defaultValue="a" aria-label={`Tabs ${id}`}>
                <ClassicTab value="a">Overview</ClassicTab>
                <ClassicTab value="b">Logs</ClassicTab>
            </ClassicTabBar>
        ),
    },
    {
        name: 'SideNavItem',
        target: 'a:not([data-active])',
        render: (g, _s, id) => (
            <SideNav generic={g} defaultExpanded={false} collapsible={false} footer={false} aria-label={`Side ${id}`} className="h-auto!">
                <SideNavItem icon={TabsIcon} href="#" active>Tabs</SideNavItem>
                <SideNavItem icon={CompassRoseIcon} href="#">Map</SideNavItem>
            </SideNav>
        ),
    },
    {
        name: 'TopNavItem',
        target: 'a:not([data-active])',
        render: (g, _s, id) => (
            <TopNav generic={g} rule={false} brand={null} aria-label={`Top ${id}`} className="h-auto! px-0! bg-transparent!">
                <TopNavItem href="#" active>Fleet</TopNavItem>
                <TopNavItem href="#">Logs</TopNavItem>
            </TopNav>
        ),
    },
    {
        name: 'BottomNavItem',
        target: 'a:not([data-active])',
        render: (g, _s, id) => (
            <div style={{width: 200}}>
                <BottomNav generic={g} safeArea={false} aria-label={`Bottom ${id}`}>
                    <BottomNavItem icon={HouseIcon} href="#" active>Home</BottomNavItem>
                    <BottomNavItem icon={MapTrifoldIcon} href="#">Map</BottomNavItem>
                </BottomNav>
            </div>
        ),
    },
    {
        name: 'SectionNavItem',
        target: 'a:not([data-active])',
        render: (g, _s, id) => (
            <SectionNav generic={g} label={`Section ${id}`} style={{width: 180}}>
                <SectionNavGroup title="Setup" icon={TabsIcon}>
                    <SectionNavItem href="#" active>Plug It In</SectionNavItem>
                    <SectionNavItem href="#">Join the Wi-Fi</SectionNavItem>
                </SectionNavGroup>
            </SectionNav>
        ),
    },
    {
        name: 'SectionNavGroup',
        target: 'button',
        render: (g, _s, id) => (
            <SectionNav generic={g} label={`Group ${id}`} style={{width: 180}}>
                <SectionNavGroup title="Travel" icon={CompassRoseIcon}>
                    <SectionNavItem href="#">Hotels</SectionNavItem>
                </SectionNavGroup>
            </SectionNav>
        ),
    },
    {
        name: 'Toolbar button',
        target: 'button',
        render: (g, _s, id) => (
            <Toolbar size="md" generic={g} elevated={false} aria-label={`Map tools ${id}`}>
                <ToolbarIconButton icon={PlusIcon} aria-label="Zoom In" tooltip={false} />
            </Toolbar>
        ),
    },
    {
        name: 'Toolbar toggle, on',
        target: 'button',
        render: (g, _s, id) => (
            <Toolbar size="md" generic={g} elevated={false} aria-label={`Grid tools ${id}`}>
                <ToolbarToggle icon={GridFourIcon} aria-label="Show the Grid" defaultPressed tooltip={false} />
            </Toolbar>
        ),
    },
    {name: 'Checkbox', render: (g) => <Checkbox generic={g}>Show tunnels</Checkbox>},
    {name: 'Checkbox, checked', render: (g) => <Checkbox generic={g} defaultChecked>Show tunnels</Checkbox>},
    {
        name: 'Radio',
        target: '[role=radio]:not([data-checked])',
        render: (g, _s, id) => (
            <RadioGroup defaultValue="a" aria-label={`Radios ${id}`} className="flex gap-md">
                <Radio generic={g} value="a">Map</Radio>
                <Radio generic={g} value="b">List</Radio>
            </RadioGroup>
        ),
    },
    {name: 'Toggle', render: (g) => <Toggle generic={g} label="Kill switch" />},
    {name: 'Toggle, on', render: (g) => <Toggle generic={g} defaultChecked label="Kill switch" />},
    {
        name: 'Dropdown',
        target: 'button',
        render: (g, _s, id) => (
            <div style={{width: 200}}>
                <Dropdown size="sm" generic={g} aria-label={`Column ${id}`} defaultValue="backlog" options={[{value: 'backlog', label: 'Backlog'}, {value: 'done', label: 'Done'}]} />
            </div>
        ),
    },
    {name: 'DatePicker', target: 'button', render: (g, _s, id) => <div style={{width: 200}}><DatePicker size="sm" generic={g} aria-label={`Due ${id}`} defaultValue="2026-12-11" /></div>},
    {name: 'StepperPill', render: (g) => <StepperPill generic={g} size="sm" status="upcoming" index={3} label="Review" reachable onClick={() => {}} />},
    {name: 'StepperPill, done', render: (g) => <StepperPill generic={g} size="sm" status="complete" index={1} label="Pick" reachable onClick={() => {}} />},
    {name: 'TextLink', render: () => <TextLink href="#">the agreement</TextLink>},
    {name: 'SearchBar ×', target: '[aria-label="Clear Search"]', render: (g, _s, id) => <div style={{width: 200}}><SearchBar size="sm" generic={g} shortcut={false} defaultValue="shop" aria-label={`Search ${id}`} /></div>},
    {
        name: 'Accordion',
        target: ':scope > div > div > div',
        render: (g, s) => (
            <div style={{width: 260}}>
                <Accordion icon={WifiSlashIcon} title="Router offline?" tint={g ? 'neutral' : 'brand'} size="sm" isOpen={false} onToggle={() => {}} forceHover={s === 'hover'} forcePressed={s === 'held'}>
                    Restart it.
                </Accordion>
            </div>
        ),
    },
];

/** A control in one state: the real component, its control marked as hovered or held. */
function Cell({row, generic, state}: {row: Row; generic: boolean; state: State}) {
    const ref = useRef<HTMLDivElement>(null);
    const id = `${generic ? 'generic' : 'tinted'} ${state}`;
    useLayoutEffect(() => {
        const cell = ref.current;
        const el = (row.target ? cell?.querySelector(row.target) : cell?.firstElementChild) as HTMLElement | null;
        if (!el) return;
        el.setAttribute('data-exhibit-target', '');
        const attribute = ATTRIBUTE[state];
        if (attribute) el.setAttribute(attribute, '');
    });
    return (
        <div ref={ref} data-cell={`${row.name}|${generic ? 'generic' : 'tinted'}|${state}`} className="flex min-w-0 items-center">
            {row.render(generic, state, id)}
        </div>
    );
}

function Board() {
    return (
        <div className="bg-surface-elevation-1 p-xl">
            <div className="grid items-center gap-x-lg gap-y-density-md" style={{gridTemplateColumns: '9rem repeat(6, max-content)'}}>
                <span />
                {(['Tinted', 'Generic'] as const).flatMap((tint) =>
                    STATES.map((state) => (
                        <span key={`${tint}${state}`} className="body-xs-semibold text-text-secondary">
                            {tint} · {state === 'held' ? 'Held' : state === 'hover' ? 'Hover' : 'Rest'}
                        </span>
                    )),
                )}
                {ROWS.map((row) => (
                    <div key={row.name} className="contents">
                        <span className="body-sm text-text-secondary">{row.name}</span>
                        {[false, true].flatMap((generic) => STATES.map((state) => <Cell key={`${generic}${state}`} row={row} generic={generic} state={state} />))}
                    </div>
                ))}
            </div>
        </div>
    );
}

/** What a control paints: its own box and everything in it, and its `::after` (ClassicTab's underline). */
function painted(el: Element): string {
    const read = (node: Element, pseudo?: string) => {
        const s = getComputedStyle(node, pseudo);
        return [s.display, s.backgroundColor, s.backgroundImage, s.color, s.borderTopColor, s.borderBottomColor, s.borderLeftColor, s.scale, s.textDecorationThickness, s.textDecorationStyle].join(' ');
    };
    return [read(el), read(el, '::after'), ...[...el.querySelectorAll('*')].slice(0, 40).map((node) => read(node))].join('|');
}

/** Any CSS colour as sRGB bytes and alpha, through a canvas (it reads oklab and `color()` as well as rgba). */
const pen = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d', {willReadFrequently: true});
function paint(layers: string[]): [number, number, number] {
    if (!pen) return [0, 0, 0];
    pen.canvas.width = 1;
    pen.canvas.height = 1;
    pen.clearRect(0, 0, 1, 1);
    for (const layer of layers) {
        pen.fillStyle = layer;
        pen.fillRect(0, 0, 1, 1);
    }
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
}

/** The colour inside an `overlay-*` layer (`linear-gradient(c, c)`), or none. */
function overlayColour(image: string): string | null {
    if (!image.startsWith('linear-gradient(')) return null;
    let depth = 0;
    const inner = image.slice('linear-gradient('.length);
    for (let i = 0; i < inner.length; i++) {
        if (inner[i] === '(') depth++;
        else if (inner[i] === ')') depth--;
        else if (inner[i] === ',' && depth === 0) return inner.slice(0, i);
    }
    return null;
}

/** What is painted behind `el`: each box's fill and overlay, from the first opaque one down. */
function ground(el: Element): string[] {
    const layers: string[] = [];
    for (let node: Element | null = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        const overlay = overlayColour(style.backgroundImage);
        if (overlay) layers.unshift(overlay);
        layers.unshift(style.backgroundColor);
        if (pen) {
            pen.clearRect(0, 0, 1, 1);
            pen.fillStyle = style.backgroundColor;
            pen.fillRect(0, 0, 1, 1);
            if (pen.getImageData(0, 0, 1, 1).data[3] === 255) break;
        }
    }
    return ['#fff', ...layers];
}

const luminance = ([r, g, b]: [number, number, number]) => {
    const [R, G, B] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};

/** The lowest contrast of any visible text or icon in a control, against what is painted behind it (WCAG). */
function contrast(el: Element): number {
    const inks = [el, ...el.querySelectorAll('*')].filter((node) => {
        if (node.getClientRects().length === 0) return false;
        if (node instanceof SVGSVGElement) return true;
        return [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent!.trim() !== '');
    });
    let lowest = 21;
    for (const ink of inks) {
        const behind = ground(ink);
        const back = paint(behind);
        const text = paint([...behind, getComputedStyle(ink).color]);
        const [hi, lo] = [luminance(back), luminance(text)].sort((a, b) => b - a);
        lowest = Math.min(lowest, (hi + 0.05) / (lo + 0.05));
    }
    return Math.round(lowest * 100) / 100;
}

const BRANDS = ['combjelly', 'drydock', 'deadbyte', 'lyfeboat', 'swaytide', 'dd-mono-sharp'];

/**
 * Held may equal hover here, by Tej's ruling: a TopNav link held shows the chosen link's ink and nothing else ("Native
 * Tab-Bar Feel", 2026-12-11), and on a computer its hover already shows that ink. On a phone, which never hovers, held
 * still differs from rest.
 */
const HELD_IS_HOVER = ['TopNavItem'];
const settle = () => new Promise((resolve) => setTimeout(resolve, 450));

const meta: Meta = {
    title: 'Anchors/Pressed and Other States',
    parameters: {layout: 'fullscreen'},
};
export default meta;

/**
 * Every control at rest, on hover and held down, brand-tinted and generic. Held is one rung past hover; buttons, icon
 * buttons, chips, cards and stepper pills also press in 3 %; checkboxes, radios and BottomNav items press their glyph in.
 */
export const Pressed: StoryObj = {
    render: () => <Board />,
    parameters: {
        a11y: {
            config: {
                rules: [
                    // An exhibit of every control six times: landmarks repeat by design, each with its own name, and
                    // the TopNav row's six bars are six banners (an artefact of the exhibit, flagged to Tej 2026-12-11).
                    {id: 'landmark-unique', enabled: false},
                    {id: 'landmark-no-duplicate-banner', enabled: false},
                    // BottomNav's resting items (`text-disabled`) and SegmentedControl's resting segments
                    // (`primary-ink-muted`) are under 4.5:1 by design, flagged to Tej 2026-09-14 (see Tinted and Generic).
                    {id: 'color-contrast', enabled: false},
                ],
            },
        },
    },
    play: async ({canvasElement, step}) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const target = (name: string, tint: string, state: State) => canvasElement.querySelector(`[data-cell="${name}|${tint}|${state}"] [data-exhibit-target]`);
        /** Every control, tinted and generic: held never looks like hover or rest, and never reads worse (Tej's "Keep Text Readable"). */
        const check = (where: string) => {
            const wrong: string[] = [];
            for (const row of ROWS) {
                for (const tint of ['tinted', 'generic']) {
                    const el = Object.fromEntries(STATES.map((state) => [state, target(row.name, tint, state)])) as Record<State, Element | null>;
                    if (!el.rest || !el.hover || !el.held) {
                        wrong.push(`${where} ${row.name} (${tint}): no control found`);
                        continue;
                    }
                    const look = {rest: painted(el.rest), hover: painted(el.hover), held: painted(el.held)};
                    if (look.held === look.hover && HELD_IS_HOVER.includes(row.name)) {
                        // Allowed: see HELD_IS_HOVER.
                    } else if (look.held === look.hover) wrong.push(`${where} ${row.name} (${tint}): held = hover`);
                    else if (look.held === look.rest) wrong.push(`${where} ${row.name} (${tint}): held = rest`);
                    // Held text is at least 4.5:1, or no lower than rest or hover where those already are (a resting
                    // BottomNav item is `text-disabled` by design; a destructive button's hover was 4.1 before held existed).
                    const [rest, hover, held] = [contrast(el.rest), contrast(el.hover), contrast(el.held)];
                    const floor = Math.min(4.5, rest, hover) - 0.05;
                    if (held < floor) wrong.push(`${where} ${row.name} (${tint}): held text ${held}:1 (rest ${rest}, hover ${hover})`);
                }
            }
            return wrong;
        };
        await step('held is never the same as hover or rest, for any control, tinted or generic', async () => {
            await expect(check('as shown:')).toEqual([]);
        });
        await step('…in every brand and theme, and held text stays readable', async () => {
            const board = canvasElement.firstElementChild as HTMLElement;
            // It may be the decorator's own scope: put back what it had, not nothing.
            const was = ['data-brand', 'data-theme'].map((name) => [name, board.getAttribute(name)] as const);
            const wrong: string[] = [];
            for (const brand of BRANDS) {
                for (const theme of ['dark', 'light']) {
                    board.setAttribute('data-brand', brand);
                    board.setAttribute('data-theme', theme);
                    await settle();
                    wrong.push(...check(`${brand}/${theme}:`));
                }
            }
            for (const [name, value] of was) {
                if (value === null) board.removeAttribute(name);
                else board.setAttribute(name, value);
            }
            await settle();
            await expect(wrong).toEqual([]);
        });
        await step('buttons, chips and cards press in 3 %; menu rows and tabs never move', async () => {
            const scale = (name: string) => getComputedStyle(canvasElement.querySelector(`[data-cell="${name}|tinted|held"] [data-exhibit-target]`)!).scale;
            await expect([scale('Button, primary'), scale('Chip'), scale('Card'), scale('IconButton')]).toEqual(['0.97', '0.97', '0.97', '0.97']);
            await expect([scale('MenuItem'), scale('PillTab'), scale('ClassicTab')]).toEqual(['none', 'none', 'none']);
        });
    },
};

function MenuButton({generic}: {generic: boolean}) {
    return (
        <Menu generic={generic} trigger={<IconButton generic={generic} size="sm" circle hierarchy="tertiary" icon={DotsThreeIcon} aria-label={generic ? 'More, Generic' : 'More'} tooltip={false} />}>
            <MenuItem value="rename">Rename</MenuItem>
            <MenuItem value="move">Move</MenuItem>
        </Menu>
    );
}

function Labelled({label, children}: {label: string; children: ReactNode}) {
    return (
        <div className="flex flex-col items-start gap-density-2xs">
            <span className="body-xs text-text-tertiary">{label}</span>
            {children}
        </div>
    );
}

/**
 * The other states the audit found missing (Tej, 2026-12-11): a button that opens a menu stays lit while it is open, a
 * read-only TextField reads as fixed, and Checkbox, Radio and Toggle turn `status-error` when invalid, as a TextField does.
 */
export const OtherStates: StoryObj = {
    render: function OtherStatesBoard() {
        const [valid] = useState(false);
        return (
            <div className="flex flex-col gap-density-xl bg-surface-elevation-1 p-xl" style={{minHeight: 520}}>
                <div className="flex flex-wrap items-start gap-xl">
                    <Labelled label="Menu button, at rest">
                        <IconButton size="sm" circle hierarchy="tertiary" icon={DotsThreeIcon} aria-label="More at Rest" tooltip={false} />
                    </Labelled>
                    <Labelled label="…while its menu is open (open it)">
                        <MenuButton generic={false} />
                    </Labelled>
                    <Labelled label="Generic, while open">
                        <MenuButton generic />
                    </Labelled>
                </div>
                <div className="flex flex-wrap items-start gap-xl" style={{width: 640}}>
                    <div style={{width: 280}}><TextField size="sm" label="Router" defaultValue="CJ-4F2A9C" /></div>
                    <div style={{width: 280}}><TextField size="sm" label="Router, read-only" defaultValue="CJ-4F2A9C" readOnly /></div>
                </div>
                <div className="flex flex-wrap items-start gap-xl">
                    <Checkbox invalid={!valid}>I agree to the terms</Checkbox>
                    <RadioGroup aria-label="Plan" className="flex gap-md">
                        <Radio value="month" invalid={!valid}>Monthly</Radio>
                        <Radio value="year" invalid={!valid}>Yearly</Radio>
                    </RadioGroup>
                    <Toggle invalid={!valid} label="Keep me signed in" />
                    <Checkbox generic invalid={!valid} defaultChecked>Generic, checked</Checkbox>
                    {/* Invalid from a Base UI Field, as a form library marks it: the control's own `invalid` is unset. */}
                    <Field.Root invalid>
                        <Checkbox>In a field marked invalid</Checkbox>
                    </Field.Root>
                </div>
            </div>
        );
    },
    play: async ({canvasElement, step}) => {
        const canvas = within(canvasElement);
        const body = within(canvasElement.ownerDocument.body);
        await step('a button that opens a menu keeps its hover fill while the menu is open', async () => {
            const rest = canvas.getByRole('button', {name: 'More at Rest'});
            const trigger = canvas.getByRole('button', {name: 'More'});
            const restFill = getComputedStyle(rest).backgroundColor;
            await userEvent.click(trigger);
            await body.findByRole('menu');
            rest.setAttribute('data-hover', '');
            // Both ease in over 300 ms: read them once they have arrived.
            await new Promise((resolve) => setTimeout(resolve, 450));
            await expect(getComputedStyle(trigger).backgroundColor).toBe(getComputedStyle(rest).backgroundColor);
            await expect(getComputedStyle(trigger).backgroundColor).not.toBe(restFill);
            rest.removeAttribute('data-hover');
            await userEvent.keyboard('{Escape}');
        });
        await step('a read-only field has no fill and no hover; an editable one has both', async () => {
            const [editable, fixed] = canvas.getAllByRole('textbox').map((input) => input.closest('.group\\/box') as HTMLElement);
            await expect(getComputedStyle(fixed).backgroundColor).toBe('rgba(0, 0, 0, 0)');
            await expect(getComputedStyle(editable).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
            fixed.setAttribute('data-hover', '');
            await new Promise((resolve) => setTimeout(resolve, 450));
            await expect(getComputedStyle(fixed).backgroundColor).toBe('rgba(0, 0, 0, 0)');
            fixed.removeAttribute('data-hover');
        });
        await step('…and focused, it shows focus but still no fill', async () => {
            const input = canvas.getAllByRole('textbox')[1];
            const box = input.closest('.group\\/box') as HTMLElement;
            const outline = getComputedStyle(box).borderColor;
            input.focus();
            await new Promise((resolve) => setTimeout(resolve, 450));
            await expect(getComputedStyle(box).backgroundColor).toBe('rgba(0, 0, 0, 0)');
            await expect(getComputedStyle(box).borderColor).not.toBe(outline);
            input.blur();
        });
        await step('an invalid checkbox, radio and toggle say so in `status-error`, and to a screen reader', async () => {
            const checkbox = canvas.getByRole('checkbox', {name: 'I agree to the terms'});
            // The token resolves inside the brand's scope, so the probe sits beside the checkbox.
            const error = (() => {
                const probe = canvasElement.ownerDocument.createElement('span');
                probe.style.color = 'var(--dd-status-error)';
                checkbox.parentElement!.appendChild(probe);
                const colour = getComputedStyle(probe).color;
                probe.remove();
                return colour;
            })();
            const radio = canvas.getByRole('radio', {name: 'Monthly'});
            const toggle = canvas.getByRole('switch');
            await expect([checkbox, radio, toggle].map((el) => el.getAttribute('aria-invalid'))).toEqual(['true', 'true', 'true']);
            await expect(getComputedStyle(checkbox).color).toBe(error);
            await expect(getComputedStyle(radio).color).toBe(error);
            await expect(getComputedStyle(toggle.closest('label')!).color).toBe(error);
            await expect(getComputedStyle(toggle).boxShadow).toContain(error);
        });
        await step('a Field marked invalid turns its checkbox red too (its own `invalid` must not erase the Field\'s)', async () => {
            const inField = canvas.getByRole('checkbox', {name: 'In a field marked invalid'});
            await expect(inField).toHaveAttribute('data-invalid');
            await expect(getComputedStyle(inField).color).toBe(getComputedStyle(canvas.getByRole('checkbox', {name: 'I agree to the terms'})).color);
        });
    },
};

/*
 * Press to Pick (Tej, 2026-12-11: "when the click completes there is an awkward few frames where the pressed state
 * turns off cuz it's no longer pressed, then goes to the rest state, then the selected state"). Every control a click
 * turns from rest to chosen, live: press one and let go, and it should pass from held to chosen without a frame of rest
 * in between. The nav rows hold their own `active`, as an app does; "the page takes 150 ms" is an app whose route
 * loads before it turns the item on.
 */

type Pick = {name: string; target: string; render: (id: string) => ReactNode};

/** A nav that holds its own `active`, as an app does. `delay`: the page loads first; `never`: the app says no. */
function NavPick({kind, delay = 0, never = false, id}: {kind: 'side' | 'top' | 'bottom' | 'section'; delay?: number; never?: boolean; id: string}) {
    const [active, setActive] = useState('a');
    const pick = (value: string) => (event: {preventDefault: () => void}) => {
        event.preventDefault();
        if (never) return;
        if (delay) setTimeout(() => setActive(value), delay);
        else setActive(value);
    };
    if (kind === 'side') {
        return (
            <SideNav defaultExpanded={false} collapsible={false} footer={false} aria-label={`Side ${id}`} className="h-auto!">
                <SideNavItem icon={TabsIcon} href="#" active={active === 'a'} onClick={pick('a')}>Tabs</SideNavItem>
                <SideNavItem icon={CompassRoseIcon} href="#" active={active === 'b'} onClick={pick('b')}>Map</SideNavItem>
            </SideNav>
        );
    }
    if (kind === 'section') {
        return (
            <SectionNav label={`Section ${id}`} style={{width: 180}}>
                <SectionNavGroup title="Setup" icon={TabsIcon}>
                    <SectionNavItem href="#" active={active === 'a'} onClick={pick('a')}>Plug It In</SectionNavItem>
                    <SectionNavItem href="#" active={active === 'b'} onClick={pick('b')}>Join the Wi-Fi</SectionNavItem>
                </SectionNavGroup>
            </SectionNav>
        );
    }
    if (kind === 'top') {
        return (
            <TopNav rule={false} brand={null} aria-label={`Top ${id}`} className="h-auto! px-0! bg-transparent!">
                <TopNavItem href="#" active={active === 'a'} onClick={pick('a')}>Fleet</TopNavItem>
                <TopNavItem href="#" active={active === 'b'} onClick={pick('b')}>Logs</TopNavItem>
            </TopNav>
        );
    }
    return (
        <div style={{width: 200}}>
            <BottomNav safeArea={false} aria-label={`Bottom ${id}`}>
                <BottomNavItem icon={HouseIcon} href="#" active={active === 'a'} onClick={pick('a')}>Home</BottomNavItem>
                <BottomNavItem icon={MapTrifoldIcon} href="#" active={active === 'b'} onClick={pick('b')}>Map</BottomNavItem>
            </BottomNav>
        </div>
    );
}

/** Items rendered onto the app's own links (`render`, as a router's NavLink), which carry handlers of their own. */
function RenderPick() {
    const [active, setActive] = useState('a');
    const [ran, setRan] = useState(0);
    const go = (value: string) => (event: {preventDefault: () => void}) => {
        event.preventDefault();
        setRan((n) => n + 1);
        setActive(value);
    };
    return (
        <SideNav defaultExpanded={false} collapsible={false} footer={false} aria-label="Side render" className="h-auto!" data-ran={ran}>
            <SideNavItem icon={TabsIcon} active={active === 'a'} render={<a href="#" onClick={go('a')} />}>Tabs</SideNavItem>
            <SideNavItem icon={CompassRoseIcon} active={active === 'b'} render={<a href="#" onClick={go('b')} />}>Map</SideNavItem>
            <SideNavItem icon={HouseIcon} active={false} render={<a href="#new-tab" target="_blank" onClick={(event) => event.preventDefault()} />}>Docs</SideNavItem>
        </SideNav>
    );
}

function AccordionPick() {
    const [open, setOpen] = useState(false);
    return (
        <div style={{width: 260}}>
            <Accordion icon={WifiSlashIcon} title="Router offline?" size="sm" isOpen={open} onToggle={() => setOpen((was) => !was)}>
                Restart it.
            </Accordion>
        </div>
    );
}

function StepperPick() {
    const [step, setStep] = useState(1);
    return (
        <div className="flex gap-xs">
            <StepperPill size="sm" status={step === 1 ? 'active' : 'complete'} index={1} label="Pick" reachable onClick={() => setStep(1)} />
            <StepperPill size="sm" status={step === 2 ? 'active' : 'upcoming'} index={2} label="Review" reachable onClick={() => setStep(2)} />
        </div>
    );
}

const PICKS: Pick[] = [
    {name: 'Chip', target: 'button', render: () => <Chip size="sm" elevated={false} dismissible={false}>Online</Chip>},
    {name: 'Chip, generic', target: 'button', render: () => <Chip size="sm" generic elevated={false} dismissible={false}>Online</Chip>},
    {
        name: 'PillTabBar',
        target: '[role=tab]:not([data-active])',
        render: (id) => (
            <PillTabBar size="sm" elevated={false} defaultValue="map" aria-label={`Views ${id}`}>
                <PillTab value="map" icon={MapTrifoldIcon}>Map</PillTab>
                <PillTab value="tabs" icon={TabsIcon}>Tabs</PillTab>
            </PillTabBar>
        ),
    },
    {
        name: 'PillTabBar, generic',
        target: '[role=tab]:not([data-active])',
        render: (id) => (
            <PillTabBar size="sm" generic elevated={false} defaultValue="map" aria-label={`Views ${id}`}>
                <PillTab value="map" icon={MapTrifoldIcon}>Map</PillTab>
                <PillTab value="tabs" icon={TabsIcon}>Tabs</PillTab>
            </PillTabBar>
        ),
    },
    {
        name: 'SegmentedControl',
        target: '[role=tab]:not([data-active])',
        render: (id) => (
            <div style={{width: 200}}>
                <SegmentedControl size="sm" elevated={false} defaultValue="day" aria-label={`Range ${id}`}>
                    <PillTab value="day">Day</PillTab>
                    <PillTab value="week">Week</PillTab>
                </SegmentedControl>
            </div>
        ),
    },
    {
        name: 'ClassicTabBar',
        target: '[role=tab]:not([data-active])',
        render: (id) => (
            <ClassicTabBar size="sm" align="start" defaultValue="a" aria-label={`Tabs ${id}`}>
                <ClassicTab value="a">Overview</ClassicTab>
                <ClassicTab value="b">Logs</ClassicTab>
            </ClassicTabBar>
        ),
    },
    {name: 'SideNav', target: 'a:not([data-active])', render: (id) => <NavPick kind="side" id={id} />},
    {name: 'SideNav, the page takes 150 ms', target: 'a:not([data-active])', render: (id) => <NavPick kind="side" delay={150} id={id} />},
    {name: 'SideNav, the app says no', target: 'a:not([data-active])', render: (id) => <NavPick kind="side" never id={id} />},
    {name: 'SideNav, on the app\'s own links', target: 'a:not([data-active])', render: () => <RenderPick />},
    {name: 'TopNav', target: 'a:not([data-active])', render: (id) => <NavPick kind="top" id={id} />},
    {name: 'BottomNav', target: 'a:not([data-active])', render: (id) => <NavPick kind="bottom" id={id} />},
    {name: 'SectionNav', target: 'a:not([data-active])', render: (id) => <NavPick kind="section" id={id} />},
    {
        name: 'Toolbar toggle',
        target: 'button',
        render: (id) => (
            <Toolbar size="md" elevated={false} aria-label={`Grid tools ${id}`}>
                <ToolbarToggle icon={GridFourIcon} aria-label="Show the Grid" tooltip={false} />
            </Toolbar>
        ),
    },
    {name: 'Checkbox', target: ':scope > *', render: () => <Checkbox>Show tunnels</Checkbox>},
    {
        name: 'Radio',
        target: '[role=radio]:not([data-checked])',
        render: (id) => (
            <RadioGroup defaultValue="a" aria-label={`Radios ${id}`} className="flex gap-md">
                <Radio value="a">Map</Radio>
                <Radio value="b">List</Radio>
            </RadioGroup>
        ),
    },
    {name: 'Toggle', target: '[role=switch]', render: () => <Toggle label="Kill switch" />},
    {name: 'MenuItem', target: ':scope > div > *', render: () => <div style={{width: 200}}><MenuItem size="sm" value="live">Live Fleet</MenuItem></div>},
    {name: 'Accordion', target: ':scope > div > div > div', render: () => <AccordionPick />},
    {name: 'StepperPill', target: 'button:last-child', render: () => <StepperPick />},
];

function PickCell({pick}: {pick: Pick}) {
    const ref = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const el = ref.current?.querySelector(pick.target);
        el?.setAttribute('data-pick-target', '');
    }, [pick]);
    return (
        <div className="contents">
            <span className="body-sm text-text-secondary">{pick.name}</span>
            <div ref={ref} data-pick={pick.name} className="flex min-w-0 items-center">
                {pick.render(pick.name)}
            </div>
        </div>
    );
}

/** Every control a click turns from rest to chosen. Press one and let go: held should pass straight to chosen. */
export const PressToPick: StoryObj = {
    parameters: {
        a11y: {
            config: {
                rules: [
                    // Exhibit artefact: two TopNavs (each a `header` banner landmark) and several navs share the page
                    // (flagged to Tej 2026-12-11).
                    {id: 'landmark-unique', enabled: false},
                    {id: 'landmark-no-duplicate-banner', enabled: false},
                    // Resting ink under 4.5:1 by design: BottomNav's items and an upcoming step's number are
                    // `text-disabled` and SegmentedControl's segments `primary-ink-muted` (flagged to Tej 2026-09-14,
                    // and his 50 % disabled ink of 2026-12-10). Held never reads lower: the Pressed story checks it.
                    {id: 'color-contrast', enabled: false},
                ],
            },
        },
    },
    render: () => (
        <div className="bg-surface-elevation-1 p-xl">
            <div className="grid grid-cols-[7rem_max-content] items-center gap-x-xl gap-y-density-md md:grid-cols-[11rem_max-content_11rem_max-content]">
                {PICKS.map((pick) => <PickCell key={pick.name} pick={pick} />)}
            </div>
        </div>
    ),
    play: async ({canvasElement, step}) => {
        const cell = (name: string) => canvasElement.querySelector(`[data-pick="${name}"]`)!;
        const links = (name: string) => [...cell(name).querySelectorAll('a')];
        const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        /** A finger on `el` and off it, as iOS sends it: no click of its own after a long hold on a link. */
        const touch = (el: Element, type: 'pointerdown' | 'pointerup') => {
            const box = el.getBoundingClientRect();
            el.dispatchEvent(new PointerEvent(type, {bubbles: true, pointerType: 'touch', pointerId: 7, isPrimary: true, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2}));
        };
        await step('a nav pick shows at once, before a slow page turns it on; `aria-current` waits for the page', async () => {
            const [tabs, map] = links('SideNav, the page takes 150 ms');
            map.click();
            await wait(16);
            await expect(map).toHaveAttribute('data-active');
            await expect(tabs).not.toHaveAttribute('data-active');
            await expect(tabs).toHaveAttribute('aria-current', 'page');
            await wait(250);
            await expect(map).toHaveAttribute('aria-current', 'page');
            await expect(map).toHaveAttribute('data-active');
            // Back as it was, for whoever tries it next.
            tabs.click();
            await wait(250);
            await expect(tabs).toHaveAttribute('aria-current', 'page');
        });
        await step('if the app never turns it on, the nav goes back to what the app says after a second', async () => {
            const [tabs, map] = links('SideNav, the app says no');
            map.click();
            await wait(16);
            await expect(map).toHaveAttribute('data-active');
            await wait(1100);
            await expect(map).not.toHaveAttribute('data-active');
            await expect(tabs).toHaveAttribute('data-active');
        });
        await step('a finger held on a nav item and lifted on it opens it, once (iOS sends no click after a long hold)', async () => {
            const [home, map] = links('BottomNav');
            let clicks = 0;
            const count = () => clicks++;
            map.addEventListener('click', count);
            touch(map, 'pointerdown');
            await wait(600);
            touch(map, 'pointerup');
            await wait(200);
            await expect(clicks).toBe(1);
            await expect(map).toHaveAttribute('aria-current', 'page');
            await expect(home).not.toHaveAttribute('data-active');
            // A quick tap: the browser's own click arrives, so the item doesn't add a second.
            clicks = 0;
            touch(home, 'pointerdown');
            touch(home, 'pointerup');
            home.click();
            home.addEventListener('click', count);
            await wait(200);
            home.removeEventListener('click', count);
            map.removeEventListener('click', count);
            await expect(clicks).toBe(0);
            await expect(home).toHaveAttribute('aria-current', 'page');
        });
        await step('an item rendered onto the app\'s own link keeps the link\'s handlers, and a link to another tab never lights', async () => {
            const nav = cell('SideNav, on the app\'s own links').querySelector('nav')!;
            const [tabs, map, docs] = links('SideNav, on the app\'s own links');
            map.click();
            await wait(16);
            await expect(nav).toHaveAttribute('data-ran', '1');
            await expect(map).toHaveAttribute('data-active');
            await expect(map).toHaveAttribute('aria-current', 'page');
            docs.click();
            await wait(16);
            await expect(docs).not.toHaveAttribute('data-active');
            await expect(map).toHaveAttribute('data-active');
            tabs.click();
            await wait(16);
            await expect(nav).toHaveAttribute('data-ran', '2');
        });
        await step('an Accordion held by a pointer stays held while focus moves inside it', async () => {
            const row = cell('Accordion').querySelector(':scope > div > div') as HTMLElement;
            const pill = row.firstElementChild as HTMLElement;
            const trigger = row.querySelector('button')!;
            trigger.focus();
            await wait(600);
            const rest = getComputedStyle(pill).backgroundColor;
            row.lastElementChild!.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerType: 'mouse', button: 0, isPrimary: true}));
            trigger.blur();
            await wait(600);
            await expect(getComputedStyle(pill).backgroundColor).not.toBe(rest);
            row.dispatchEvent(new PointerEvent('pointerup', {bubbles: true, pointerType: 'mouse', button: 0, isPrimary: true}));
            await wait(600);
            await expect(getComputedStyle(pill).backgroundColor).toBe(rest);
        });
    },
};
