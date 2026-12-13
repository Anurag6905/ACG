import { expect, test } from './fixtures'

test('country homepages have canonical and hreflang links', async ({ page }) => {
  await page.goto('/uk')
  await expect(page).toHaveTitle(/UCAS/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.com/uk')
  await expect(page.locator('link[rel="alternate"][hreflang="en-US"]')).toHaveAttribute('href', 'https://example.com/us')
  await expect(page.locator('link[rel="alternate"][hreflang="en-GB"]')).toHaveAttribute('href', 'https://example.com/uk')
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://example.com')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /£399/)
})

test('shared item pages link both versions; single-country pages do not', async ({ page }) => {
  await page.goto('/us/counseling/essays')
  await expect(page.locator('link[rel="alternate"][hreflang="en-GB"]')).toHaveAttribute('href', 'https://example.com/uk/counselling/essays')
  await page.goto('/uk/admissions/clearing')
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://example.com/uk/admissions/clearing')
})

test('pages are server-rendered with content and structured data', async ({ request }) => {
  const html = await (await request.get('/us/admissions/us-colleges')).text()
  expect(html).toContain('<h1')
  expect(html).toContain('Common App')
  expect(html).toContain('"@type":"BreadcrumbList"')
  expect(html).toContain('"@type":"Service"')
})

test('private pages are noindex', async ({ page }) => {
  for (const path of ['/get-started', '/dashboard', '/login']) {
    await page.goto(path)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  }
})

test('sitemap lists every country page with alternates; robots points to it', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain('<loc>https://example.com/uk/admissions/clearing</loc>')
  expect(xml).toContain('<loc>https://example.com/us/counseling</loc>')
  expect(xml).toContain('hreflang="en-GB"')
  expect(xml).not.toContain('/us/admissions/clearing')
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Sitemap: https://example.com/sitemap.xml')
  expect(robots).toContain('Disallow: /dashboard')
})

test('policy pages exist and are linked from the footer', async ({ page }) => {
  await page.goto('/us')
  const footer = page.getByRole('contentinfo')
  for (const name of ['Privacy & GDPR', 'Refund policy', 'Partner disclosure', 'Terms of service']) {
    await footer.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
  }
})
