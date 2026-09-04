import type {Meta, StoryObj} from '@storybook/react-vite';
import {ArrowRightIcon, PlusIcon, TrashIcon} from '@phosphor-icons/react';
import {Button} from './Button';

const meta: Meta<typeof Button> = {
    title: "Components/UI/Button",
    component: Button,
    args: {
        children: "Button",
    },
    argTypes: {
        hierarchy: {
            control: "select",
            options: ["primary", "secondary", "tertiary", "textOnly"],
        },
        size: {
            control: "select",
            options: ["xl", "lg", "md", "sm"],
        },
        pill: {control: "boolean"},
        fullWidth: {control: "boolean"},
        destructive: {control: "boolean"},
        iconOnly: {control: "boolean"},
        loading: {control: "boolean"},
    },
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

export const Primary: Story = {
    args: {hierarchy: "primary"},
};

export const Secondary: Story = {
    args: {hierarchy: "secondary"},
};

export const Tertiary: Story = {
    args: {hierarchy: "tertiary"},
};

export const TextOnly: Story = {
    args: {hierarchy: "textOnly"},
};

export const Destructive: Story = {
    args: {destructive: true},
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
            <Button {...args} hierarchy="textOnly">Text Only</Button>
        </div>
    ),
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Button {...args} size="xl">Extra Large</Button>
            <Button {...args} size="lg">Large</Button>
            <Button {...args} size="md">Medium</Button>
            <Button {...args} size="sm">Small</Button>
        </div>
    ),
};

export const Pill: Story = {
    args: {pill: true},
};

export const FullWidth: Story = {
    args: {fullWidth: true},
};

export const Focused: Story = {
    args: {
        className: "outline-2 outline-offset-2 outline-primary-action",
    },
};

export const LeadingIcon: Story = {
    args: {leadingIcon: PlusIcon, children: "Create"},
};

export const TrailingIcon: Story = {
    args: {trailingIcon: ArrowRightIcon, children: "Continue"},
};

export const BothIcons: Story = {
    args: {leadingIcon: TrashIcon, trailingIcon: ArrowRightIcon, children: "Delete", destructive: true},
};

export const IconOnly: Story = {
    args: {leadingIcon: PlusIcon, iconOnly: true, "aria-label": "Add item"},
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Button {...args} size="xl" />
            <Button {...args} size="lg" />
            <Button {...args} size="md" />
            <Button {...args} size="sm" />
        </div>
    ),
};

export const Loading: Story = {
    args: {loading: true},
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Button {...args} hierarchy="primary">Saving</Button>
            <Button {...args} hierarchy="secondary">Saving</Button>
            <Button {...args} hierarchy="tertiary">Saving</Button>
        </div>
    ),
};

export const Disabled: Story = {
    args: {disabled: true},
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 12}}>
            <Button {...args} hierarchy="primary">Primary</Button>
            <Button {...args} hierarchy="secondary">Secondary</Button>
            <Button {...args} hierarchy="tertiary">Tertiary</Button>
        </div>
    ),
};
