import { expect } from '@playwright/test'

export function adminCredentials() {
  const email = process.env.ADMIN_EMAIL || 'admin@transitflow.local'
  const password = process.env.ADMIN_PASSWORD || 'Admin12345!'
  return { email, password }
}

/**
 * Navigate to /admin (triggers login redirect) and sign in as seeded admin.
 */
export async function loginAsAdmin(page) {
  const { email, password } = adminCredentials()

  await page.goto('/admin')
  await expect(page).toHaveURL(/\/login/)
  await expect(
    page.getByRole('heading', { name: 'Sign in to operations' }),
  ).toBeVisible()

  await page.getByLabel('Work email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in to console' }).click()

  await expect(
    page.getByRole('heading', { name: 'Operations dashboard' }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/?$/)
}

export async function signOutAdmin(page) {
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/login/)
}

/**
 * Register a unique customer account and land on home.
 */
export async function registerCustomer(page, { name, email, password }) {
  await page.goto('/register')
  await expect(page.getByRole('heading', { name: 'Register' })).toBeVisible()

  await page.getByLabel('Name').fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page).toHaveURL(/\/$/)
}

/**
 * Accept browser alert/confirm dialogs for the duration of the callback.
 */
export async function withAcceptedDialogs(page, run) {
  const handler = async (dialog) => {
    await dialog.accept()
  }
  page.on('dialog', handler)
  try {
    await run()
  } finally {
    page.off('dialog', handler)
  }
}
