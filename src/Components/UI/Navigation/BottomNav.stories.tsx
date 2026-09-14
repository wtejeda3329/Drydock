import {type CSSProperties, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {ChartLineUpIcon, HouseIcon, MagnifyingGlassIcon, UserCircleIcon} from '@phosphor-icons/react';
import {BottomNav, BottomNavItem} from './BottomNav';

const ITEMS = [
    {label: "Home", icon: HouseIcon},
    {label: "Markets", icon: ChartLineUpIcon},
    {label: "Search", icon: MagnifyingGlassIcon},
    {label: "Account", icon: UserCircleIcon},
];

const meta: Meta<typeof BottomNav> = {
    title: "Components/Universal/Navigation/BottomNav",
    component: BottomNav,
    parameters: {
        // Every story here shows a bar with items at rest, and a bottom-nav item at rest paints its label in
        // `text-disabled` (Figma), which measures 3.78:1 against the ground — under axe's 4.5:1. A design decision
        // flagged to Tej 2026-09-14, not a story bug. The active item (`primary-action`) passes.
        a11y: {config: {rules: [{id: "color-contrast", enabled: false}]}},
    },
    args: {
        safeArea: true,
    },
    argTypes: {
        safeArea: {control: "boolean"},
        children: {control: false},
    },
    render: (args) => (
        <div style={{width: 393}}>
            <BottomNav {...args}>
                {ITEMS.map((item, i) => (
                    <BottomNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={i === 0}>
                        {item.label}
                    </BottomNavItem>
                ))}
            </BottomNav>
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof BottomNav>;

/** Four tabs at the Figma phone width (393). */
export const Playground: Story = {};

function ControlledExample() {
    const [active, setActive] = useState("Home");
    return (
        <div style={{display: "grid", gap: 12, width: 393}}>
            <BottomNav>
                {ITEMS.map((item) => (
                    <BottomNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={active === item.label} onClick={(e) => { e.preventDefault(); setActive(item.label); }}>
                        {item.label}
                    </BottomNavItem>
                ))}
            </BottomNav>
            <span className="body-lg text-text-secondary">active: {active}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/**
 * In place: pinned to the bottom of a phone-sized screen. A desktop has no safe-area inset, so the frame sets
 * `--dd-safe-area-inset-bottom: 34px` (the iPhone home-indicator inset) to show how the bar pads on a device.
 */
export const InPhone: Story = {
    render: () => (
        <div className="relative overflow-hidden rounded-lg border border-stroke-subtle bg-surface-elevation-0" style={{width: 393, height: 600, "--dd-safe-area-inset-bottom": "34px"} as CSSProperties}>
            <div className="p-md body-lg text-text-secondary">Content scrolls behind the bar.</div>
            <BottomNav className="absolute inset-x-0 bottom-0">
                {ITEMS.map((item, i) => (
                    <BottomNavItem key={item.label} icon={item.icon} href="#" active={i === 1}>
                        {item.label}
                    </BottomNavItem>
                ))}
            </BottomNav>
        </div>
    ),
};

/** Item states: Active · Default · Hover (static via `data-hover`). */
export const Matrix: Story = {
    render: () => (
        <div style={{width: 393}}>
            <BottomNav>
                <BottomNavItem icon={HouseIcon} href="#" active>Active</BottomNavItem>
                <BottomNavItem icon={ChartLineUpIcon} href="#">Default</BottomNavItem>
                <BottomNavItem icon={MagnifyingGlassIcon} href="#" {...({"data-hover": ""} as object)}>Hover</BottomNavItem>
                <BottomNavItem icon={UserCircleIcon} href="#">Default</BottomNavItem>
            </BottomNav>
        </div>
    ),
};
