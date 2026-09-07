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
        label: "Transaction in Progress",
        caption: "Please don't close this window until it finishes.",
        spinnerOnly: false,
    },
    argTypes: {
        size: {control: "select", options: SIZES},
        label: {control: "text"},
        caption: {control: "text"},
        srLabel: {control: "text"},
        spinnerOnly: {control: "boolean"},
    },
};

export default meta;

type Story = StoryObj<typeof Loader>;

/** The Figma Loader: spinner, title, caption. On CombJelly the spinner is the CJ Lights strip — switch the brand in the toolbar. */
export const Playground: Story = {};

/** Just the spinner — it takes the current ink, so colour it from the parent. */
export const SpinnerOnly: Story = {
    args: {label: undefined, caption: undefined, srLabel: "Loading"},
};

export const Sizes: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 32}}>
            {SIZES.map((size) => (
                <Loader key={size} {...args} label={undefined} caption={undefined} size={size} srLabel={`Loading (${size})`} />
            ))}
        </div>
    ),
};

export const Colors: Story = {
    render: (args) => (
        <div style={{display: "flex", alignItems: "center", gap: 32}}>
            <Loader {...args} label={undefined} caption={undefined} size="lg" className="text-primary-action" />
            <Loader {...args} label={undefined} caption={undefined} size="lg" className="text-text-secondary" />
            <Loader {...args} label={undefined} caption={undefined} size="lg" className="text-status-error" />
        </div>
    ),
};

/** `spinnerOnly` forces the spinner on every brand — for squares the 39:10 strip would stretch. */
export const ForcedSpinner: Story = {
    args: {spinnerOnly: true, size: "lg", label: undefined, caption: undefined},
};

/** Where loaders live: a loading button, a loading card, a page-level loader with copy. */
export const InContext: Story = {
    render: () => (
        <div style={{display: "grid", gap: 24, width: 400}}>
            <Button loading>Placing trade</Button>
            <Card>
                <CardTitle>Markets</CardTitle>
                <CardBody>
                    <div className="flex items-center gap-xs">
                        <Loader size="sm" srLabel="Loading markets" />
                        <span>Loading markets…</span>
                    </div>
                </CardBody>
            </Card>
            <div className="flex h-[200px] items-center justify-center rounded-md border border-stroke-subtle">
                <Loader size="md" label="Transaction in Progress" caption="Please don't close this window until it finishes." />
            </div>
        </div>
    ),
};

export const Matrix: Story = {
    parameters: {layout: "fullscreen"},
    render: () => (
        <div style={{display: "grid", gap: 40, padding: 24}}>
            <section>
                <h2 className="header-sm-semibold" style={{marginBottom: 12}}>with label and caption (Figma)</h2>
                <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "flex", alignItems: "flex-start", gap: 48}}>
                    <Loader label="Transaction in Progress" caption="Please don't close this window until it finishes." />
                    <Loader label="Transaction in Progress" />
                </div>
            </section>
            <section>
                <h2 className="header-sm-semibold" style={{marginBottom: 12}}>brand loader</h2>
                <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "flex", alignItems: "center", gap: 32}}>
                    {SIZES.map((size) => (
                        <Loader key={size} size={size} srLabel={`Loading (${size})`} />
                    ))}
                </div>
            </section>
            <section>
                <h2 className="header-sm-semibold" style={{marginBottom: 12}}>spinner only</h2>
                <div className="rounded-md border border-stroke-subtle" style={{padding: 16, display: "flex", alignItems: "center", gap: 32}}>
                    {SIZES.map((size) => (
                        <Loader key={size} size={size} spinnerOnly srLabel={`Loading (${size})`} />
                    ))}
                </div>
            </section>
        </div>
    ),
};
