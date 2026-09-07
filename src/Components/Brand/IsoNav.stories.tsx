import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {IsoNav, IsoNavItem, IsoNavigation} from './IsoNav/IsoNav';
import type {IsoNavLabelKey} from './IsoNav/IsoNavPaths';

const ITEMS: IsoNavLabelKey[] = ["home", "anchors", "components", "playground"];

const meta: Meta<typeof IsoNav> = {
    title: "Components/Brand Specific/Iso Nav",
    component: IsoNav,
    args: {
        active: "home",
        width: 213,
    },
    argTypes: {
        active: {control: "select", options: ITEMS},
        width: {control: "number"},
        items: {control: false},
    },
};

export default meta;

type Story = StoryObj<typeof IsoNav>;

/** The four stacked items; hover them. */
export const Playground: Story = {};

function ControlledExample() {
    const [active, setActive] = useState<IsoNavLabelKey>("components");
    return (
        <div style={{display: "flex", gap: 40, alignItems: "flex-start"}}>
            <IsoNav active={active} items={ITEMS.map((item) => ({item, href: `#${item}`, onClick: () => setActive(item)}))} />
            <span className="body-lg text-text-secondary">active: {active}</span>
        </div>
    );
}

/** Router-agnostic: give each item an `href` (or `render` a NavLink) and tell the nav which one is `active`. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** The full composition from the Drydock site: the isometric column with the items on its face. */
export const Composition: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{height: 900}}>
            <IsoNavigation active="anchors" height={900} />
        </div>
    ),
};

/** The complete Figma set — Item × State. Hover is rendered statically via `data-hover`. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 24, padding: 24, gridTemplateColumns: "80px repeat(3, 213px)", alignItems: "center"}}>
            <span />
            <span className="body-lg text-text-tertiary">Default</span>
            <span className="body-lg text-text-tertiary">Hover</span>
            <span className="body-lg text-text-tertiary">Active</span>
            {ITEMS.map((item) => (
                <>
                    <span key={`${item}-label`} className="body-lg text-text-tertiary">{item}</span>
                    <IsoNavItem key={`${item}-default`} item={item} href="#" first />
                    <IsoNavItem key={`${item}-hover`} item={item} href="#" first {...({"data-hover": ""} as object)} />
                    <IsoNavItem key={`${item}-active`} item={item} href="#" first active />
                </>
            ))}
        </div>
    ),
};
