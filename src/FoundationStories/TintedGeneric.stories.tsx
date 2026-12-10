import {type ReactNode, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {BellIcon, CompassRoseIcon, HouseIcon, MagnifyingGlassIcon, TabsIcon, UserIcon} from '@phosphor-icons/react';
import {Chip} from '../Components/UI/Chip/Chip';
import {DailyLine} from '../Components/UI/Charts/DailyLine';
import {StatTile} from '../Components/UI/Charts/StatTile';
import {FilterRow} from '../Components/UI/FilterRow/FilterRow';
import {LightLoader} from '../Components/UI/Loader/LightLoader';
import {Loader} from '../Components/UI/Loader/Loader';
import {Skeleton, SkeletonText} from '../Components/UI/Skeleton/Skeleton';
import {BottomNav, BottomNavItem} from '../Components/UI/Navigation/BottomNav';
import {SideNav, SideNavItem} from '../Components/UI/Navigation/SideNav';
import {AlertBanner} from '../Components/UI/Notifications/AlertBanner';
import {AlertDialogueCard} from '../Components/UI/Notifications/AlertDialogue';
import {Snackbar} from '../Components/UI/Notifications/Snackbar';
import {Checkbox, Radio} from '../Components/UI/Selections/Checkbox';
import {Dropdown} from '../Components/UI/Selections/Dropdown';
import {MenuSurface} from '../Components/UI/Selections/Menu';
import {MenuItem} from '../Components/UI/Selections/MenuItem';
import {Toggle} from '../Components/UI/Selections/Toggle';
import {Stepper} from '../Components/UI/Stepper/Stepper';
import {ClassicTab} from '../Components/UI/Tabs/ClassicTab';
import {ClassicTabBar} from '../Components/UI/Tabs/ClassicTabBar';
import {TextField} from '../Components/UI/TextField/TextField';
import {VerificationCode} from '../Components/UI/TextField/VerificationCode';
import {RadioGroup} from '@base-ui/react/radio-group';

// Brand-tinted or generic (Tej, 2026-10-31): consumer pages are brand-tinted;
// internal tools and text-heavy pages use each component's `generic` form.
// Every component that carries the brand, side by side, on a tinted page
// (the CombJelly portal's ground) so the generic column shows what it is for.

function Pair({name, children}: {name: string; children: (generic: boolean) => ReactNode}) {
    return (
        <div className="grid items-start gap-x-xl gap-y-density-xs" style={{gridTemplateColumns: '10rem 1fr 1fr'}}>
            <span className="body-sm text-text-secondary">{name}</span>
            <div className="flex min-w-0 flex-col items-start gap-density-xs">{children(false)}</div>
            <div className="flex min-w-0 flex-col items-start gap-density-xs">{children(true)}</div>
        </div>
    );
}

function StepperDemo({generic}: {generic: boolean}) {
    const [current, setCurrent] = useState(1);
    return (
        <Stepper
            size="sm"
            generic={generic}
            current={current}
            onStepChange={setCurrent}
            steps={[{label: 'Plan', complete: true}, {label: 'Details', complete: false}, {label: 'Pay', complete: false}]}
        />
    );
}

function Board() {
    return (
        <div className="bg-surface-elevation-1">
            <div className="flex flex-col gap-density-xl bg-surface-transparent-secondary-action-10 p-xl">
                <div className="grid gap-x-xl" style={{gridTemplateColumns: '10rem 1fr 1fr'}}>
                    <span />
                    <span className="header-md-semibold text-text-secondary">Brand-tinted</span>
                    <span className="header-md-semibold text-text-secondary">generic</span>
                </div>
                <Pair name="Chip">
                    {(g) => (
                        <div className="flex gap-xs">
                            <Chip size="sm" generic={g} defaultSelected value="a">Tunnels</Chip>
                            <Chip size="sm" generic={g} value="b">Standby</Chip>
                        </div>
                    )}
                </Pair>
                <Pair name="FilterRow">
                    {(g) => (
                        <FilterRow size="xs" elevated={false} generic={g} defaultValue={['all']} aria-label={g ? 'Generic filters' : 'Brand filters'}>
                            <Chip value="all">All</Chip>
                            <Chip value="online">Online</Chip>
                        </FilterRow>
                    )}
                </Pair>
                <Pair name="TextField">
                    {(g) => <div style={{width: 260}}><TextField size="sm" generic={g} placeholder="Router name" icon={MagnifyingGlassIcon} aria-label={g ? 'Generic field' : 'Brand field'} /></div>}
                </Pair>
                <Pair name="Dropdown">
                    {(g) => (
                        <div style={{width: 260}}>
                            <Dropdown size="sm" generic={g} aria-label={g ? 'Generic dropdown' : 'Brand dropdown'} placeholder="Dataset" options={[{value: 'live', label: 'Live Fleet'}, {value: 'sample', label: 'Sample Fleet'}]} />
                        </div>
                    )}
                </Pair>
                <Pair name="Menu rows">
                    {(g) => (
                        <div style={{width: 260}}>
                            <MenuSurface generic={g}>
                                <MenuItem defaultSelected value="live">Live Fleet</MenuItem>
                                <MenuItem value="sample">Sample Fleet</MenuItem>
                            </MenuSurface>
                        </div>
                    )}
                </Pair>
                <Pair name="Checkbox, Radio">
                    {(g) => (
                        <div className="flex gap-xl">
                            <Checkbox generic={g} defaultChecked>Show tunnels</Checkbox>
                            <RadioGroup defaultValue="a" aria-label={g ? 'Generic radios' : 'Brand radios'} className="flex gap-md">
                                <Radio generic={g} value="a">Map</Radio>
                                <Radio generic={g} value="b">List</Radio>
                            </RadioGroup>
                        </div>
                    )}
                </Pair>
                <Pair name="Toggle">{(g) => <Toggle generic={g} defaultChecked label="Kill switch" />}</Pair>
                <Pair name="VerificationCode">{(g) => <VerificationCode size="sm" generic={g} digits={4} defaultValue="12" aria-label={g ? 'Generic code' : 'Brand code'} />}</Pair>
                <Pair name="ClassicTabBar">
                    {(g) => (
                        <ClassicTabBar size="sm" align="start" generic={g} defaultValue="a" aria-label={g ? 'Generic tabs' : 'Brand tabs'}>
                            <ClassicTab value="a">Overview</ClassicTab>
                            <ClassicTab value="b">Routers</ClassicTab>
                        </ClassicTabBar>
                    )}
                </Pair>
                <Pair name="Stepper">{(g) => <StepperDemo generic={g} />}</Pair>
                <Pair name="Loader">
                    {(g) => (
                        <div className="flex items-center gap-xl">
                            <Loader generic={g} label="Loading the fleet" />
                            <LightLoader generic={g} style={{height: 24}} />
                        </div>
                    )}
                </Pair>
                <Pair name="Skeleton">
                    {(g) => (
                        <div className="flex w-64 items-center gap-md">
                            <Skeleton generic={g} shape="circle" className="size-10" />
                            <SkeletonText generic={g} size="sm" lines={2} />
                        </div>
                    )}
                </Pair>
                <Pair name="StatTile">
                    {(g) => <div style={{width: 240}}><StatTile generic={g} label="Live Customers" value="128" change="+4" note="6 started, 2 ended" onClick={() => {}} /></div>}
                </Pair>
                <Pair name="DailyLine">
                    {(g) => (
                        <div style={{width: 320}}>
                            <DailyLine
                                generic={g}
                                height={140}
                                label={g ? 'Visits by day (generic)' : 'Visits by day'}
                                points={[12, 18, 15, 22, 19, 27, 24].map((value, i) => ({day: `2026-11-${String(24 + i).padStart(2, '0')}`, value}))}
                            />
                        </div>
                    )}
                </Pair>
                <Pair name="Snackbar">{(g) => <Snackbar generic={g} title="Copied" description="The command is on your clipboard." />}</Pair>
                <Pair name="AlertDialogue">
                    {(g) => <AlertDialogueCard generic={g} title="Update the fleet list?" description="Fleet will show the routers in the repo." confirm={{label: 'Update'}} cancel={{label: 'Cancel'}} />}
                </Pair>
                <Pair name="SideNav">
                    {(g) => (
                        <div style={{height: 320}}>
                            <SideNav generic={g} defaultExpanded={false} collapsible={false} aria-label={g ? 'Generic side navigation' : 'Brand side navigation'}>
                                <SideNavItem icon={TabsIcon} href="#" active>Tabs</SideNavItem>
                                <SideNavItem icon={CompassRoseIcon} href="#">Map</SideNavItem>
                            </SideNav>
                        </div>
                    )}
                </Pair>
            </div>
            {/* A banner runs full width, so it gets its own rows rather than a column. */}
            <div className="flex flex-col">
                <AlertBanner title="Scheduled maintenance tonight from 1 to 2 AM ET" description="Routers stay connected." dismissible={false} />
                <AlertBanner generic title="Scheduled maintenance tonight from 1 to 2 AM ET (generic)" description="Routers stay connected." dismissible={false} />
            </div>
        </div>
    );
}

const meta: Meta = {
    title: 'Anchors/Tinted and Generic',
    parameters: {layout: 'fullscreen'},
};
export default meta;

function BottomNavBoard() {
    return (
        <div className="bg-surface-elevation-1">
            <div className="flex flex-col gap-density-xl bg-surface-transparent-secondary-action-10 p-xl">
                <Pair name="BottomNav">
                    {(g) => (
                        <div style={{width: 320}}>
                            <BottomNav generic={g} safeArea={false} aria-label={g ? 'Generic navigation' : 'Brand navigation'}>
                                <BottomNavItem icon={HouseIcon} href="#" active>Home</BottomNavItem>
                                <BottomNavItem icon={BellIcon} href="#">Alerts</BottomNavItem>
                                <BottomNavItem icon={UserIcon} href="#">Account</BottomNavItem>
                            </BottomNav>
                        </div>
                    )}
                </Pair>
            </div>
        </div>
    );
}

/** Every component that carries the brand, brand-tinted and generic, on a tinted page. */
export const SideBySide: StoryObj = {
    render: () => <Board />,
    parameters: {
        a11y: {
            config: {
                rules: [
                    // An exhibit of every component twice: navigation landmarks repeat by design, each with its own name.
                    {id: 'landmark-unique', enabled: false},
                ],
            },
        },
    },
};

/**
 * BottomNav on its own: its items at rest are `text-disabled` (under 4.5:1; on the page 3.67:1 in light since 0.7.1, 3.79:1
 * in dark) in both forms — the design decision flagged to
 * Tej 2026-09-14, excepted here so the rest of the board keeps its contrast check.
 */
export const BottomNavSideBySide: StoryObj = {
    name: 'BottomNav',
    render: () => <BottomNavBoard />,
    parameters: {
        a11y: {
            config: {
                rules: [
                    {id: 'landmark-unique', enabled: false},
                    {id: 'color-contrast', enabled: false},
                ],
            },
        },
    },
};
