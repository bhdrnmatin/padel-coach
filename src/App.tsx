import { useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'

const nav = [
  { to: '/', label: 'خانه' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' },
]

export default function App() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="logo" onClick={() => setOpen(false)}>
            پـچ
          </Link>

          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-label="منو"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>

          <nav className={open ? 'nav open' : 'nav'} onClick={() => setOpen(false)}>
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}>
                {n.label}
              </NavLink>
            ))}
            <Link to="/login" className="btn btn-sm">
              ثبت‌نام
            </Link>
          </nav>
        </div>
      </header>

      <main key={pathname}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="footer-brand">پـچ — مربی پدلت را پیدا کن.</p>
          <nav>
            <Link to="/about">درباره ما</Link>
            <Link to="/contact">تماس با ما</Link>
            <Link to="/login">ثبت‌نام</Link>
          </nav>
          <div className="enamad-section">
            <p>
              <span className="highlight">Patch</span> به‌عنوان یک سایت تجاری فعال از{' '}
              <span className="highlight">نماد اعتماد الکترونیکی</span> تأیید شده برخوردار است.
            </p>
            <div className="enamad-badge">
              <a
                referrerPolicy="origin"
                target="_blank"
                href="https://trustseal.enamad.ir/?id=748727&Code=I32bSq67J6hfftQ3nMAjUabFql9I20tz"
                title="نماد اعتماد الکترونیکی"
              >
                <img
                  referrerPolicy="origin"
                  src="https://trustseal.enamad.ir/logo.aspx?id=748727&Code=I32bSq67J6hfftQ3nMAjUabFql9I20tz"
                  alt="نماد اعتماد الکترونیکی"
                />
              </a>
            </div>
          </div>

          <p className="muted">© ۱۴۰۵ پچ. تمامی حقوق محفوظ است.</p>
        </div>
      </footer>
    </>
  )
}
