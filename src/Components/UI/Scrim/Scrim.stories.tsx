import type {Meta, StoryObj} from "@storybook/react-vite";
import {CompassIcon, MapPinIcon, SparkleIcon} from "@phosphor-icons/react";
import {Button} from "../Button/Button";
import {Card} from "../Card/Card";
import {Chip} from "../Chip/Chip";
import {Modal, ModalCard} from "../Modal/Modal";
import {Scrim, type ScrimWeight} from "./Scrim";

const meta: Meta<typeof Scrim> = {
    title: "Components/Universal/Scrim",
    component: Scrim,
    parameters: {layout: "fullscreen"},
    args: {weight: "medium"},
    argTypes: {
        weight: {control: "inline-radio", options: ["light", "medium", "heavy"]},
    },
};
export default meta;

type Story = StoryObj<typeof Scrim>;

/** A busy page to put the scrim over: headings, body copy, chips, buttons and solid colour, so the dim and the blur both show. */
const TestPage = () => (
    <div className="flex flex-col gap-density-2xl px-4xl py-density-3xl">
        <div className="flex flex-col gap-density-xs">
            <h2 className="display-md-bold text-text-primary">Behind the Scrim</h2>
            <p className="body-2xl text-text-secondary">
                Everything here sits under the overlay. Legible type behind a dialog reads as something you are meant to be
                looking at, so the scrim dims it and blurs it back.
            </p>
        </div>
        <div className="flex flex-wrap gap-xs">
            <Chip leadingIcon={MapPinIcon}>Lisbon</Chip>
            <Chip leadingIcon={CompassIcon}>Explore</Chip>
            <Chip leadingIcon={SparkleIcon}>New</Chip>
            <Button hierarchy="primary">Primary</Button>
            <Button hierarchy="secondary">Secondary</Button>
        </div>
        <div className="grid grid-cols-3 gap-lg">
            {["primary", "secondary", "tertiary"].map((tone) => (
                <Card key={tone}>
                    <div
                        className={
                            tone === "primary" ? "h-24 rounded-sm bg-primary-action" : tone === "secondary" ? "h-24 rounded-sm bg-secondary-action" : "h-24 rounded-sm bg-tertiary-action"
                        }
                    />
                    <h3 className="header-sm-semibold text-text-primary">Card Title</h3>
                    <p className="body-lg text-text-secondary">A line of body copy to read through the blur.</p>
                </Card>
            ))}
        </div>
    </div>
);

/** The test page, the scrim at one weight, and a modal panel on top — the arrangement a real dialog makes. */
const Stage = ({weight, label}: {weight?: ScrimWeight; label?: string}) => (
    <div className="relative min-h-[640px] overflow-hidden bg-surface-elevation-0">
        <TestPage />
        <Scrim contained weight={weight} />
        <div className="absolute inset-0 flex items-center justify-center px-xl">
            <ModalCard
                overlay
                title={label ?? "Modal Title"}
                description="The panel floats above the scrim. Compare how much of the page still comes through."
                cancel={{label: "Cancel"}}
                confirm={{label: "Confirm"}}
            />
        </div>
    </div>
);

/** Pick a weight. */
export const Playground: Story = {
    render: ({weight}) => <Stage weight={weight ?? undefined} />,
};

/** Light: the least dim, the most blur (24px). */
export const Light: Story = {render: () => <Stage weight="light" label="Light Scrim" />};

/** Medium: the default for every Drydock dialog (16px blur). */
export const Medium: Story = {render: () => <Stage weight="medium" label="Medium Scrim" />};

/** Heavy: the most dim, the least blur (8px). */
export const Heavy: Story = {render: () => <Stage weight="heavy" label="Heavy Scrim" />};

/** The real `Modal`, opened over the page, with its `scrim` prop set from the control. */
export const InAModal: Story = {
    name: "In a Modal",
    render: ({weight}) => (
        <div className="relative min-h-[640px] bg-surface-elevation-0">
            <TestPage />
            <div className="px-4xl">
                <Modal
                    trigger={<Button hierarchy="primary">Open Modal</Button>}
                    scrim={weight ?? undefined}
                    title="Modal Title"
                    description="Close it with the ×, Cancel, Escape or a click on the scrim."
                    cancel={{label: "Cancel"}}
                    confirm={{label: "Confirm"}}
                />
            </div>
        </div>
    ),
};
