import { test, expect } from '@playwright/test'
import { loginAsAdmin, withAcceptedDialogs } from './helpers/auth.js'
import { uniqueSuffix } from './helpers/forms.js'

test.describe.serial('Admin issue ticket + cancel', () => {
  const suffix = uniqueSuffix()
  const passengerName = `E2E Walk-in ${suffix}`
  const passengerPhone = `017${String(Date.now()).slice(-8)}`
  /** @type {string} */
  let tripLabel = ''
  /** @type {string} */
  let seatId = ''
  /** @type {string} */
  let ticketCode = ''

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('issue ticket via seat map and open ticket inspector', async ({
    page,
  }) => {
    await page.getByRole('link', { name: 'Bookings' }).click()
    await expect(
      page.getByRole('heading', { name: 'Booking overview' }),
    ).toBeVisible()

    await page.getByRole('link', { name: 'Issue ticket' }).click()
    await expect(page.getByRole('heading', { name: 'Issue ticket' })).toBeVisible()

    const tripTrigger = page.getByRole('combobox').first()
    await tripTrigger.click()
    const firstTrip = page.getByRole('option').first()
    await expect(firstTrip).toBeVisible()
    tripLabel = (await firstTrip.innerText()).trim()
    await firstTrip.click()

    await expect(page.getByRole('heading', { name: 'Seat map' })).toBeVisible()

    const availableSeat = page
      .getByRole('button', { name: /Seat \w+ available/ })
      .first()
    await expect(availableSeat).toBeVisible()
    const aria = await availableSeat.getAttribute('aria-label')
    const match = aria && aria.match(/Seat (\w+)/)
    expect(match).toBeTruthy()
    seatId = match[1]
    await availableSeat.click()
    await expect(
      page.getByRole('button', { name: `Seat ${seatId} selected` }),
    ).toBeVisible()

    await page.getByLabel('Passenger name').fill(passengerName)
    await page.getByLabel('Phone').fill(passengerPhone)
    await page
      .getByLabel('Email (optional)')
      .fill(`e2e.walkin.${suffix}@example.com`)

    await withAcceptedDialogs(page, async () => {
      await page.getByRole('button', { name: /Confirm 1 seat/ }).click()
      await expect(page).toHaveURL(/\/admin\/bookings/)
    })

    const inspector = page
      .locator('aside')
      .filter({ has: page.getByRole('heading', { name: 'Ticket inspector' }) })
    await expect(
      page.getByRole('heading', { name: 'Ticket inspector' }),
    ).toBeVisible()
    await expect(inspector.getByText(passengerName)).toBeVisible()
    await expect(inspector.getByText(seatId, { exact: true })).toBeVisible()

    const ticketValue = inspector
      .locator('div.flex')
      .filter({ has: page.getByText('Ticket', { exact: true }) })
      .locator('span.font-mono')
      .first()
    ticketCode = (await ticketValue.innerText()).trim()
    expect(ticketCode.length).toBeGreaterThan(3)
  })

  test('bookings list shows issued ticket and cancel frees seat', async ({
    page,
  }) => {
    test.skip(!ticketCode, 'Issue ticket step did not capture a ticket code')

    await page.getByRole('link', { name: 'Bookings' }).click()
    await expect(
      page.getByRole('heading', { name: 'Booking overview' }),
    ).toBeVisible()

    await page
      .getByPlaceholder('Search passenger or ticket code')
      .fill(ticketCode)
    await expect(page.getByText(ticketCode).first()).toBeVisible({
      timeout: 20_000,
    })
    await page.getByText(ticketCode).first().click()
    await expect(
      page.getByRole('heading', { name: 'Ticket inspector' }),
    ).toBeVisible()

    await withAcceptedDialogs(page, async () => {
      await page.getByRole('button', { name: 'Cancel booking' }).click()
    })

    await expect(
      page.getByText('This ticket is already cancelled.'),
    ).toBeVisible({ timeout: 20_000 })

    await page.getByRole('link', { name: 'Issue ticket' }).click()
    await expect(page.getByRole('heading', { name: 'Issue ticket' })).toBeVisible()

    await page.getByRole('combobox').first().click()
    await page.getByRole('option', { name: tripLabel, exact: true }).click()

    await expect(
      page.getByRole('button', { name: `Seat ${seatId} available` }),
    ).toBeVisible({ timeout: 20_000 })
  })
})
