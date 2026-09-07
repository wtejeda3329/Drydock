import type {Meta, StoryObj} from '@storybook/react-vite';
import {Button} from '../Button/Button';
import {Card, CardBody, CardTitle} from '../Card/Card';
import {Loader, type LoaderSize} from './Loader';

const SIZES: LoaderSize[] = ["xs", "sm", "md", "lg", "xl"];

const meta: Meta<typeof Loader> = {
    title: "Components/Universal/Loading",
    component: Loader,
    args: {
        size: "md",
        label: "Loading",
        spinnerOnly: false,
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        label: {control: "text"},
        spinnerOnly: {control: "boolean"},
    },
};

export default meta;

type Story = StoryObj<typeof Loader>;

/** On CombJelly this is the CJ Lights strip; every other brand gets the spinner. Switch the brand in the toolbar. */
export const Playground: Story = {};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 32}}>
            {SIZES.map((size) => (
                <Loader key={size} {...args} size={size} label={`Loading (${size})`} />
            ))}
        </div>
    ),
};

/** The loader takes the current ink — put it in a colored context to tint it. */
export const Colors: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 32}}>
            <Loader {...args} size="lg" className="text-primary-action" />
            <Loader {...args} size="lg" className="text-text-secondary" />
            <Loader {...args} size="lg" className="text-status-error" />
        </div>
    ),
};

/** `spinnerOnly` forces the spinner on every brand — for squares the 39:10 strip would stretch. */
export const SpinnerOnly: Story = {
    args: {spinnerOnly: true, size: "lg"},
};

/** Where loaders live: a loading button, a loading card, a page-level loader. */
export const InContext: Story = {
    render: () => (
        <div style={{display: "grid", gap: 24, width: 400}}>
            <Button loading>Placing trade</Button>
            <Card>
                <CardTitle>Markets</CardTitle>
                <CardBody>
                    <div className="flex items-center gap-xs">
                        <Loader size="sm" label="Loading markets" />
                        <span>Loading markets…</span>
                    </div>
                </CardBody>
            </Card>
            <div className="flex h-[160px] items-center justify-center rounded-md border border-stroke-subtle">
                <Loader size="xl" label="Loading page" className="text-primary-action" />
            </div>
        </div>
    ),
};

export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            <section>
                <h2 className="header-sm-semibold" style={{marginBottom: 12}}>brand loader</h2>
                <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "flex", alignItems: "center", gap: 32}}>
                    {SIZES.map((size) => (
                        <Loader key={size} size={size} label={`Loading (${size})`} />
                    ))}
                </div>
            </section>
            <section>
                <h2 className="header-sm-semibold" style={{marginBottom: 12}}>spinner only</h2>
                <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "flex", alignItems: "center", gap: 32}}>
                    {SIZES.map((size) => (
                        <Loader key={size} size={size} spinnerOnly label={`Loading (${size})`} />
                    ))}
                </div>
            </section>
        </div>
    ),
};
