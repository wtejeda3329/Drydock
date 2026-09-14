import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {CaretDownIcon, DotsThreeIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {Menu, MenuSurface} from './Menu';
import {MenuItem, MenuItemGroup, type MenuItemSize} from './MenuItem';

const SIZES: MenuItemSize[] = ["sm", "md", "lg", "display"];
const MARKETS = ["Open Markets", "Closed Markets", "Live Markets", "Settled Markets", "Politics", "Sports", "Entertainment"];

const meta: Meta<typeof Menu> = {
    title: "Components/Universal/Selections, Dropdown, & Menu/Menu",
    component: Menu,
    args: {
        size: "sm",
        type: "single",
        side: "bottom",
        align: "start",
        modal: false,
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        type: {control: "select", options: ["single", "checkbox", "radio"]},
        side: {control: "select", options: ["top", "bottom", "left", "right"]},
        align: {control: "select", options: ["start", "center", "end"]},
        modal: {control: "boolean"},
        trigger: {control: false},
        onOpenChange: {control: false},
    },
    render: (args) => (
        <Menu {...args} trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Markets</Button>}>
            <MenuItem onSelect={() => console.log("open")}>Open Markets</MenuItem>
            <MenuItem onSelect={() => console.log("closed")}>Closed Markets</MenuItem>
            <MenuItem onSelect={() => console.log("live")}>Live Markets</MenuItem>
            <MenuItem disabled>Settled Markets</MenuItem>
        </Menu>
    ),
};

export default meta;

type Story = StoryObj<typeof Menu>;

/** A Base UI Menu: plain action items fire `onSelect` and close the menu. */
export const Playground: Story = {};

function CheckboxExample() {
    const [picked, setPicked] = useState<string[]>(["Open Markets"]);
    const toggle = (name: string) => (on: boolean) => setPicked((prev) => (on ? [...prev, name] : prev.filter((p) => p !== name)));
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Menu type="checkbox" trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Filter</Button>}>
                {MARKETS.slice(0, 4).map((name) => (
                    <MenuItem key={name} selected={picked.includes(name)} onSelectedChange={toggle(name)}>
                        {name}
                    </MenuItem>
                ))}
            </Menu>
            <span className="body-lg text-text-secondary">picked: {picked.join(", ") || "—"}</span>
        </div>
    );
}

/** `type="checkbox"` items are Base UI `Menu.CheckboxItem`s: the menu stays open while you toggle them. */
export const CheckboxItems: Story = {
    render: () => <CheckboxExample />,
};

function RadioExample() {
    const [sort, setSort] = useState("volume");
    return (
        <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
            <Menu trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>Sort</Button>}>
                <MenuItemGroup type="radio" value={sort} onValueChange={setSort}>
                    <MenuItem value="volume">Volume</MenuItem>
                    <MenuItem value="newest">Newest</MenuItem>
                    <MenuItem value="closing">Closing soon</MenuItem>
                </MenuItemGroup>
            </Menu>
            <span className="body-lg text-text-secondary">sort: {sort}</span>
        </div>
    );
}

/** A `MenuItemGroup` inside a Menu becomes a Base UI `Menu.RadioGroup`. `type="single"` shows a trailing check instead. */
export const RadioGroup: Story = {
    render: () => <RadioExample />,
};

export const IconTrigger: Story = {
    render: (args) => (
        <Menu {...args} trigger={<IconButton hierarchy="tertiary" icon={DotsThreeIcon} aria-label="More Actions" tooltip={false} />}>
            <MenuItem onSelect={() => console.log("rename")}>Rename</MenuItem>
            <MenuItem onSelect={() => console.log("duplicate")}>Duplicate</MenuItem>
            <MenuItem onSelect={() => console.log("archive")}>Archive</MenuItem>
        </Menu>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "flex", gap: 16, flexWrap: "wrap"}}>
            {SIZES.map((size) => (
                <Menu key={size} {...args} size={size} trigger={<Button hierarchy="secondary" trailingIcon={CaretDownIcon}>{size}</Button>}>
                    {MARKETS.slice(0, 4).map((name) => (
                        <MenuItem key={name}>{name}</MenuItem>
                    ))}
                </Menu>
            ))}
        </div>
    ),
};

/** The Figma Menu frame: the surface inline with its search bar and checkbox rows. Typing filters the rows. */
export const Surface: StoryObj<typeof MenuSurface> = {
    render: () => (
        <MenuSurface size="sm" search="Search markets...">
            {MARKETS.map((name) => (
                <MenuItem key={name}>{name}</MenuItem>
            ))}
        </MenuSurface>
    ),
};

/** The surface at every size, exactly as drawn in Figma. */
export const Matrix: StoryObj<typeof MenuSurface> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "flex", gap: 40, padding: 24, alignItems: "flex-start", flexWrap: "wrap"}}>
            {SIZES.map((size) => (
                <section key={size}>
                    <h2 className="header-sm-semibold" style={{marginBottom: 12}}>{size}</h2>
                    <MenuSurface size={size} search="Search markets..." searchLabel={`Search markets, ${size}`}>
                        {MARKETS.map((name, i) => (
                            <MenuItem key={name} defaultSelected={i === 2}>
                                {name}
                            </MenuItem>
                        ))}
                    </MenuSurface>
                </section>
            ))}
        </div>
    ),
};
