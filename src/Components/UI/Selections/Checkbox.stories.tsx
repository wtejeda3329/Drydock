import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Checkbox} from './Checkbox';

const meta: Meta<typeof Checkbox> = {
    title: "Components/Universal/Selections/Checkbox",
    component: Checkbox,
    args: {children: "I accept the Terms and Conditions", size: "md"},
    argTypes: {
        size: {control: "select", options: ["sm", "md", "lg", "display"]},
        disabled: {control: "boolean"},
    },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

/**
 * A standalone checkbox and its label.
 *
 * ⚠️ It is NOT a `MenuItem`, and the difference is why it exists. A MenuItem
 * is a full-bleed ROW — it fills its container, carries a hover wash and a
 * selected wash, and rounds to a pill. Right inside a menu, where the row is
 * the hit target and the wash is the highlight; wrong on a form, where a
 * checkbox sitting in a tinted pill reads as a selected menu option rather
 * than a box somebody ticked (Tej, 2026-09-24).
 *
 * Same mark, none of the row: it hugs its content, the label is the hit
 * target, and hover only moves the ink.
 */
export const Playground: Story = {
    render: (args) => {
        const Demo = () => {
            const [on, setOn] = useState(false)
            return <Checkbox {...args} checked={on} onCheckedChange={setOn} />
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
                    <Checkbox checked={terms} onCheckedChange={setTerms} size="md">
                        I accept the Terms and Conditions, including that the routers are rented.
                    </Checkbox>
                    <Checkbox checked={mail} onCheckedChange={setMail} size="md">
                        Tell me when new cities open. Optional, and one click to stop.
                    </Checkbox>
                </div>
            )
        }
        return <Demo />
    },
};
