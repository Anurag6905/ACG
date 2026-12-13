import { expect, test } from './fixtures'

test('mobile menu: accordion opens a section and navigates', async ({ page }) => {
  await page.goto('/uk')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.click()
  await expect(page.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true')
  const nav = page.locator('#mobile-nav')
  await nav.getByText('Admissions help').click()
  await nav.getByRole('link', { name: /UK universities \(UCAS\)/ }).click()
  await expect(page).toHaveURL(/\/uk\/admissions\/ucas$/)
  await expect(page.locator('#mobile-nav')).toHaveCount(0)
})

test('no horizontal scroll at phone width', async ({ page }) => {
  for (const path of ['/us', '/uk/admissions', '/get-started', '/privacy']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
})
