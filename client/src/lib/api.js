/**
 * Cookie-session fetch helper for same-origin / Vite-proxied API routes.
 * Throws Error with `.status` when the body has `{ error }` or response is not ok.
 */
export async function api(path, options = {}) {
  const { body, headers, ...rest } = options

  const response = await fetch(path, {
    credentials: 'include',
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const data = isJson ? await response.json().catch(() => null) : null

  if (!response.ok || (data && typeof data.error === 'string')) {
    const message =
      (data && data.error) ||
      response.statusText ||
      `Request failed (${response.status})`
    const err = new Error(message)
    err.status = response.status
    err.data = data
    throw err
  }

  return data
}
