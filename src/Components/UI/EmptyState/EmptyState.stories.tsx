import type {Meta, StoryObj} from '@storybook/react-vite';
import {FileTextIcon, MagnifyingGlassIcon, WifiHighIcon} from '@phosphor-icons/react';
import {Button} from '../Button/Button';
import {Card} from '../Card/Card';
import {EmptyState} from './EmptyState';

const meta: Meta<typeof EmptyState> = {
    title: "Components/Universal/Empty State",
    component: EmptyState,
    args: {
        size: "md",
        generic: false,
        title: "No Invoices Yet",
        description: "Invoices show up here once your first month of service ends.",
    },
    argTypes: {
        size: {control: "inline-radio", options: ["sm", "md"]},
        generic: {control: "boolean"},
        title: {control: "text"},
        description: {control: "text"},
    },
    render: (args) => (
        <EmptyState
            {...args}
            icon={<FileTextIcon size={args.size === "sm" ? 24 : 32} weight="light" />}
            actions={<Button size={args.size === "sm" ? "sm" : "md"} generic={args.generic}>Add a Payment Method</Button>}
        />
    ),
};

export default meta;

type Story = StoryObj<typeof EmptyState>;

/** What would be here, why it's empty, and the one thing to do about it. */
export const Playground: Story = {};

/** A search with no results: say what was searched for, and how to widen it. */
export const NoResults: Story = {
    args: {title: "No Matches for “Lisbon”", description: "Try another city, or clear the filters to see every router."},
    render: (args) => (
        <EmptyState
            {...args}
            icon={<MagnifyingGlassIcon size={32} weight="light" />}
            actions={
                <Button size="md" hierarchy="secondary" generic={args.generic}>
                    Clear Filters
                </Button>
            }
        />
    ),
};

/** Small, inside a card or a panel. */
export const InACard: Story = {
    args: {size: "sm", title: "No Routers", description: "Add a router to see its connection here."},
    render: (args) => (
        <div style={{width: 400}}>
            <Card tint={args.generic ? "neutral" : undefined} elevated={!args.generic}>
                <EmptyState
                    {...args}
                    icon={<WifiHighIcon size={24} weight="light" />}
                    actions={
                        <>
                            <Button size="sm" generic={args.generic}>Add a Router</Button>
                            <Button size="sm" hierarchy="tertiary" generic={args.generic}>Learn How</Button>
                        </>
                    }
                />
            </Card>
        </div>
    ),
};

export const Generic: Story = {args: {generic: true}};

/** Code-first: until Empty State has a Figma set, this is its reference. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "repeat(2, 480px)", gap: 32, alignItems: "start"}}>
            {(["md", "sm"] as const).map((size) =>
                [false, true].map((generic) => (
                    <div key={`${size}-${generic}`} className="flex flex-col gap-density-xs">
                        <span className="body-xs text-text-tertiary">{size} · {generic ? "generic" : "tinted"}</span>
                        <EmptyState
                            size={size}
                            generic={generic}
                            headingLevel={3}
                            icon={<FileTextIcon size={size === "sm" ? 24 : 32} weight="light" />}
                            title="No Invoices Yet"
                            description="Invoices show up here once your first month of service ends."
                            actions={<Button size={size === "sm" ? "sm" : "md"} generic={generic}>Add a Payment Method</Button>}
                        />
                    </div>
                )),
            )}
        </div>
    ),
};
