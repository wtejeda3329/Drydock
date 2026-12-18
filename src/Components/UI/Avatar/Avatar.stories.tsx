import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment} from 'react';
import {RobotIcon} from '@phosphor-icons/react';
import {expect, waitFor, within} from 'storybook/test';
import {Avatar, AvatarGroup} from './Avatar';

const row = {display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap"} as const;
const SIZES = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;

/** A stand-in photo: a soft gradient, so the stories need nothing from the network. */
const PHOTO =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6b26b"/><stop offset="1" stop-color="#6a4c93"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="32" r="14" fill="#fff" fill-opacity=".85"/><path d="M14 80c4-18 16-26 26-26s22 8 26 26z" fill="#fff" fill-opacity=".85"/></svg>',
    );
/** An address that never loads, to show the fallback. */
const BROKEN = "data:image/png;base64,broken";

const meta: Meta<typeof Avatar> = {
    title: "Components/Universal/Avatar",
    component: Avatar,
    args: {name: "Maya Chen", size: "md", generic: false},
    argTypes: {
        size: {control: "select", options: SIZES},
        generic: {control: "boolean"},
        name: {control: "text"},
        src: {control: "text"},
    },
};

export default meta;

type Story = StoryObj<typeof Avatar>;

/** Initials from the name, until there's a picture. */
export const Playground: Story = {};

/** A picture, initials, a glyph of your own, no name to take initials from, and a picture that fails. */
export const Fallbacks: Story = {
    render: (args) => (
        <div style={row}>
            <Avatar {...args} src={PHOTO} />
            <Avatar {...args} />
            <Avatar {...args} name="Fleet Bot" icon={<RobotIcon size={24} weight="light" />} />
            <Avatar {...args} name="" aria-label="Guest" />
            <Avatar {...args} name="Ana Souza" src={BROKEN} />
        </div>
    ),
};

/** On the control height scale, 24 to 80. */
export const Sizes: Story = {
    render: (args) => (
        <div style={row}>
            {SIZES.map((size) => (
                <Avatar key={size} {...args} size={size} />
            ))}
        </div>
    ),
};

/** Overlapping, each ringed in the page's surface, with a "+N" past `max`. One image to a screen reader. */
export const Group: Story = {
    render: (args) => (
        <div className="flex flex-col gap-density-md">
            <AvatarGroup size={args.size} generic={args.generic} label="Editors" max={4}>
                <Avatar name="Maya Chen" src={PHOTO} />
                <Avatar name="Ana Souza" />
                <Avatar name="Kenji Mori" />
                <Avatar name="Leah Brennan" />
                <Avatar name="Omar Haddad" />
                <Avatar name="Priya Nair" />
            </AvatarGroup>
            <AvatarGroup size="sm" generic={args.generic} label="Viewers">
                <Avatar name="Ana Souza" />
                <Avatar name="Kenji Mori" />
                <Avatar name="Leah Brennan" />
            </AvatarGroup>
        </div>
    ),
};

/** Beside the name: the avatar is decorative there, so the name isn't said twice. */
export const WithName: Story = {
    render: (args) => (
        <div className="flex items-center gap-sm">
            <Avatar {...args} size="sm" decorative />
            <div className="flex flex-col">
                <span className="body-md-medium text-text-primary">Maya Chen</span>
                <span className="body-sm text-text-secondary">Owner</span>
            </div>
        </div>
    ),
};

export const Generic: Story = {...Fallbacks, args: {generic: true}};

/** Code-first: until Avatar has a Figma set, this is its reference. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto repeat(8, auto)", gap: 16, alignItems: "center", justifyItems: "center"}}>
            <span />
            {SIZES.map((size) => (
                <span key={size} className="body-xs text-text-tertiary">{size}</span>
            ))}
            {[false, true].map((generic) => (
                <Fragment key={String(generic)}>
                    {(["photo", "initials", "glyph"] as const).map((kind) => (
                        <Fragment key={kind}>
                            <span className="body-xs text-text-tertiary justify-self-start">{generic ? "generic" : "tinted"} · {kind}</span>
                            {SIZES.map((size) => (
                                <Avatar key={size} size={size} generic={generic} name={kind === "glyph" ? "" : "Maya Chen"} aria-label={kind === "glyph" ? "Guest" : undefined} src={kind === "photo" ? PHOTO : undefined} />
                            ))}
                        </Fragment>
                    ))}
                </Fragment>
            ))}
        </div>
    ),
};

/** A picture that fails shows the initials, and the avatar is named by the person either way. */
export const BrokenPicture: Story = {
    render: () => <Avatar name="Ana Souza" src={BROKEN} />,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const avatar = canvas.getByRole("img", {name: "Ana Souza"});
        await waitFor(() => expect(avatar).toHaveTextContent("AS"));
        await expect(avatar.querySelector("img")).toBeNull();
    },
};
