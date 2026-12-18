import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment} from 'react';
import {HouseIcon} from '@phosphor-icons/react';
import {expect, within} from 'storybook/test';
import {BreadcrumbItem, Breadcrumbs} from './Breadcrumbs';

const meta: Meta<typeof Breadcrumbs> = {
    title: "Components/Universal/Navigation/Breadcrumbs",
    component: Breadcrumbs,
    args: {size: "sm"},
    argTypes: {size: {control: "inline-radio", options: ["sm", "md"]}},
};

export default meta;

type Story = StoryObj<typeof Breadcrumbs>;

/** Where this page sits: each level a link back up, the current page last. */
export const Playground: Story = {
    render: (args) => (
        <Breadcrumbs {...args}>
            <BreadcrumbItem href="#settings">Settings</BreadcrumbItem>
            <BreadcrumbItem href="#billing">Billing</BreadcrumbItem>
            <BreadcrumbItem>Invoices</BreadcrumbItem>
        </Breadcrumbs>
    ),
};

/** The top level can carry an icon. */
export const WithHome: Story = {
    render: (args) => (
        <Breadcrumbs {...args}>
            <BreadcrumbItem href="#home" icon={<HouseIcon size={args.size === "md" ? 18 : 16} weight="light" />}>Home</BreadcrumbItem>
            <BreadcrumbItem href="#components">Components</BreadcrumbItem>
            <BreadcrumbItem>Buttons</BreadcrumbItem>
        </Breadcrumbs>
    ),
};

/** A long trail wraps rather than cutting a level off. */
export const Long: Story = {
    render: (args) => (
        <div style={{width: 280}}>
            <Breadcrumbs {...args}>
                <BreadcrumbItem href="#fleet">Fleet</BreadcrumbItem>
                <BreadcrumbItem href="#routers">Routers</BreadcrumbItem>
                <BreadcrumbItem href="#boston">Boston</BreadcrumbItem>
                <BreadcrumbItem href="#cj">CJ-4F21A8</BreadcrumbItem>
                <BreadcrumbItem>Connection History</BreadcrumbItem>
            </Breadcrumbs>
        </div>
    ),
};

/** A level with no page of its own is text, not a link. */
export const LevelWithoutPage: Story = {
    render: (args) => (
        <Breadcrumbs {...args}>
            <BreadcrumbItem href="#docs">Docs</BreadcrumbItem>
            <BreadcrumbItem>Guides</BreadcrumbItem>
            <BreadcrumbItem>Installing</BreadcrumbItem>
        </Breadcrumbs>
    ),
};

/** Code-first: until Breadcrumbs has a Figma set, this is its reference. Rest, hover and held, at both sizes. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "max-content max-content", gap: 24, alignItems: "center", justifyItems: "start"}}>
            {(["sm", "md"] as const).map((size) => (
                <Fragment key={size}>
                    <span className="body-xs text-text-tertiary">{size}</span>
                    <Breadcrumbs size={size} aria-label={`Breadcrumb, ${size}`}>
                        <BreadcrumbItem href="#rest">Rest</BreadcrumbItem>
                        <BreadcrumbItem href="#hover" data-hover="">Hover</BreadcrumbItem>
                        <BreadcrumbItem href="#held" data-pressing="">Held</BreadcrumbItem>
                        <BreadcrumbItem>Current</BreadcrumbItem>
                    </Breadcrumbs>
                </Fragment>
            ))}
        </div>
    ),
};

/** The APG pattern: a landmark named Breadcrumb, a list, the current page marked and not a link. */
export const Semantics: Story = {
    ...Playground,
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const nav = canvas.getByRole("navigation", {name: "Breadcrumb"});
        const items = within(nav).getAllByRole("listitem");
        await expect(items).toHaveLength(3);
        await expect(within(nav).getAllByRole("link")).toHaveLength(2);
        await expect(within(nav).getByText("Invoices")).toHaveAttribute("aria-current", "page");
    },
};
