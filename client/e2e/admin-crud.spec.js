import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers/auth.js'
import { selectOption, uniqueSuffix } from './helpers/forms.js'

test.describe.serial('Admin cities / routes / trips CRUD', () => {
  const suffix = uniqueSuffix()
  const cityA = `E2E Alpha ${suffix}`
  const cityB = `E2E Beta ${suffix}`
  const cityACode = `A${String(suffix).slice(-4)}`
  const cityBCode = `B${String(suffix).slice(-4)}`
  const fare = '777'

  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('create a city', async ({ page }) => {
    await page.getByRole('link', { name: 'Cities' }).click()
    await expect(page.getByRole('heading', { name: 'Cities' })).toBeVisible()

    await page.getByRole('button', { name: 'Add city' }).click()
    await expect(page.getByRole('heading', { name: 'New city' })).toBeVisible()

    await page.getByLabel('Name').fill(cityA)
    await page.getByLabel('Code (optional)').fill(cityACode)
    await page.getByRole('button', { name: 'Create city' }).click()

    await expect(page.getByRole('heading', { name: 'New city' })).toHaveCount(0)
    await expect(page.getByRole('cell', { name: cityA, exact: true })).toBeVisible()
  })

  test('edit a city code', async ({ page }) => {
    await page.getByRole('link', { name: 'Cities' }).click()
    await page.getByRole('cell', { name: cityA, exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Edit city' })).toBeVisible()

    const updatedCode = `${cityACode}X`
    await page.getByLabel('Code (optional)').fill(updatedCode)
    await page.getByRole('button', { name: 'Save city changes' }).click()

    await expect(page.getByRole('heading', { name: 'Edit city' })).toHaveCount(0)
    await expect(
      page.getByRole('cell', { name: updatedCode, exact: true }),
    ).toBeVisible()
  })

  test('create a second city and a route', async ({ page }) => {
    await page.getByRole('link', { name: 'Cities' }).click()
    await page.getByRole('button', { name: 'Add city' }).click()
    await page.getByLabel('Name').fill(cityB)
    await page.getByLabel('Code (optional)').fill(cityBCode)
    await page.getByRole('button', { name: 'Create city' }).click()
    await expect(page.getByRole('cell', { name: cityB, exact: true })).toBeVisible()

    await page.getByRole('link', { name: 'Routes' }).click()
    await expect(page.getByRole('heading', { name: 'Routes' })).toBeVisible()
    await page.getByRole('button', { name: 'Add new route' }).click()
    await expect(page.getByRole('heading', { name: 'New route' })).toBeVisible()

    const routeForm = page.locator('#route-form')
    const comboboxes = routeForm.getByRole('combobox')
    await selectOption(page, comboboxes.nth(0), cityA)
    await selectOption(page, comboboxes.nth(1), cityB)
    await page.getByLabel('Fare (BDT)').fill(fare)
    await page.getByLabel('Duration (minutes, optional)').fill('180')
    await page.getByRole('button', { name: 'Create route' }).click()

    await expect(page.getByRole('heading', { name: 'New route' })).toHaveCount(0)
    const corridor = `${cityA} → ${cityB}`
    await expect(page.getByText(corridor)).toBeVisible()
  })

  test('create a trip on the new route', async ({ page }) => {
    await page.getByRole('link', { name: 'Trips' }).click()
    await expect(page.getByRole('heading', { name: 'Trips' })).toBeVisible()

    await page.getByRole('button', { name: 'Add trip' }).click()
    await expect(page.getByRole('heading', { name: 'New trip' })).toBeVisible()

    const tripForm = page.locator('#trip-form')
    const corridor = `${cityA} → ${cityB}`
    await selectOption(page, tripForm.getByRole('combobox').first(), corridor)

    const when = new Date(Date.now() + 48 * 3600_000)
    const pad = (n) => String(n).padStart(2, '0')
    const localValue = `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}T${pad(when.getHours())}:${pad(when.getMinutes())}`
    await page.getByLabel('Departure').fill(localValue)

    await page.getByRole('button', { name: 'Create trip' }).click()
    await expect(page.getByRole('heading', { name: 'New trip' })).toHaveCount(0)
    await expect(page.getByText(corridor).first()).toBeVisible()
  })
})
