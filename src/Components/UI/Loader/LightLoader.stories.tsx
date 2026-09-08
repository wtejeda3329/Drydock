import type {Meta, StoryObj} from '@storybook/react-vite';
import {LightLoader, LightLoaderInteractive, LightLoaderStatic, LightLoaderWave} from './LightLoader';

const meta: Meta<typeof LightLoader> = {
    title: "Components/Universal/Loading/Light Loader",
    component: LightLoader,
    parameters: {layout: "padded"},
    argTypes: {className: {control: false}, style: {control: false}},
};

export default meta;

type Story = StoryObj<typeof LightLoader>;

/** The CJ Lights strip on brand tokens — switch the brand in the toolbar to see it retint. */
export const Cascade: Story = {
    render: () => <LightLoader className="w-[520px] max-w-full" />,
};

export const Wave: Story = {
    render: () => <LightLoaderWave className="w-full" />,
};

export const Interactive: Story = {
    render: () => <LightLoaderInteractive className="w-full" />,
};

export const Static: Story = {
    render: () => <LightLoaderStatic className="w-full" />,
};

/** The token order behind the 18 pills. */
export const Palette: Story = {
    render: () => (
        <div className="body-lg text-text-secondary" style={{display: "grid", gap: 4}}>
            <span>1–3 primary action (hover · action · accent)</span>
            <span>4–6 secondary action (hover · action · accent)</span>
            <span>7–9 tertiary action (hover · action · accent)</span>
            <span>10–12 splash-1 · 13–15 splash-2 · 16–18 splash-3 (100 / 80 / 60 %)</span>
        </div>
    ),
};
