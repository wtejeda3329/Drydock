import type {Meta, StoryObj} from '@storybook/react-vite'
import {CJLightsInteractive} from './CJLightsInteractive'

const meta: Meta<typeof CJLightsInteractive> = {
    title: 'Components/Brand Specific/CJ Lights/Interactive',
    component: CJLightsInteractive,
    parameters: {
        layout: 'padded',
    },
}

export default meta

type Story = StoryObj<typeof CJLightsInteractive>

export const Default: Story = {}

export const AsDivider: Story = {
    decorators: [
        (Story) => (
            <div style={{display: 'flex', flexDirection: 'column', gap: 32, alignItems: 'center'}}>
                <p style={{opacity: 0.6, fontSize: 14}}>Content above</p>
                <div style={{width: '100%'}}>
                    <Story />
                </div>
                <p style={{opacity: 0.6, fontSize: 14}}>Content below</p>
            </div>
        ),
    ],
}

export const OnDark: Story = {
    decorators: [
        (Story) => (
            <div style={{
                backgroundColor: '#0B0C0E',
                padding: 48,
                borderRadius: 12,
            }}>
                <Story />
            </div>
        ),
    ],
}
