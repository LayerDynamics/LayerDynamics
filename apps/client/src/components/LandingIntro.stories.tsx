import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import LandingIntro from './LandingIntro'
import { withLevels } from '../../.storybook/decorators'

const meta = {
  title: 'Levels/DOM/LandingIntro',
  component: LandingIntro,
  decorators: [withLevels],
  parameters: { layout: 'fullscreen', a11y: { test: 'error' } },
} satisfies Meta<typeof LandingIntro>
export default meta
type Story = StoryObj<typeof LandingIntro>
export const Hero: Story = {
  parameters: { levels: { index: 0 } },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('Ryan O’Boyle')).toBeInTheDocument()
  },
}
export const Languages: Story = {
  parameters: { levels: { index: 1 } },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('Explore the stack.')).toBeInTheDocument()
  },
}
export const LiveDemos: Story = {
  parameters: { levels: { index: 2 } },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('Live experiments.')).toBeInTheDocument()
  },
}
export const Contact: Story = {
  parameters: { levels: { index: 3 } },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector('.landing-intro')).toBeNull()
  },
}
