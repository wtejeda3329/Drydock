import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {MoonIcon, UserCircleIcon} from '@phosphor-icons/react';
import {DrydockLogo} from '../../Brand/DrydockLogo';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {TopNav, TopNavItem} from './TopNav';

const LINKS = ["Products", "Solutions", "Pricing", "Resources", "Company"];

const meta: Meta<typeof TopNav> = {
    title: "Components/Universal/Navigation/TopNav",
    component: TopNav,
    parameters: {layout: "fullscreen"},
    args: {
        navLabel: "Primary",
    },
    argTypes: {
        brand: {control: false},
        actions: {control: false},
        children: {control: false},
    },
    render: (args) => (
        <TopNav {...args} brand={<a href="#" aria-label="Drydock home" className="flex"><DrydockLogo className="h-[32px] w-auto text-text-primary" /></a>} actions={<><IconButton hierarchy="tertiary" size="sm" icon={MoonIcon} aria-label="Toggle theme" /><Button hierarchy="secondary" size="sm">Sign in</Button><Button size="sm">Get started</Button></>}>
            {LINKS.map((link, i) => (
                <TopNavItem key={link} href={`#${link.toLowerCase()}`} active={i === 1}>
                    {link}
                </TopNavItem>
            ))}
        </TopNav>
    ),
};

export default meta;

type Story = StoryObj<typeof TopNav>;

/** Brand mark, section links (Classic Tabs as anchors), actions. */
export const Playground: Story = {};

function ControlledExample() {
    const [active, setActive] = useState("Products");
    return (
        <div style={{display: "grid", gap: 16}}>
            <TopNav brand={<DrydockLogo className="h-[32px] w-auto text-text-primary" />} actions={<IconButton hierarchy="tertiary" size="sm" circle icon={UserCircleIcon} aria-label="Account" />}>
                {LINKS.map((link) => (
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

/** Brand only, no links — a minimal app bar. */
export const Minimal: Story = {
    render: () => <TopNav brand={<DrydockLogo className="h-[32px] w-auto text-text-primary" />} actions={<Button size="sm">Get started</Button>} />,
};
