import { expect, test } from '@playwright/test'

test('Darwin uses the site navigation before Use Cases and keeps the header while scrolling', async ({
  page,
  isMobile
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('/pricing')
  await page.getByRole('button', { name: 'Reject non-essential', exact: true }).click()
  const header = page.locator('header[data-nav]')
  const menu = isMobile
    ? header.getByRole('dialog', { name: 'Mobile navigation' })
    : header.locator('nav')
  if (isMobile) await header.getByRole('button', { name: 'Open menu' }).click()
  const darwin = menu.locator('a[href="/darwin"]')
  await expect(darwin).toHaveText('Darwin')
  const links = await menu
    .locator('a[href="/open-science"], a[href="/darwin"], a[href="/open-science/use-cases"]')
    .evaluateAll((items) => items.map((link) => link.getAttribute('href')))
  expect(links).toEqual(['/open-science', '/darwin', '/open-science/use-cases'])
  await darwin.click()
  await expect(page).toHaveURL(/\/darwin$/)
  await expect(page).toHaveTitle('Darwin — Intelligence taking shape')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://aipoch.com/darwin'
  )
  await expect(header).toHaveAttribute('data-nav-menu', 'closed')
  await expect(header.locator('nav a[aria-current="page"]')).toHaveAttribute('href', '/darwin')
  await expect(page.locator('main h1')).toHaveText('Intelligence takes shape.')
  await expect(page.locator('main :is(nav, header, iframe, table, #performance)')).toHaveCount(0)
  await expect(page.locator('footer')).toHaveCount(1)
  const cue = page.getByRole('button', { name: 'Scroll to explore' })
  await expect(cue).toBeInViewport()
  await cue.click()
  await expect(page.getByText('The making', { exact: true }).locator('..')).toHaveCSS(
    'opacity',
    '1'
  )
  await cue.click()
  await expect(page.locator('img[src="/darwin/bust.png"]')).toHaveCSS('opacity', '1')
  await expect(page.getByText('An AI model for scientific discovery.').locator('..')).toHaveCSS(
    'opacity',
    '1'
  )
  await cue.click()
  await expect(page.locator('#about-title')).toBeInViewport()
  await expect(header).toBeInViewport()
  await expect(header).toHaveAttribute('data-nav-scrolled', 'true')
  await expect(page.locator('#about-darwin article svg')).toHaveCount(4)
  await expect(page.locator('#capabilities article svg')).toHaveCount(4)
  await expect(page.locator('#availability a[href="/open-science"]')).toBeVisible()
  await expect(
    page.locator('#availability a[href="https://github.com/aipoch/open-science"]')
  ).toBeVisible()
})

test('the illustrative workflow updates with keyboard and pointer input under reduced motion', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/darwin')
  await page.getByRole('button', { name: 'Reject non-essential', exact: true }).click()
  const point = page.getByRole('slider', { name: 'Observation 4', exact: true })
  await point.scrollIntoViewIfNeeded()
  const plot = page.getByRole('img', {
    name: 'A simulated concentration field computed from the model'
  })
  const surface = plot.locator('g path').first()
  const before = await surface.getAttribute('d')
  const y = Number(await point.getAttribute('aria-valuenow'))
  await point.press('ArrowDown')
  await expect(point).toHaveAttribute('aria-valuenow', (y - 0.02).toFixed(2))
  await expect(surface).not.toHaveAttribute('d', before ?? '')
  const handle = await point.boundingBox()
  if (!handle) throw new Error('Observation point is missing')
  const cx = handle.x + handle.width / 2
  const cy = handle.y + handle.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx, cy + 30, { steps: 4 })
  await page.mouse.up()
  expect(Number(await point.getAttribute('aria-valuenow'))).toBeLessThan(y - 0.05)
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
