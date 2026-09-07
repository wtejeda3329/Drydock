import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {AnchorIcon, DiamondsFourIcon, GearIcon, HouseIcon, SlidersHorizontalIcon} from '@phosphor-icons/react';
import {DrydockLogo} from '../../Brand/DrydockLogo';
import {DockStack} from '../../DDWebsiteComponents/DockStack';
import {SideNav, SideNavItem} from './SideNav';

const ITEMS = [
    {label: "Home", icon: HouseIcon},
    {label: "Anchors", icon: AnchorIcon},
    {label: "Components", icon: DiamondsFourIcon},
    {label: "Playground", icon: SlidersHorizontalIcon},
    {label: "Settings", icon: GearIcon},
];

const frame = {height: 720, display: "flex"} as const;

const meta: Meta<typeof SideNav> = {
    title: "Components/Universal/Navigation/SideNav",
    component: SideNav,
    parameters: {layout: "fullscreen"},
    args: {
        defaultExpanded: true,
        collapsible: true,
    },
    argTypes: {
        expanded: {control: "boolean"},
        defaultExpanded: {control: "boolean"},
        collapsible: {control: "boolean"},
        brand: {control: false},
        footer: {control: false},
        children: {control: false},
        onExpandedChange: {control: false},
    },
    render: (args) => (
        <div style={frame}>
            <SideNav {...args} brand={<DrydockLogo className="h-[28px] w-auto text-text-primary" />} footer={<DockStack className="h-[120px] w-auto" fill="var(--dd-surface-primary-elevation-3)" />}>
                {ITEMS.map((item, i) => (
                    <SideNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={i === 1}>
                        {item.label}
                    </SideNavItem>
                ))}
            </SideNav>
        </div>
    ),
};

export default meta;

type Story = StoryObj<typeof SideNav>;

/** Click the caret at the bottom to collapse the rail; collapsed items show their label as a tooltip. */
export const Playground: Story = {};

export const Collapsed: Story = {
    args: {defaultExpanded: false},
};

function ControlledExample() {
    const [expanded, setExpanded] = useState(true);
    const [active, setActive] = useState("Home");
    return (
        <div style={frame}>
            <SideNav expanded={expanded} onExpandedChange={setExpanded} brand={<DrydockLogo className="h-[28px] w-auto text-text-primary" />}>
                {ITEMS.map((item) => (
                    <SideNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={active === item.label} onClick={(e) => { e.preventDefault(); setActive(item.label); }}>
                        {item.label}
                    </SideNavItem>
                ))}
            </SideNav>
            <div style={{padding: 24}} className="body-lg text-text-secondary">
                expanded: {String(expanded)} · active: {active}
            </div>
        </div>
    );
}

/** `expanded` / `onExpandedChange` and `active` are yours to control. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** Both Figma variants side by side. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "flex", gap: 40, height: 720, padding: 24}}>
            {[true, false].map((expanded) => (
                <SideNav key={String(expanded)} defaultExpanded={expanded} brand={<DrydockLogo className="h-[28px] w-auto text-text-primary" />}>
                    {ITEMS.map((item, i) => (
                        <SideNavItem key={item.label} icon={item.icon} href="#" active={i === 1} {...(i === 2 ? ({"data-hover": ""} as object) : {})}>
                            {item.label}
                        </SideNavItem>
                    ))}
                </SideNav>
            ))}
        </div>
    ),
};
