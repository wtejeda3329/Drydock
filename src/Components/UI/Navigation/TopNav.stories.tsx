import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {MoonIcon, UserCircleIcon} from '@phosphor-icons/react';
import {DrydockLogo} from '../../Brand/DrydockLogo';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {TopNav, TopNavItem, topNavRules, type TopNavRule} from './TopNav';

const LINKS = ["Trending", "Trending", "Trending", "Trending", "Trending"];

const meta: Meta<typeof TopNav> = {
    title: "Components/Universal/Navigation/TopNav",
    component: TopNav,
    parameters: {layout: "fullscreen"},
    args: {
        navLabel: "Primary",
        rule: "neutral-subtle",
    },
    argTypes: {
        rule: {control: "select", options: ["neutral-subtle", "subtle", "neutral-primary", "primary", "secondary-accent", false]},
        brand: {control: false},
        actions: {control: false},
        children: {control: false},
    },
    render: (args) => (
        <TopNav {...args} actions={<Button hierarchy="secondary" size="sm">Call to Action</Button>}>
            {LINKS.map((link, i) => (
                <TopNavItem key={i} href={`#${link.toLowerCase()}-${i}`} active={i === 1}>
                    {link}
                </TopNavItem>
            ))}
        </TopNav>
    ),
};

export default meta;

type Story = StoryObj<typeof TopNav>;

/** The Figma component: wordmark, five section links (Classic Tabs as anchors, no underline), a secondary call to action. */
export const Playground: Story = {};

const SECTIONS = ["Products", "Solutions", "Pricing", "Resources", "Company"];

function ControlledExample() {
    const [active, setActive] = useState("Products");
    return (
        <div style={{display: "grid", gap: 16}}>
            <TopNav actions={<><IconButton hierarchy="tertiary" size="sm" icon={MoonIcon} aria-label="Toggle Theme" /><IconButton hierarchy="tertiary" size="sm" circle icon={UserCircleIcon} aria-label="Account" /></>}>
                {SECTIONS.map((link) => (
                    <TopNavItem key={link} href={`#${link.toLowerCase()}`} active={active === link} onClick={(e) => { e.preventDefault(); setActive(link); }}>
                        {link}
                    </TopNavItem>
                ))}
            </TopNav>
            <span className="body-lg text-text-secondary" style={{padding: "0 32px"}}>active: {active}</span>
        </div>
    );
}

/** `active` marks the current section (`aria-current="page"`). */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** Brand only, no links — a minimal app bar. `brand` swaps the wordmark (here a link home). */
export const Minimal: Story = {
    render: () => <TopNav brand={<a href="#" aria-label="Drydock home" className="flex"><DrydockLogo className="h-[40px] w-auto text-primary-action" /></a>} actions={<Button size="sm">Get Started</Button>} />,
};

/** `rule` picks the bottom rule's stroke token per product; `false` drops it. */
export const Rules: Story = {
    render: () => (
        <div style={{display: "grid", gap: 24}}>
            {([...(Object.keys(topNavRules) as TopNavRule[]), false] as const).map((rule, index) => {
                // A page has one app bar, and TopNav's `header` is its `banner`. This exhibit stacks six, so only the
                // first is left as the banner: the others sit in a `section`, which makes their `header` a plain
                // generic element rather than a second banner landmark. Each bar also names its own `nav` after the
                // rule it demonstrates, so the navigation landmarks stay distinguishable.
                const Frame = index === 0 ? "div" : "section";
                return (
                    <Frame key={String(rule)} style={{display: "grid", gap: 4}}>
                        <span className="body-lg text-text-tertiary" style={{padding: "0 56px"}}>rule = {String(rule)}</span>
                        <TopNav rule={rule} navLabel={`Primary, rule = ${String(rule)}`} actions={<Button hierarchy="secondary" size="sm">Call to Action</Button>}>
                            {LINKS.slice(0, 3).map((link, i) => (
                                <TopNavItem key={i} href={`#${link.toLowerCase()}-${i}`} active={i === 0}>
                                    {link}
                                </TopNavItem>
                            ))}
                        </TopNav>
                    </Frame>
                );
            })}
        </div>
    ),
};
