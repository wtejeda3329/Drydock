import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {ClassicTab} from './ClassicTab';
import {ClassicTabBar} from './ClassicTabBar';
import {TabPanel, Tabs, type TabValue} from './Tabs';

const TABS = ["Trending", "Latest", "Following", "Saved", "Drafts", "Archive", "Mentions", "Replies", "Likes", "Media", "Polls", "Live"];

const meta: Meta<typeof ClassicTabBar> = {
    title: "Components/Universal/Tabs/ClassicTabBar",
    component: ClassicTabBar,
    parameters: {layout: "fullscreen"},
    args: {
        size: "sm",
        align: "center",
        defaultValue: "Trending",
        activateOnFocus: false,
    },
    argTypes: {
        size: {control: "select", options: ["lg", "md", "sm"]},
        align: {control: "select", options: ["center", "start"]},
        filled: {control: "boolean"},
        activateOnFocus: {control: "boolean"},
        value: {control: false},
        onValueChange: {control: false},
    },
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

export default meta;

type Story = StoryObj<typeof ClassicTabBar>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "grid", gap: 24}}>
            {(["sm", "md", "lg", "display"] as const).map((size) => (
                <ClassicTabBar key={size} {...args} size={size}>
                    {TABS.slice(0, 6).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
            ))}
        </div>
    ),
};

/**
 * At Display the bar's sliding indicator carries the Brand Gradient instead
 * of a flat `primary-action`. Switch tabs to watch it slide — the gradient
 * travels with it rather than being repainted per tab.
 */
export const DisplaySize: Story = {
    render: (args) => (
        <ClassicTabBar {...args} size="display" defaultValue={TABS[0]}>
            {TABS.slice(0, 3).map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/**
 * Plain (the default) sits on the page, flush with the content under it. `filled` is the Figma strip, for a bar that
 * runs edge to edge as its own band, here under a stand-in app header.
 */
export const PlainAndFilled: Story = {
    name: "Plain and Filled",
    args: {align: "start"},
    render: (args) => (
        <div style={{display: "grid", gap: 48}}>
            <div className="px-3xl">
                <ClassicTabBar {...args} aria-label="Plain tabs">
                    {TABS.slice(0, 5).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
                <p className="body-sm text-text-secondary py-density-md">The first tab lines up with the content.</p>
            </div>
            <div>
                <div className="bg-surface-elevation-1 px-3xl py-density-md header-xl-semibold text-text-primary">App Header</div>
                <ClassicTabBar {...args} filled aria-label="Filled tabs">
                    {TABS.slice(0, 5).map((t) => (
                        <ClassicTab key={t} value={t}>{t}</ClassicTab>
                    ))}
                </ClassicTabBar>
            </div>
        </div>
    ),
};

/** `align="start"` left-aligns the tab group; Figma centres it. */
export const AlignStart: Story = {
    args: {align: "start"},
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.slice(0, 5).map((t) => (
                <ClassicTab key={t} value={t}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/** Inside `<Tabs>` the bar drives `TabPanel`s. */
export const WithPanels: Story = {
    render: (args) => (
        <Tabs defaultValue="Trending">
            <ClassicTabBar {...args} defaultValue={undefined}>
                {TABS.slice(0, 4).map((t) => (
                    <ClassicTab key={t} value={t}>{t}</ClassicTab>
                ))}
            </ClassicTabBar>
            {TABS.slice(0, 4).map((t) => (
                <TabPanel key={t} value={t} className="body-md text-text-secondary" style={{padding: 24}}>
                    {t} panel — arrow keys move between tabs, Enter or Space activates.
                </TabPanel>
            ))}
        </Tabs>
    ),
};

function ControlledExample() {
    const [value, setValue] = useState<TabValue>("Latest");
    return (
        <div style={{display: "grid", gap: 12}}>
            <ClassicTabBar value={value} onValueChange={setValue}>
                {TABS.slice(0, 5).map((t) => (
                    <ClassicTab key={t} value={t}>{t}</ClassicTab>
                ))}
            </ClassicTabBar>
            <span className="body-sm text-text-secondary" style={{padding: "0 24px"}}>value: {String(value)}</span>
        </div>
    );
}

export const Controlled: Story = {
    render: () => <ControlledExample />,
};

export const DisabledTab: Story = {
    render: (args) => (
        <ClassicTabBar {...args}>
            {TABS.slice(0, 5).map((t, i) => (
                <ClassicTab key={t} value={t} disabled={i === 2}>{t}</ClassicTab>
            ))}
        </ClassicTabBar>
    ),
};

/** Figma's twelve-tab bar at every size. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {(["sm", "md", "lg", "display"] as const).map((size) => (
                <section key={size}>
                    <h2 className="header-md-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <ClassicTabBar size={size} defaultValue="Trending">
                        {TABS.map((t) => (
                            <ClassicTab key={t} value={t}>{t}</ClassicTab>
                        ))}
                    </ClassicTabBar>
                </section>
            ))}
        </div>
    ),
};
