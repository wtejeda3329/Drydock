import type {Meta, StoryObj} from '@storybook/react-vite';
import {Fragment} from 'react';
import {expect, userEvent, within} from 'storybook/test';
import {Pagination, paginationItems} from './Pagination';

const meta: Meta<typeof Pagination> = {
    title: "Components/Universal/Navigation/Pagination",
    component: Pagination,
    args: {count: 20, defaultPage: 5, size: "sm", generic: false, compact: false, siblings: 1, boundaries: 1},
    argTypes: {
        size: {control: "inline-radio", options: ["xs", "sm", "md"]},
        generic: {control: "boolean"},
        compact: {control: "boolean"},
        count: {control: {type: "number", min: 1}},
        siblings: {control: {type: "number", min: 0, max: 3}},
        boundaries: {control: {type: "number", min: 0, max: 3}},
    },
};

export default meta;

type Story = StoryObj<typeof Pagination>;

/** A page at a time. The row keeps its width as you page through it, so Next stays under the pointer. */
export const Playground: Story = {};

/** Few enough pages to show them all. */
export const FewPages: Story = {args: {count: 5, defaultPage: 2}};

/** Each page a link to its own address: shareable, and a router can take it. */
export const AsLinks: Story = {args: {getHref: (page: number) => `?page=${page}`}};

/** "Page 5 of 20" between the arrows, for a phone. It's said as it changes. */
export const Compact: Story = {args: {compact: true}};

export const Sizes: Story = {
    render: (args) => (
        <div className="flex flex-col gap-density-md">
            {(["xs", "sm", "md"] as const).map((size) => (
                <Pagination key={size} {...args} size={size} aria-label={`Pagination, ${size}`} />
            ))}
        </div>
    ),
};

export const Generic: Story = {args: {generic: true}};

/** Code-first: until Pagination has a Figma set, this is its reference. */
export const Matrix: Story = {
    render: () => (
        <div style={{display: "grid", gridTemplateColumns: "auto auto auto", gap: 24, alignItems: "center", justifyItems: "start"}}>
            <span />
            <span className="body-xs text-text-tertiary">Tinted</span>
            <span className="body-xs text-text-tertiary">Generic</span>
            {([["first page", 1], ["middle", 10], ["last page", 20]] as const).map(([name, page]) => (
                <Fragment key={name}>
                    <span className="body-xs text-text-tertiary">{name}</span>
                    {[false, true].map((generic) => (
                        <Pagination key={String(generic)} count={20} defaultPage={page} generic={generic} aria-label={`Pagination, ${name}, ${generic ? "generic" : "tinted"}`} />
                    ))}
                </Fragment>
            ))}
            <span className="body-xs text-text-tertiary">compact</span>
            {[false, true].map((generic) => (
                <Pagination key={String(generic)} count={20} defaultPage={10} compact generic={generic} aria-label={`Pagination, compact, ${generic ? "generic" : "tinted"}`} />
            ))}
        </div>
    ),
};

/** Next moves the current page; Previous is disabled on the first page but keeps its place in the tab order. */
export const Paging: Story = {
    args: {count: 20, defaultPage: 1},
    play: async ({canvasElement}) => {
        const canvas = within(canvasElement);
        const previous = canvas.getByRole("button", {name: "Previous Page"});
        await expect(previous).toHaveAttribute("aria-disabled", "true");
        await expect(canvas.getByRole("button", {name: "Page 1"})).toHaveAttribute("aria-current", "page");
        // Every slot on screen, the "…" gaps (hidden from a screen reader) included.
        const slots = canvasElement.querySelectorAll("li").length;
        await userEvent.click(canvas.getByRole("button", {name: "Next Page"}));
        await expect(canvas.getByRole("button", {name: "Page 2"})).toHaveAttribute("aria-current", "page");
        await userEvent.click(canvas.getByRole("button", {name: "Page 5"}));
        await expect(canvas.getByRole("button", {name: "Page 5"})).toHaveAttribute("aria-current", "page");
        // The row never changes its number of slots as the page moves.
        await expect(canvasElement.querySelectorAll("li")).toHaveLength(slots);
        await expect(canvas.getByRole("button", {name: "Previous Page"})).not.toHaveAttribute("aria-disabled", "true");
    },
};

/** The slots, as numbers: always seven with the defaults, once there are seven pages or more. */
export const Slots: Story = {
    render: () => (
        <pre className="body-sm text-text-primary">
            {[1, 2, 3, 4, 5, 10, 16, 17, 18, 19, 20].map((page) => `page ${page}: ${paginationItems(page, 20).join(" ")}`).join("\n")}
        </pre>
    ),
    play: async () => {
        for (let page = 1; page <= 20; page++) await expect(paginationItems(page, 20)).toHaveLength(7);
        await expect(paginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
        await expect(paginationItems(10, 20)).toEqual([1, "start-gap", 9, 10, 11, "end-gap", 20]);
    },
};
