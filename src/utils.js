// Plain JS so `node --test src/utils.test.js` runs with zero test dependencies.

/**
 * Persian (۰-۹) and Arabic (٠-٩) digits -> Latin. Iranian users type either.
 * @param {string} s
 * @returns {string}
 */
export function normalizeDigits(s) {
  return s.replace(/[۰-۹٠-٩]/g, (d) =>
    String(d.charCodeAt(0) & 0xf),
  )
}

/**
 * @param {string} s already normalized to Latin digits
 * @returns {boolean}
 */
export function isValidPhone(s) {
  return /^09\d{9}$/.test(s)
}

/**
 * Dig the useful text out of an error response body. Spring reports validation
 * failures as `errors[]`/`violations[]` and RFC-7807 problems as `detail`, so
 * reading only `message` throws away the one thing that explains a 400.
 * @param {string} body raw response text
 * @returns {string|null} null when the body carries nothing readable
 */
export function serverMessage(body) {
  let p
  try {
    p = JSON.parse(body)
  } catch {
    return null // not JSON — an HTML error page or empty
  }

  // patch's own envelope is `details[{loc,type}]`; the rest are Spring/RFC-7807 shapes
  const list = p?.details ?? p?.errors ?? p?.violations ?? p?.fieldErrors
  if (Array.isArray(list) && list.length) {
    const parts = list
      .map((e) =>
        typeof e === 'string'
          ? e
          : [
              e.loc ?? e.field ?? e.propertyPath ?? e.parameters?.field,
              e.type ?? e.defaultMessage ?? e.message ?? e.reason,
            ]
              .filter(Boolean)
              .join(': '),
      )
      .filter(Boolean)
    if (parts.length) return parts.join('؛ ')
  }

  for (const k of ['errorMessage', 'message', 'detail', 'error_description', 'title', 'error']) {
    if (typeof p?.[k] === 'string' && p[k].trim()) return p[k]
  }
  return null
}
