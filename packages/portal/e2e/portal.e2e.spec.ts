import { test, expect, type Page, type FrameLocator, type Locator } from '@playwright/test'

// The ?e2e harness renders one centered portal (demo-static) with no orbit
// controls, so clicking the canvas centre engages it. The debug overlay is the
// readiness signal: it lists the portal and its live-cycle state.

/** Load the harness, engage the portal, and return the live guest frame. */
async function engagePortal(page: Page, touch = false): Promise<FrameLocator> {
  await page.goto('/?e2e')
  const overlay = page.locator('[data-testid="portal-debug-overlay"]')
  // Wait until React has mounted and registered the portal (dormant).
  await expect(overlay).toContainText('demo-static', { timeout: 20_000 })
  // Let the R3F canvas render a frame so the portal mesh is raycastable.
  await page.waitForTimeout(800)
  // Engage: clicking the canvas centre raycasts onto the portal mesh, warming the
  // guest over the real WS lifecycle channel and mounting its iframe.
  if (touch) await page.locator('canvas').tap()
  else await page.locator('canvas').click()
  await expect(overlay).toContainText('live', { timeout: 20_000 })
  await expect(page.locator('iframe')).toBeVisible({ timeout: 20_000 })
  return page.frameLocator('iframe')
}

/** Move a real pointer to a guest control inside the projected iframe.
 * Playwright's iframe locator coordinates omit the iframe's CSS scale in Chrome
 * (the visible guest is ~1/4 its intrinsic size on desktop). Project the guest's
 * local CSS pixels through the iframe's screen rect, as a physical pointer does.
 * This keeps the test on mouse input rather than invoking a DOM click handler. */
async function clickProjectedGuest(page: Page, target: Locator, touch = false): Promise<void> {
  await expect(target).toBeVisible()
  await expect(target).toBeEnabled()
  await target.scrollIntoViewIfNeeded()
  const local = await target.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
  })
  const frame = await page.locator('iframe').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height, vw: el.clientWidth, vh: el.clientHeight }
  })
  const x = frame.x + local.x * frame.w / frame.vw
  const y = frame.y + local.y * frame.h / frame.vh
  if (touch) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
}

test('a registered cross-origin app is interactive in place inside the 3D scene', async ({ page }) => {
  const guest = await engagePortal(page)

  // Real interaction #1: clicking the guest's button increments its own counter.
  await clickProjectedGuest(page, guest.locator('#b'))
  await expect(guest.locator('#n')).toHaveText('1')
  await clickProjectedGuest(page, guest.locator('#b'))
  await expect(guest.locator('#n')).toHaveText('2')

  // Real interaction #2: typing into the guest's input updates its output.
  await clickProjectedGuest(page, guest.locator('#t'))
  await guest.locator('#t').pressSequentially('hello portal')
  await expect(guest.locator('#out')).toHaveText('hello portal')
})

test('the windowed content is the real app served same-origin (no mock)', async ({ page }) => {
  const guest = await engagePortal(page)
  // The fixture app's real markup is present — proves the full serve/proxy chain.
  await expect(guest.locator('#b')).toContainText('clicks:')
})


test('guest interaction survives a resize to a phone viewport', async ({ page }) => {
  const guest = await engagePortal(page)
  await clickProjectedGuest(page, guest.locator('#b'))
  await expect(guest.locator('#n')).toHaveText('1')

  await page.setViewportSize({ width: 390, height: 844 })
  // Wait for the R3F frame loop to re-project the portal before pointer input.
  await expect.poll(async () => {
    const box = await page.locator('iframe').boundingBox()
    return box ? Math.abs(box.x + box.width / 2 - 195) : Infinity
  }).toBeLessThan(1)
  await clickProjectedGuest(page, guest.locator('#b'))
  await expect(guest.locator('#n')).toHaveText('2')
  await clickProjectedGuest(page, guest.locator('#t'))
  await guest.locator('#t').pressSequentially('phone input')
  await expect(guest.locator('#out')).toHaveText('phone input')
})


test.describe('phone touch input', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('tapping the projected guest activates controls and accepts typing', async ({ page }) => {
    const guest = await engagePortal(page, true)
    await clickProjectedGuest(page, guest.locator('#b'), true)
    await expect(guest.locator('#n')).toHaveText('1')
    await clickProjectedGuest(page, guest.locator('#b'), true)
    await expect(guest.locator('#n')).toHaveText('2')
    await clickProjectedGuest(page, guest.locator('#t'), true)
    await guest.locator('#t').pressSequentially('touch input')
    await expect(guest.locator('#out')).toHaveText('touch input')
  })
})
