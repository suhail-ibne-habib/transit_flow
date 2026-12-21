/**
 * Full in-app return path for post-login / post-register navigation.
 * Keeps trip/date query context that pathname alone would drop.
 * @param {{ pathname: string, search?: string }} location
 */
export function returnToFromLocation(location) {
  const pathname = location?.pathname || '/'
  const search = location?.search || ''
  return `${pathname}${search}`
}

/**
 * True when return path is a customer booking / trips surface
 * (soft "Sign in to continue" copy).
 * @param {unknown} from
 */
export function isCustomerBookingReturnPath(from) {
  if (typeof from !== 'string' || !from) return false
  const path = from.split('?')[0] || ''
  return (
    /^\/book\/[^/]+/.test(path) ||
    path === '/my-trips' ||
    path.startsWith('/my-trips/') ||
    path.startsWith('/tickets/')
  )
}
