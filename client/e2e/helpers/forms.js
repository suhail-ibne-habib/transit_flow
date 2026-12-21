/**
 * Open a Radix Select (combobox) and pick an option by accessible name.
 */
export async function selectOption(page, trigger, optionName) {
  await trigger.click()
  await page.getByRole('option', { name: optionName, exact: true }).click()
}

/**
 * Unique suffix so repeated e2e runs do not collide.
 */
export function uniqueSuffix() {
  return `${Date.now()}-${Math.floor(Math.random() * 1000)}`
}
