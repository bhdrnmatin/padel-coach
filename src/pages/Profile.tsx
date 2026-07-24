import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getToken,
  getProvinces,
  getCities,
  saveProfile,
  GENDERS,
  ApiError,
  type Place,
  type Profile as ProfileData,
} from '../api'

export default function Profile() {
  const navigate = useNavigate()
  const [provinces, setProvinces] = useState<Place[]>([])
  const [cities, setCities] = useState<Place[]>([])
  const [provinceId, setProvinceId] = useState('')
  const [loadingCities, setLoadingCities] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login', { replace: true })
      return
    }
    getProvinces()
      .then(setProvinces)
      .catch((err: ApiError) => {
        if (err.status === 401) navigate('/login', { replace: true })
        else setError(err.message)
      })
  }, [navigate])

  useEffect(() => {
    if (!provinceId) {
      setCities([])
      return
    }
    setLoadingCities(true)
    setError('')
    let stale = false
    getCities(provinceId)
      .then((c) => !stale && setCities(c))
      .catch((err: ApiError) => !stale && setError(err.message))
      .finally(() => !stale && setLoadingCities(false))
    return () => {
      stale = true // province changed again before this landed
    }
  }, [provinceId])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body: ProfileData = {
      firstName: String(f.get('firstName')).trim(),
      lastName: String(f.get('lastName')).trim(),
      username: String(f.get('username')).trim(),
      gender: String(f.get('gender')),
      // the <option> value is a string; send back the id exactly as the API gave it
      residenceCityId:
        cities.find((c) => String(c.id) === f.get('residenceCityId'))?.id ?? '',
    }
    setBusy(true)
    setError('')
    try {
      await saveProfile(body)
      navigate('/done', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) navigate('/login', { replace: true })
      else setError(err instanceof ApiError ? err.message : 'ثبت اطلاعات ناموفق بود.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="container narrow band">
      <div className="panel">
        <h1>اطلاعات شما</h1>
        <p className="muted">
          این اطلاعات را پر کن تا همکاران ما با تو تماس بگیرند و مناسب‌ترین مربی را
          برایت انتخاب کنند.
        </p>

        <form onSubmit={submit}>
          <div className="row">
            <div>
              <label htmlFor="firstName">نام</label>
              <input id="firstName" name="firstName" required maxLength={50} />
            </div>
            <div>
              <label htmlFor="lastName">نام خانوادگی</label>
              <input id="lastName" name="lastName" required maxLength={50} />
            </div>
          </div>

          <label htmlFor="username">نام کاربری</label>
          <input
            id="username"
            name="username"
            required
            dir="ltr"
            className="ltr-field"
            minLength={3}
            maxLength={30}
            pattern="[A-Za-z0-9_]{3,30}"
            autoComplete="username"
            title="فقط حروف انگلیسی، عدد و زیرخط — بین ۳ تا ۳۰ نویسه"
          />
          <p className="field-hint">فقط حروف انگلیسی، عدد و زیرخط (_). بین ۳ تا ۳۰ نویسه.</p>

          <label htmlFor="gender">جنسیت</label>
          <select id="gender" name="gender" required defaultValue="">
            <option value="" disabled>
              انتخاب کنید
            </option>
            {GENDERS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>

          <div className="row">
            <div>
              <label htmlFor="province">استان</label>
              <select
                id="province"
                required
                value={provinceId}
                onChange={(e) => setProvinceId(e.target.value)}
                disabled={provinces.length === 0}
              >
                <option value="" disabled>
                  {provinces.length ? 'انتخاب کنید' : 'در حال بارگذاری…'}
                </option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="residenceCityId">شهر</label>
              <select
                id="residenceCityId"
                name="residenceCityId"
                required
                defaultValue=""
                key={provinceId} /* reset the picked city when the province changes */
                disabled={!provinceId || loadingCities}
              >
                <option value="" disabled>
                  {!provinceId
                    ? 'ابتدا استان را انتخاب کنید'
                    : loadingCities
                      ? 'در حال بارگذاری…'
                      : 'انتخاب کنید'}
                </option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-block" disabled={busy}>
            {busy ? 'در حال ثبت…' : 'ثبت اطلاعات'}
          </button>
        </form>
      </div>
    </section>
  )
}
