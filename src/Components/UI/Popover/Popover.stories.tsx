import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment} from 'react';
import {FunnelSimpleIcon, ShareNetworkIcon} from '@phosphor-icons/react';
import {expect, userEvent, waitFor, within} from 'storybook/test';
import {Button} from '../Button/Button';
import {IconButton} from '../IconButton/IconButton';
import {Checkbox} from '../Selections/Checkbox';
import {Toggle} from '../Selections/Toggle';
import {TextLink} from '../TextLink/TextLink';
import {Popover, PopoverCard} from './Popover';

const meta: Meta<typeof Popover> = {
    title: "Components/Universal/Popover",
    component: Popover,
    args: {size: "md", generic: false, side: "bottom", align: "start"},
    argTypes: {
        size: {control: "inline-radio", options: ["sm", "md", "lg", "fit"]},
        generic: {control: "boolean"},
        side: {control: "inline-radio", options: ["top", "bottom", "left", "right"]},
        align: {control: "inline-radio", options: ["start", "center", "end"]},
    },
    // Room under the trigger for the panel.
    decorators: [(Story) => <div style={{minHeight: 280}}><Story /></div>],
};

export default meta;

type Story = StoryObj<typeof Popover>;

/** A panel that opens from a control: something to read or a quick thing to do. Escape or a click outside closes it. */
export const Playground: Story = {
    render: (args) => (
        <Popover
            {...args}
            trigger={<Button hierarchy="secondary" size="sm" leadingIcon={ShareNetworkIcon} generic={args.generic}>Share</Button>}
            title="Share This Brand"
            description="Anyone with the link can open it in the Builder."
        >
            <div className="flex gap-xs">
                <Button size="sm" generic={args.generic}>Copy Link</Button>
                <Button size="sm" hierarchy="tertiary" generic={args.generic}>Download</Button>
            </div>
        </Popover>
    ),
};

/** No title: a filter form named by `aria-label`, opened from an icon button. */
export const Filters: Story = {
    render: (args) => (
        <Popover {...args} size="sm" aria-label="Filters" trigger={<IconButton icon={FunnelSimpleIcon} aria-label="Filters" hierarchy="tertiary" circle size="sm" generic={args.generic} />}>
            <span className="body-sm-semibold text-text-primary">Show</span>
            <div className="flex flex-col gap-density-xs">
                <Checkbox defaultChecked generic={args.generic}>Online</Checkbox>
                <Checkbox defaultChecked generic={args.generic}>Offline</Checkbox>
                <Checkbox generic={args.generic}>Updating</Checkbox>
            </div>
            <Toggle label="Only my routers" generic={args.generic} />
        </Popover>
    ),
};

/** An explanation with a link: more than a Tooltip can hold, since a tooltip can't hold a link. */
export const Explanation: Story = {
    render: (args) => (
        <p className="body-md text-text-primary">
            Density changes the space between rows.{" "}
            <Popover {...args} size="sm" title="What Is Density?" trigger={<Button hierarchy="tertiary" size="xs" generic={args.generic}>What&rsquo;s This?</Button>}>
                <p className="body-sm text-text-primary">
                    Tight, normal, and loose re-tune the vertical spacing and line height of every component at once.{" "}
                    <TextLink href="#spacing">Read about spacing</TextLink>
                </p>
            </Popover>
        </p>
    ),
};

/** Opens on hover too, for a preview. A click still opens and keeps it. */
export const OnHover: Story = {
    render: (args) => (
        <Popover {...args} size="sm" openOnHover title="Boston Router" description="Online for 12 days" trigger={<Button hierarchy="tertiary" size="sm" generic={args.generic}>CJ-4F21A8</Button>}>
            <span className="body-sm text-text-secondary">Last seen a minute ago, 42 Mbps down.</span>
        </Popover>
    ),
};

export const Generic: Story = {...Playground, args: {generic: true}};

/** Code-first: until Popover has a Figma set, this is its reference (the panel alone, `PopoverCard`). */
export const Matrix: Story = {
    decorators: [(Story) => <Story />],
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto auto auto", gap: 32, alignItems: "start", justifyItems: "start"}}>
            <span />
            <span className="body-xs text-text-tertiary">Tinted</span>
            <span className="body-xs text-text-tertiary">Generic</span>
            {(["sm", "md", "lg"] as const).map((size) => (
                <Fragment key={size}>
                    <span className="body-xs text-text-tertiary">{size}</span>
                    {[false, true].map((generic) => (
                        <PopoverCard key={String(generic)} size={size} generic={generic} title="Share This Brand" description="Anyone with the link can open it in the Builder.">
                            <div className="flex gap-xs">
                                <Button size="sm" generic={generic}>Copy Link</Button>
                                <Button size="sm" hierarchy="tertiary" generic={generic}>Download</Button>
                            </div>
                        </PopoverCard>
                    ))}
                </Fragment>
            ))}
        </div>
    ),
};

/** A click opens it, focus moves in, it's a dialog named by its title, and Escape hands focus back to the trigger. */
export const OpenAndClose: Story = {
    ...Playground,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const trigger = canvas.getByRole("button", {name: "Share"});
        await userEvent.click(trigger);
        const body = within(canvasElement.ownerDocument.body);
        const dialog = await body.findByRole("dialog", {name: "Share This Brand"});
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await waitFor(() => expect(dialog.contains(canvasElement.ownerDocument.activeElement)).toBe(true));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
        await expect(trigger).toHaveFocus();
    },
};

/** The × closes it too. */
export const CloseButton: Story = {
    ...Playground,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", {name: "Share"}));
        const body = within(canvasElement.ownerDocument.body);
        const dialog = await body.findByRole("dialog", {name: "Share This Brand"});
        await userEvent.click(within(dialog).getByRole("button", {name: "Close"}));
        await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    },
};
