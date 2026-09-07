import type {Meta, StoryObj} from '@storybook/react-vite'
import {CJLights} from './CJLights'

const meta: Meta<typeof CJLights> = {
    title: 'Components/Brand Specific/CJ Lights/Cascade',
    component: CJLights,
    parameters: {
        layout: 'padded',
    },
}

export default meta

type Story = StoryObj<typeof CJLights>

export const Default: Story = {}

export const FullWidth: Story = {
    decorators: [
        (Story) => (
            <div style={{width: '100%'}}>
                <Story />
            </div>
        ),
    ],
}

export const Narrow: Story = {
    decorators: [
        (Story) => (
            <div style={{width: 200}}>
                <Story />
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
