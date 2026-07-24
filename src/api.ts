// Every network call lives here. Field names below are assumptions — the live API
// is 401 on every route and exposes no schema doc, so if the backend disagrees,
// this is the only file to fix.

import { serverMessage } from './utils.js'

const BASE = '/api/v1'
const TOKEN_KEY = 'patch_token'
const REFRESH_KEY = 'patch_refresh'

export type Tokens = { accessToken: string; refreshToken?: string }

export const getToken = () => localStorage.getItem(TOKEN_KEY)

export function setTokens(t: Tokens) {
  localStorage.setItem(TOKEN_KEY, t.accessToken)
  // the backend may rotate the refresh token, or omit it — keep the old one if so
  if (t.refreshToken) localStorage.setItem(REFRESH_KEY, t.refreshToken)
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

/** `id` is passed straight back to the API, never parsed — it may be a number, a
 *  UUID, or a code like "THR". Coercing it breaks every non-numeric backend. */
export type Place = { id: string | number; name: string }

/** Confirmed against the backend's schema. `gender` is typed `string` there, so
 *  the accepted values are still unverified — see GENDERS below. */
export type Profile = {
  firstName: string
  lastName: string
  gender: string
  residenceCityId: string | number
  username: string
}

/** Unconfirmed guess at the enum. If the API rejects it, the error now names the field. */
export const GENDERS = [
  { value: 'MALE', label: 'مرد' },
  { value: 'FEMALE', label: 'زن' },
]

/** Thrown for any non-2xx response; `message` is already Persian and safe to render. */
export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** In-flight refresh, shared so parallel 401s trigger exactly one refresh call. */
let refreshing: Promise<void> | null = null

function refreshAccess(): Promise<void> {
  refreshing ??= (async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY)
    if (!refreshToken) throw new ApiError(401, 'نشست منقضی شده است.')
    // deliberately a bare fetch, not req() — a 401 here must not recurse
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) throw new ApiError(res.status, 'نشست منقضی شده است.')
    setTokens((await res.json()) as Tokens)
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

async function req<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const token = getToken()
  let res: Response
  try {
    res = await fetch(BASE + path, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    })
  } catch {
    throw new ApiError(0, 'ارتباط با سرور برقرار نشد. اتصال اینترنت خود را بررسی کنید.')
  }

  if (res.status === 401) {
    // one refresh, then replay the original request exactly once
    if (retry && localStorage.getItem(REFRESH_KEY)) {
      try {
        await refreshAccess()
        return req<T>(path, init, false)
      } catch {
        /* refresh failed — fall through to logout */
      }
    }
    clearTokens()
    throw new ApiError(401, 'ورود شما منقضی شده است. دوباره وارد شوید.')
  }

  if (!res.ok) {
    const body = await res.text()
    throw new ApiError(
      res.status,
      serverMessage(body) ?? `خطایی رخ داد (${res.status}). لطفاً دوباره تلاش کنید.`,
    )
  }

  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const requestOtp = (phoneNumber: string) =>
  req<void>('/otp/request', { method: 'POST', body: JSON.stringify({ phoneNumber }) })

export const verifyOtp = (phoneNumber: string, code: string) =>
  req<Tokens>('/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phoneNumber, code }),
  })

export const getProvinces = () => req<Place[]>('/provinces')

export const getCities = (provinceId: string | number) =>
  req<Place[]>(`/provinces/${encodeURIComponent(provinceId)}/cities`)

export const saveProfile = (profile: Profile) =>
  req<void>('/players/me/profile', { method: 'PUT', body: JSON.stringify(profile) })
