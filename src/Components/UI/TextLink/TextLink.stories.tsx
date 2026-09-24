import type {Meta, StoryObj} from '@storybook/react-vite';
import {TextLink} from './TextLink';

const meta: Meta<typeof TextLink> = {
    title: "Components/Universal/Text Fields/Text Link",
    component: TextLink,
    args: {href: "#", children: "somewhere else", newTab: false},
    argTypes: {newTab: {control: "boolean"}, render: {control: false}},
    render: (args) => (
        <p className="body-lg text-text-secondary" style={{maxWidth: 460}}>
            A link inside a run of prose is not a button and not a nav item — it is what a sentence
            does when it points <TextLink {...args} />, and it should read as an aside you may
            follow rather than as something shouting for a click.
        </p>
    ),
};
export default meta;
type Story = StoryObj<typeof TextLink>;

/** Dotted at rest, solid on hover — the affordance sharpens when you aim at it. */
export const Playground: Story = {};

/**
 * **`newTab`** draws the mark that says so, and sets `rel="noopener"`.
 *
 * ⚠️ The mark is bound to the last word with a NON-BREAKING SPACE, so it can
 * never wrap onto a line by itself. An arrow alone on a new line reads as a
 * rendering fault. Narrow the viewport and it stays attached.
 */
export const NewTab: Story = {
    args: {newTab: true, children: "the handbook", href: "https://example.com"},
};

/** In a paragraph, at the width prose actually runs. */
export const InProse: Story = {
    render: () => (
        <div className="body-lg flex flex-col gap-density-md text-text-secondary" style={{maxWidth: 520}}>
            <p>
                Your routers are rented, which is why they come back at the end — the full terms are
                in <TextLink href="#terms">the agreement</TextLink>, and the short version is on{" "}
                <TextLink href="#pricing">the pricing page</TextLink>.
            </p>
            <p>
                If something is wrong with the hardware,{" "}
                <TextLink href="https://example.com" newTab>
                    open a ticket
                </TextLink>{" "}
                and we will pick it up.
            </p>
        </div>
    ),
};
