import {useEffect, useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, userEvent, waitFor} from 'storybook/test';
import {AnchorIcon, DiamondsFourIcon, GearIcon, HouseIcon, SlidersHorizontalIcon} from '@phosphor-icons/react';
import {SideNav, SideNavItem} from './SideNav';

const ITEMS = [
    {label: "Home", icon: HouseIcon},
    {label: "Anchors", icon: AnchorIcon},
    {label: "Components", icon: DiamondsFourIcon},
    {label: "Playground", icon: SlidersHorizontalIcon},
    {label: "Settings", icon: GearIcon},
];

// The page area sits on elevation-1 so the elevation-0 rail reads as a rail.
const frame = {height: 720, display: "flex", background: "var(--dd-surface-primary-elevation-1)"} as const;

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
        footer: {control: false},
        children: {control: false},
        onExpandedChange: {control: false},
    },
    render: (args) => (
        <div style={frame}>
            <SideNav {...args}>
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

/** The sidebar toggle at the bottom collapses the rail; collapsed items show their label as a tooltip. */
export const Playground: Story = {};

export const Collapsed: Story = {
    args: {defaultExpanded: false},
};

function ControlledExample() {
    const [expanded, setExpanded] = useState(true);
    const [active, setActive] = useState("Home");
    return (
        <div style={frame}>
            <SideNav expanded={expanded} onExpandedChange={setExpanded}>
                {ITEMS.map((item) => (
                    <SideNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={active === item.label} onClick={(e) => { e.preventDefault(); setActive(item.label); }}>
                        {item.label}
                    </SideNavItem>
                ))}
            </SideNav>
            <div style={{padding: 24}} className="body-sm text-text-secondary">
                expanded: {String(expanded)} · active: {active}
            </div>
        </div>
    );
}

/** `expanded` / `onExpandedChange` and `active` are yours to control. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** A rail an app folds from the keyboard (here `[`), as a sidebar shortcut does. */
function ShortcutExample() {
    const [expanded, setExpanded] = useState(true);
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => event.key === "[" && setExpanded((was) => !was);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
    return (
        <div style={frame}>
            <SideNav expanded={expanded} onExpandedChange={setExpanded}>
                {ITEMS.map((item, i) => (
                    <SideNavItem key={item.label} icon={item.icon} href={`#${item.label.toLowerCase()}`} active={i === 1}>
                        {item.label}
                    </SideNavItem>
                ))}
            </SideNav>
        </div>
    );
}

/**
 * Folding the rail keeps every item: the same link, keyboard focus still on it, and the label sliding in and out over
 * 300 ms. Each item used to be rebuilt when the rail folded (wrapped in its tooltip collapsed, bare expanded), so the
 * label snapped instead of sliding and focus on an item fell to the page. Not in the sidebar.
 */
export const FoldingKeepsTheItems: Story = {
    tags: ["!dev", "!autodocs"],
    render: () => <ShortcutExample />,
    play: async ({canvas}) => {
        const nav = canvas.getByRole("navigation", {name: "Primary"});
        const link = canvas.getByRole("link", {name: "Anchors"});
        const label = link.querySelector(":scope > span") as HTMLElement;
        link.focus();
        await userEvent.keyboard("[[");
        await waitFor(() => expect(nav).not.toHaveAttribute("data-expanded"));
        await expect(canvas.getByRole("link", {name: "Anchors"}), "the same link, folded").toBe(link);
        await expect(document.activeElement, "focus stays on it").toBe(link);
        await userEvent.keyboard("[[");
        await waitFor(() => expect(nav).toHaveAttribute("data-expanded"));
        await expect(canvas.getByRole("link", {name: "Anchors"}), "the same link, unfolded").toBe(link);
        await expect(document.activeElement, "focus stays on it").toBe(link);
        // The label is the same node too, its class changed in place: what lets its 300 ms reveal play. (Whether the
        // transition is running isn't asked: a test page that isn't on screen runs none.)
        await expect(link.querySelector(":scope > span"), "the same label, so it can slide").toBe(label);
    },
};

/** Both Figma variants side by side. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "flex", gap: 40, height: 720, padding: 24, background: "var(--dd-surface-primary-elevation-1)"}}>
            {/*
              * An app has one rail, so the component names its `nav` "Primary". This exhibit shows two at once, so
              * each takes the name of the variant it demonstrates and the two landmarks stay distinguishable.
              */}
            {[true, false].map((expanded) => (
                <SideNav key={String(expanded)} defaultExpanded={expanded} aria-label={expanded ? "Primary, Expanded" : "Primary, Collapsed"}>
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
