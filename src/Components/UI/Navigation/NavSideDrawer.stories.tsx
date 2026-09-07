import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {DrydockLogo} from '../../Brand/DrydockLogo';
import {Button} from '../Button/Button';
import {NavSideDrawer, NavSideDrawerItem} from './NavSideDrawer';

const LINKS = ["Home", "Anchors", "Components", "Playground", "Settings"];

const meta: Meta<typeof NavSideDrawer> = {
    title: "Components/Universal/Navigation/NavSideDrawer",
    component: NavSideDrawer,
    argTypes: {
        brand: {control: false},
        footer: {control: false},
        children: {control: false},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <NavSideDrawer {...args} brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />}>
            {LINKS.map((link, i) => (
                <NavSideDrawerItem key={link} href={`#${link.toLowerCase()}`} active={i === 0}>
                    {link}
                </NavSideDrawerItem>
            ))}
        </NavSideDrawer>
    ),
};

export default meta;

type Story = StoryObj<typeof NavSideDrawer>;

/** The hamburger opens the drawer; picking a link closes it. */
export const Playground: Story = {};

function ControlledExample() {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState("Home");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Button hierarchy="secondary" onClick={() => setOpen(true)}>
                Menu
            </Button>
            <NavSideDrawer open={open} onOpenChange={setOpen} trigger={false} brand={<DrydockLogo variant="mark" className="h-[35px] w-auto text-primary-action" />}>
                {LINKS.map((link) => (
                    <NavSideDrawerItem key={link} href={`#${link.toLowerCase()}`} active={active === link} onClick={(e) => { e.preventDefault(); setActive(link); }}>
                        {link}
                    </NavSideDrawerItem>
                ))}
            </NavSideDrawer>
            <span className="body-lg text-text-secondary">active: {active}</span>
        </div>
    );
}

/** `open` / `onOpenChange` with your own trigger. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};
