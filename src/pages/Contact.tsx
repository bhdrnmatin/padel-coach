import { Link } from 'react-router-dom'

const PHONE = '۰۹۹۸۱۸۳۰۹۷۲'
const PHONE_HREF = 'tel:+989981830972'
const TELEGRAM_ID = 'patch_app'
const INSTAGRAM_ID = 'sepehr._srb'

export default function Contact() {
  return (
    <section className="container narrow band prose">
      <h1>تماس با ما</h1>
      <p className="lead">
        سؤالی داری یا مربی پدل هستی و می‌خواهی با ما همکاری کنی؟ زنگ بزن یا در تلگرام پیام
        بده.
      </p>

      <div className="contact-grid">
        <div className="contact-cell">
          <h2>تلفن</h2>
          <p>
            <a href={PHONE_HREF} className="ltr-inline">
              {PHONE}
            </a>
          </p>
          <p className="muted">تماس و پیام، هر روز هفته.</p>
        </div>

        <div className="contact-cell">
          <h2>تلگرام</h2>
          <p>
            <a
              href={`https://t.me/${TELEGRAM_ID}`}
              target="_blank"
              rel="noreferrer"
              className="ltr-inline"
            >
              @{TELEGRAM_ID}
            </a>
          </p>
          <p className="muted">سریع‌ترین راه برای گرفتن جواب.</p>
        </div>

        <div className="contact-cell">
          <h2>اینستاگرام</h2>
          <p>
            <a
              href={`https://instagram.com/${INSTAGRAM_ID}`}
              target="_blank"
              rel="noreferrer"
              className="ltr-inline"
            >
              @{INSTAGRAM_ID}
            </a>
          </p>
          <p className="muted">خبرها و تمرین‌های پچ.</p>
        </div>

        <div className="contact-cell">
          <h2>دنبال مربی هستی؟</h2>
          <p>
            لازم نیست تماس بگیری — <Link to="/login">ثبت‌نام کن</Link> تا ما زنگ بزنیم.
          </p>
        </div>
      </div>
    </section>
  )
}
