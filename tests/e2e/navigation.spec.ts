import { expect, test } from './fixtures'

test('dropdown menu: Clearing opens the UK page, Escape closes', async ({ page }) => {
  await page.goto('/us')
  const nav = page.getByRole('navigation', { name: 'Main' })
  const admissions = nav.getByRole('button', { name: 'Admissions' })
  await admissions.click()
  await expect(admissions).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(admissions).toHaveAttribute('aria-expanded', 'false')

  await admissions.click()
  await nav.getByRole('link', { name: /Clearing \(results day\)/ }).click()
  await expect(page).toHaveURL(/\/uk\/admissions\/clearing$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Clearing (results day)' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'UK', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('country switch keeps you on the same page, or the closest one', async ({ page }) => {
  await page.goto('/uk/counselling/essays')
  await page.getByRole('link', { name: 'USA', exact: true }).click()
  await expect(page).toHaveURL(/\/us\/counseling\/essays$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Essay & personal statement help')

  await page.goto('/uk/admissions/ucas')
  await page.getByRole('link', { name: 'USA', exact: true }).click()
  await expect(page).toHaveURL(/\/us\/admissions$/)
})

test('wrong-country and wrong-spelling URLs redirect permanently', async ({ request }) => {
  const a = await request.get('/us/admissions/ucas', { maxRedirects: 0 })
  expect(a.status()).toBe(308)
  expect(a.headers().location).toMatch(/\/uk\/admissions\/ucas$/)
  const b = await request.get('/us/counselling', { maxRedirects: 0 })
  expect(b.status()).toBe(308)
  expect(b.headers().location).toMatch(/\/us\/counseling$/)
  expect((await request.get('/de')).status()).toBe(404)
  expect((await request.get('/us/nope')).status()).toBe(404)
})

test('US pages use US spelling; UK pages use UK spelling', async ({ page }) => {
  await page.goto('/us')
  const us = await page.locator('main').innerText()
  expect(us).toContain('counselors who studied in the US')
  expect(us).not.toMatch(/counsell/i)
  await page.goto('/uk')
  expect(await page.locator('main').innerText()).toContain('counsellors who studied in the UK')
})

test('waitlist asks for an email and confirms', async ({ page }) => {
  await page.goto('/us/test-prep/sat-act')
  await page.getByRole('button', { name: 'Tell me when it launches' }).first().click()
  await page.getByRole('button', { name: 'Notify me' }).click()
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
  await page.getByLabel('Your email').fill('student@example.com')
  await page.getByRole('button', { name: 'Notify me' }).click()
  await expect(page.getByText('You are on the list').first()).toBeVisible()
})

test('Germany waitlist on onboarding step 1', async ({ page }) => {
  await page.goto('/get-started')
  await page.getByRole('button', { name: 'Join the waitlist' }).click()
  await page.getByLabel('Your email').fill('student@example.com')
  await page.getByRole('button', { name: 'Notify me' }).click()
  await expect(page.getByText('You are on the list')).toBeVisible()
})

test('login page offers Google and email sign-in', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Email me a sign-in link' })).toBeVisible()
  // In demo mode (no Supabase keys) sign-in is switched off and says so.
  await expect(page.getByText('Sign-in is not switched on yet')).toBeVisible()
})

test('empty dashboard offers onboarding and log in', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { name: 'No plan yet' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('link', { name: 'Log in' })).toBeVisible()
})
