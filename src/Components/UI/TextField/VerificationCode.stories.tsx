import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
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

/**
 * **Accepted.** The code was right, and the slots say so — one at a time
 * from the left, 100ms apart, so the answer has a shape.
 *
 * Each slot takes the FOCUSED ring (4px `primary-action`) plus a 10 %
 * `primary-action` wash and keeps them, so the right code reads as the cursor
 * running through it and staying lit (Tej, 2026-10-20 — it was a
 * `status-success` fill). FILLED slots have a 2px ring and no wash.
 */
export const Accepted: Story = {
    render: (args) => {
        const Demo = () => {
            const [code, setCode] = useState("")
            const [accepted, setAccepted] = useState(false)
            return (
                <div style={{display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start"}}>
                    <VerificationCode
                        {...args}
                        digits={6}
                        label="Your code"
                        helper={accepted ? "That is the one." : "Type any six digits."}
                        value={code}
                        accepted={accepted}
                        onValueChange={setCode}
                        onComplete={() => setAccepted(true)}
                    />
                    <Button
                        hierarchy="secondary"
                        size="sm"
                        onClick={() => {
                            setAccepted(false)
                            setCode("")
                        }}
                    >
                        Reset
                    </Button>
                </div>
            )
        }
        return <Demo />
    },
}

/**
 * **It fits a phone.** Six slots plus the dash want 603px and a phone has
 * 390, so the slots share what width there is and cap at the 84 the design
 * asks for. Narrow the viewport and watch them shrink rather than leave.
 */
export const Narrow: Story = {
    render: (args) => (
        <div style={{width: 320, border: "1px dashed var(--dd-stroke-neutral-subtle)", padding: 16}}>
            <VerificationCode {...args} digits={6} label="On a 320px card" />
        </div>
    ),
}

/**
 * `revealStep` is the ms between slots lighting once a code is `accepted` —
 * so the answer has a shape instead of arriving all at once.
 *
 * `0` lights them together, and so does a reduced-motion preference: it is
 * the ANSWER that matters, not the sweep. Default is 100.
 *
 * ⚠️ `accepted` is not `disabled`. Disabling drops the slots to 40 % opacity,
 * which dims exactly the moment the screen exists for; `accepted` leaves them
 * lit and simply stops taking input.
 */
export const RevealStep: StoryObj<typeof VerificationCode> = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 32, padding: 24}}>
            {[0, 100, 260].map((step) => (
                <section key={step}>
                    <h2 className="header-sm-semibold" style={{marginBottom: 12}}>
                        revealStep={step}
                        {step === 0 ? " (all at once)" : ""}
                    </h2>
                    <VerificationCode digits={6} value="123456" accepted revealStep={step} />
                </section>
            ))}
        </div>
    ),
}
