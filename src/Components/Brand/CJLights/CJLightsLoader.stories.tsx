import type {Meta, StoryObj} from '@storybook/react-vite';
import {CJLightsInline} from './CJLightsInline';

const meta: Meta<typeof CJLightsInline> = {
    title: 'Components/Brand Specific/CJ Lights Loader',
    component: CJLightsInline,
    parameters: {
        docs: {
            description: {
                component: 'The inline CJ Lights strip used as the CombJelly loading indicator (Buttons swap their spinner for it on the CombJelly brand). Six pills slide through in a stagger; colored with `currentColor`. Sized by height — the strip is 39:10.',
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof CJLightsInline>;

export const Default: Story = {
    render: () => <CJLightsInline className="text-primary-action" style={{height: 24}} />,
};

export const Sizes: Story = {
    render: () => (
        <div style={{display: 'flex', alignItems: 'center', gap: 32}}>
            {[14, 20, 24, 32, 48].map((h) => <CJLightsInline key={h} className="text-primary-action" style={{height: h}} />)}
        </div>
    ),
};

export const Colors: Story = {
    render: () => (
        <div style={{display: 'flex', alignItems: 'center', gap: 32}}>
            <CJLightsInline className="text-primary-action" style={{height: 24}} />
            <CJLightsInline className="text-text-primary" style={{height: 24}} />
            <CJLightsInline className="text-status-error" style={{height: 24}} />
        </div>
    ),
};
