import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="container narrow band">
      <div className="panel center">
        <h1>صفحه پیدا نشد</h1>
        <p className="muted">آدرسی که دنبالش بودی وجود ندارد یا جابه‌جا شده است.</p>
        <Link to="/" className="btn">
          بازگشت به خانه
        </Link>
      </div>
    </section>
  )
}
