import type {Meta, StoryObj} from '@storybook/react-vite';
import {FishIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {Sheet} from './Sheet';

const meta: Meta<typeof Sheet> = {
    title: "Components/Universal/Modal & Drawer/Sheet",
    component: Sheet,
    args: {
        title: "Request a City",
        description: "Tell us where you need an endpoint and we'll look at putting one there.",
        cancel: {label: "Cancel"},
        confirm: {label: "Send request"},
        icon: FishIcon,
        width: "normal",
        handle: true,
    },
    argTypes: {
        width: {control: "select", options: ["narrow", "normal", "wide"]},
        tint: {control: "inline-radio", options: ["brand", "neutral"]},
        pill: {control: "boolean"},
        handle: {control: "boolean"},
        swipeToDismiss: {control: "boolean"},
        icon: {control: false},
        cancel: {control: false},
        confirm: {control: false},
        trigger: {control: false},
    },
    render: (args) => <Sheet {...args} trigger={<Button hierarchy="secondary">Open it</Button>} />,
};
export default meta;
type Story = StoryObj<typeof Sheet>;

/**
 * **Narrow the window past 768px and open it again.** Above, a modal;
 * below, a bottom sheet you can swipe away — the same card, the same props,
 * the same Base UI Dialog underneath.
 *
 * ⚠️ The breakpoint is read during render, so it never paints at the wrong
 * shape first. On an effect this renders as a modal for a frame and then
 * becomes a sheet, which on a phone is a visible flash of the wrong thing.
 */
export const Playground: Story = {};

/** Neutral, for a workaday panel — the tint follows through to both shells. */
export const Neutral: Story = {args: {tint: "neutral"}};
