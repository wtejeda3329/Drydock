import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Checkbox, Radio} from './Checkbox';
import {RadioGroup} from '@base-ui/react/radio-group';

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

/**
 * `Radio` is the same mark, one of many.
 *
 * ⚠️ It MUST sit inside a Base UI `RadioGroup` (or a `MenuItemGroup` for the
 * menu-row version). A lone radio is a checkbox that cannot be unchecked —
 * which is a control with no way back, not a choice.
 */
export const Radios: StoryObj<typeof Radio> = {
    render: () => {
        const [picked, setPicked] = useState("quarterly")
        return (
            <div style={{display: "grid", gap: 12, justifyItems: "start"}}>
                <RadioGroup
                    value={picked}
                    onValueChange={(next) => setPicked(String(next))}
                    style={{display: "grid", gap: 12, justifyItems: "start"}}
                >
                    <Radio value="quarterly">Billed quarterly</Radio>
                    <Radio value="annually">Billed annually</Radio>
                    <Radio value="never" disabled>
                        Never (disabled)
                    </Radio>
                </RadioGroup>
                <span className="body-lg text-text-secondary">picked: {picked}</span>
            </div>
        )
    },
}
