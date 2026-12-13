import { expect, test } from './fixtures'

test('UK parent books a free call and sees the plan on the dashboard', async ({ page }) => {
  await page.goto('/uk')
  await page.getByRole('link', { name: /Get my free plan - 2 minutes/ }).click()
  await expect(page).toHaveURL(/\/get-started\?country=uk/)

  // Step 1: UK is preselected from the page the visitor came from.
  await expect(page.getByRole('button', { name: /United Kingdom/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Parent', exact: true }).click()
  await page.getByRole('button', { name: 'Continue' }).click()

  // Step 2
  await expect(page.getByRole('heading', { name: /When do you start/ })).toBeVisible()
  const cont = page.getByRole('button', { name: 'Continue' })
  await expect(cont).toBeDisabled()
  await page.getByRole('button', { name: 'September 2027' }).click()
  await page.getByRole('button', { name: /Personal statement/ }).click()
  await cont.click()

  // Step 3: demo slots load, shown in the browser's time zone.
  await expect(page.getByText('Demo mode')).toBeVisible()
  const book = page.getByRole('button', { name: 'Book this time' })
  await expect(book).toBeDisabled()
  await page.getByRole('group', { name: 'Day' }).getByRole('button').first().click()
  await page.getByRole('group', { name: /^Time/ }).getByRole('button').first().click()
  await book.click()

  // Step 4: validation errors, then a valid submission.
  await page.getByRole('button', { name: 'Confirm my free call' }).click()
  await expect(page.getByText('Please enter your name.')).toBeVisible()
  await expect(page.getByText('Please enter the student’s name.')).toBeVisible()
  await expect(page.getByText('Please accept the Terms and Privacy Policy to continue.')).toBeVisible()
  await page.getByLabel('Your name (parent)').fill('Priya Shah')
  await page.getByLabel('Email', { exact: true }).fill('priya@example.com')
  await page.getByLabel('Student’s name').fill('Arjun Shah')
  await page.getByRole('checkbox', { name: /I agree to the Terms/ }).check()
  await page.getByRole('button', { name: 'Confirm my free call' }).click()

  await expect(page.getByRole('heading', { name: 'You are booked' })).toBeVisible()
  await expect(page.getByText('This is a demo booking')).toBeVisible()

  // Dashboard
  await page.getByRole('link', { name: 'Go to my dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Hi Priya, here is Arjun’s plan' })).toBeVisible()
  await expect(page.getByText('0 of 4 tasks done')).toBeVisible()
  await page.getByRole('checkbox', { name: /Shortlist 5 courses/ }).check()
  await expect(page.getByText('1 of 4 tasks done')).toBeVisible()
  // Partner offers were left off, so none are shown.
  await expect(page.getByText('Partner offers are off')).toBeVisible()

  // Progress survives a reload.
  await page.reload()
  await expect(page.getByText('1 of 4 tasks done')).toBeVisible()
})

test('under-18 student must give a parent email; the server validates too', async ({ page, request }) => {
  await page.goto('/get-started?country=us')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Fall 2027' }).click()
  await page.getByRole('button', { name: /College list/ }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('group', { name: 'Day' }).getByRole('button').first().click()
  await page.getByRole('group', { name: /^Time/ }).getByRole('button').first().click()
  await page.getByRole('button', { name: 'Book this time' }).click()
  await page.getByLabel('Your name').fill('Sam Lee')
  await page.getByLabel('Email', { exact: true }).fill('sam@example.com')
  await page.getByRole('checkbox', { name: 'I am under 18' }).check()
  await page.getByRole('checkbox', { name: /I agree to the Terms/ }).check()
  await page.getByRole('button', { name: 'Confirm my free call' }).click()
  await expect(page.getByText('Please enter a parent or guardian email.')).toBeVisible()

  const res = await request.post('/api/book', {
    data: { country: 'us', role: 'student', startYear: 'Fall 2027', needs: ['College list'], startsAt: new Date(Date.now() + 86400000).toISOString(), name: 'Sam', email: 'sam@example.com', under18: true, consent: true },
  })
  expect(res.status()).toBe(400)
  expect((await res.json()).error).toMatch(/parent/)
})

test('the draft survives a page reload', async ({ page }) => {
  await page.goto('/get-started?country=uk')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'September 2028' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'September 2028' })).toHaveAttribute('aria-pressed', 'true')
})

test('shared pages keep the spelling of the country you chose', async ({ page }) => {
  await page.goto('/uk')
  await page.goto('/privacy')
  await expect(page.getByRole('contentinfo')).toContainText('Counsellors based in India')
})
