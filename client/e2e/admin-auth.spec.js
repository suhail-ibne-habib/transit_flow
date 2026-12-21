import { test, expect } from '@playwright/test'
import { loginAsAdmin, registerCustomer, signOutAdmin } from './helpers/auth.js'
import { uniqueSuffix } from './helpers/forms.js'

test.describe('Admin authz', () => {
  test('unauthenticated /admin redirects to login', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
    await expect(
      page.getByRole('heading', { name: 'Sign in to operations' }),
    ).toBeVisible()
    await expect(page.getByText('Admin Console')).toBeVisible()
  })

  test('admin login lands on operations dashboard', async ({ page }) => {
    await loginAsAdmin(page)
    await expect(page.getByRole('link', { name: 'Cities' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Bookings' })).toBeVisible()
  })

  test('customer session cannot use admin console', async ({ page }) => {
    const suffix = uniqueSuffix()
    const email = `e2e.customer.${suffix}@example.com`
    const password = 'Customer123!'

    await registerCustomer(page, {
      name: `E2E Customer ${suffix}`,
      email,
      password,
    })

    await page.goto('/admin')
    await expect(page).toHaveURL(/\/$/)
    await expect(
      page.getByRole('heading', { name: 'Operations dashboard' }),
    ).toHaveCount(0)
  })

  test('sign out leaves admin console', async ({ page }) => {
    await loginAsAdmin(page)
    await signOutAdmin(page)
    // Fresh navigation should still require auth (session cleared).
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/login/)
    await expect(
      page.getByRole('heading', { name: 'Sign in to operations' }),
    ).toBeVisible()
  })
})
