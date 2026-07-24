import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestOtp, verifyOtp, setTokens, ApiError } from '../api'
import { normalizeDigits, isValidPhone } from '../utils.js'

const RESEND_SECONDS = 120

export default function Login() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (left <= 0) return
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [left])

  async function send(e?: React.FormEvent) {
    e?.preventDefault()
    if (!isValidPhone(phone)) {
      setError('شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await requestOtp(phone)
      setStep('code')
      setLeft(RESEND_SECONDS)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ارسال کد ناموفق بود.')
    } finally {
      setBusy(false)
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault()
    if (code.length < 4) {
      setError('کد تأیید را کامل وارد کنید.')
      return
    }
    setBusy(true)
    setError('')
    try {
      setTokens(await verifyOtp(phone, code))
      navigate('/profile', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'کد وارد شده درست نیست.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="container narrow band">
      <div className="panel">
        {step === 'phone' ? (
          <form onSubmit={send} noValidate>
            <h1>ورود / ثبت‌نام</h1>
            <p className="muted">
              شماره موبایلت را وارد کن. یک کد تأیید برایت پیامک می‌کنیم.
            </p>

            <label htmlFor="phone">شماره موبایل</label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              dir="ltr"
              className="ltr-field"
              placeholder="09123456789"
              value={phone}
              maxLength={11}
              onChange={(e) => setPhone(normalizeDigits(e.target.value).slice(0, 11))}
              autoFocus
            />

            {error && <p className="error" role="alert">{error}</p>}

            <button className="btn btn-block" disabled={busy}>
              {busy ? 'در حال ارسال…' : 'دریافت کد تأیید'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} noValidate>
            <h1>کد تأیید</h1>
            <p className="muted">
              کد پیامک‌شده به <span className="ltr-inline">{phone}</span> را وارد کن.{' '}
              <button
                type="button"
                className="link"
                onClick={() => {
                  setStep('phone')
                  setCode('')
                  setError('')
                }}
              >
                ویرایش شماره
              </button>
            </p>

            <label htmlFor="code">کد تأیید</label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              className="ltr-field code-field"
              value={code}
              maxLength={6}
              onChange={(e) => setCode(normalizeDigits(e.target.value).replace(/\D/g, ''))}
              autoFocus
            />

            {error && <p className="error" role="alert">{error}</p>}

            <button className="btn btn-block" disabled={busy}>
              {busy ? 'در حال بررسی…' : 'تأیید و ادامه'}
            </button>

            <button
              type="button"
              className="link link-block"
              disabled={left > 0 || busy}
              onClick={() => send()}
            >
              {left > 0 ? `ارسال دوباره کد تا ${left} ثانیه دیگر` : 'ارسال دوباره کد'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
