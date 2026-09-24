import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Checkbox} from './Checkbox';

const meta: Meta<typeof Checkbox> = {
    title: "Components/Universal/Selections/Checkbox",
    component: Checkbox,
    args: {children: "I accept the Terms and Conditions", size: "md"},
    argTypes: {
        size: {control: "select", options: ["sm", "md", "lg", "display"]},
        pill: {control: "boolean"},
        destructive: {control: "boolean"},
        disabled: {control: "boolean"},
    },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

/**
 * A standalone checkbox row. This is `MenuItem type="checkbox"` under a name
 * you can find — the component existed all along, but it was named for menus
 * and lived in `Selections`, so a product searching the exports for
 * "Checkbox" found nothing and built its own (Tej caught it, 2026-09-23).
 *
 * Reach for `MenuItem` directly when the row is INSIDE a menu, where the
 * host owns its size, type and focus.
 */
export const Playground: Story = {
    render: (args) => {
        const Demo = () => {
            const [on, setOn] = useState(false)
            return <Checkbox {...args} selected={on} onSelectedChange={setOn} />
        }
        return <Demo />
    },
};

/** A gate in a form: the thing somebody must tick before the button means anything. */
export const InAForm: Story = {
    render: () => {
        const Demo = () => {
            const [terms, setTerms] = useState(false)
            const [mail, setMail] = useState(false)
            return (
                <div className="flex flex-col gap-2xs" style={{maxWidth: 520}}>
                    <Checkbox selected={terms} onSelectedChange={setTerms} size="md">
                        I accept the Terms and Conditions, including that the routers are rented.
                    </Checkbox>
                    <Checkbox selected={mail} onSelectedChange={setMail} size="md">
                        Tell me when new cities open. Optional, and one click to stop.
                    </Checkbox>
                </div>
            )
        }
        return <Demo />
    },
};
