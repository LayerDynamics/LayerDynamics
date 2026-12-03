import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within, userEvent } from 'storybook/test'
import LevelIndicator from './LevelIndicator'
import { withLevels } from '../../.storybook/decorators'
import { useLevels } from '../stores/useLevels'

/**
 * Minimal level-progress indicator: the active level's name, an NN / 03 counter,
 * and a dotted rail. Reads the live `useLevels` index (single source of truth).
 * `level` is an interactive control here (drives the store index); withLevels
 * resets it between stories.
 */
type IndicatorArgs = { level: number }

const meta = {
  title: 'Levels/DOM/LevelIndicator',
  component: LevelIndicator,
  decorators: [withLevels],
  parameters: { layout: 'centered', a11y: { test: 'error' } },
  args: { level: 0 },
  argTypes: {
    level: {
      control: 'inline-radio',
      options: [0, 1, 2, 3],
      description: '0 hero · 1 languages · 2 otherWork · 3 hireMe',
    },
  },
  render: (args: IndicatorArgs) => {
    useLevels.setState({ index: args.level })
    return <LevelIndicator />
  },
} satisfies Meta<IndicatorArgs>

export default meta
type Story = StoryObj<IndicatorArgs>

/** First level (hero). */
export const Hero: Story = {
  args: { level: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText(/layer dynamics/i)).toBeInTheDocument()
    expect(canvas.getByText('01 / 04')).toBeInTheDocument()
  },
}

/** Second level (Languages — the logo gallery). */
export const Languages: Story = {
  args: { level: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText(/languages/i)).toBeInTheDocument()
    expect(canvas.getByText('02 / 04')).toBeInTheDocument()
  },
}

/** Third level (Live Demos — the portals). */
export const LiveDemos: Story = {
  args: { level: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('button', { name: 'Go to Live Demos' })).toHaveTextContent('Live Demos')
    expect(canvasElement.querySelector('.level-indicator__name')).toHaveTextContent('Live Demos')
    expect(canvas.getByText('03 / 04')).toBeInTheDocument()
  },
}

/** Contact keeps explicit navigation to earlier sections. */
export const Contact: Story = {
  args: { level: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByText('04 / 04')).toBeInTheDocument()
    expect(canvas.getByRole('button', { name: 'Go to Contact' })).toHaveAttribute('aria-current', 'step')
  },
}

/** Each section is an actual keyboard/touch control backed by the scene store. */
export const Navigate: Story = {
  args: { level: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Go to Live Demos' }))
    expect(useLevels.getState().index).toBe(2)
    expect(canvas.getByText('03 / 04')).toBeInTheDocument()
    expect(canvas.getByRole('button', { name: 'Go to Live Demos' })).toHaveAttribute('aria-current', 'step')
  },
}
