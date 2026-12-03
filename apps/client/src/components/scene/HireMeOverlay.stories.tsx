import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import HireMeOverlay from './HireMeOverlay'
import { useLevels, LEVEL_COUNT } from '../../stores/useLevels'

/**
 * The contact section as it appears on the landing's final level (DOM overlay over
 * the canvas). The store is forced to the contact level so the overlay renders;
 * the play test asserts contact links remain without inquiry controls.
 */
const meta = {
  title: 'DOM/HireMe/HireMeOverlay',
  component: HireMeOverlay,
  parameters: { layout: 'fullscreen', a11y: { test: 'error' } },
  decorators: [
    (Story) => {
      useLevels.setState({ index: LEVEL_COUNT - 1, phase: 'live', locked: false })
      return <Story />
    },
  ],
} satisfies Meta<typeof HireMeOverlay>

export default meta
type Story = StoryObj<typeof HireMeOverlay>

export const OnContactLevel: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    expect(canvas.getByRole('heading', { name: /^contact$/i })).toBeInTheDocument()
    expect(canvasElement.querySelector('form')).toBeNull()
    expect(canvas.queryByRole('textbox')).not.toBeInTheDocument()
    expect(canvas.queryByRole('button', { name: /send inquiry/i })).not.toBeInTheDocument()
    expect(canvas.getByRole('link', { name: /github/i })).toBeInTheDocument()
    expect(canvas.getByRole('link', { name: /email/i })).toHaveAttribute('href', 'mailto:layerdynamics@proton.me')
  },
}
