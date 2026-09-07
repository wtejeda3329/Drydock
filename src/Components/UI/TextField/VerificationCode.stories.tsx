import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {VerificationCode} from './VerificationCode';

const col = {display: "grid", gap: 32, justifyItems: "start"} as const;

const meta: Meta<typeof VerificationCode> = {
    title: "Components/Universal/Text Fields/Verification Code",
    component: VerificationCode,
    args: {
        label: "Secure code",
        helper: "This is a hint text to help user.",
        size: "md",
        digits: 4,
        disabled: false,
        mask: false,
    },
    argTypes: {
        size: {control: "select", options: ["sm", "md", "lg"]},
        digits: {control: "select", options: [4, 6]},
        disabled: {control: "boolean"},
        mask: {control: "boolean"},
        onValueChange: {control: false},
        onComplete: {control: false},
    },
};

export default meta;

type Story = StoryObj<typeof VerificationCode>;

export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={col}>
            {(["sm", "md", "lg"] as const).map((size) => (
                <VerificationCode key={size} {...args} size={size} label={`Secure code · ${size}`} />
            ))}
        </div>
    ),
};

/** Six digits split 3 – 3 around a dash. */
export const SixDigits: Story = {
    args: {digits: 6},
};

/** Rest · Filled · Disabled · Error. Hover and Focus are live — hover a slot or click into one. */
export const States: Story = {
    render: (args) => (
        <div style={col}>
            <VerificationCode {...args} label="Rest" />
            <VerificationCode {...args} label="Filled" defaultValue="1234" />
            <VerificationCode {...args} label="Partially filled" defaultValue="12" />
            <VerificationCode {...args} label="Disabled" disabled defaultValue="12" />
            <VerificationCode {...args} label="Error" defaultValue="1234" error="That code didn't match. Try again." />
        </div>
    ),
};

/** `mask` hides the digits. */
export const Masked: Story = {
    args: {mask: true, defaultValue: "12"},
};

function ControlledExample() {
    const [value, setValue] = useState("");
    const [done, setDone] = useState<string | null>(null);
    return (
        <div style={col}>
            <VerificationCode label="Secure code" helper="Type or paste 4 digits." value={value} onValueChange={(v) => { setValue(v); setDone(null); }} onComplete={setDone} />
            <span className="body-lg text-text-secondary">value: {JSON.stringify(value)} {done && `· complete: ${done}`}</span>
        </div>
    );
}

/** `value` / `onValueChange` control the code; `onComplete` fires once every slot is filled. */
export const Controlled: Story = {
    render: () => <ControlledExample />,
};

/** The Figma frames: sm / md / lg × 4 / 6 digits. */
export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            {([4, 6] as const).map((digits) => (
                <section key={digits}>
                    <h2 className="header-sm-semibold" style={{marginBottom: 12}}>{digits} digits</h2>
                    <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "grid", gap: 32, justifyItems: "start"}}>
                        {(["sm", "md", "lg"] as const).map((size) => (
                            <VerificationCode key={size} size={size} digits={digits} label="Secure code" helper="This is a hint text to help user." />
                        ))}
                    </div>
                </section>
            ))}
        </div>
    ),
};
