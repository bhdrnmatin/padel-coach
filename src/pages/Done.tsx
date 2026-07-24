import { Link } from 'react-router-dom'

export default function Done() {
  return (
    <section className="container narrow band">
      <div className="panel center">
        <div className="tick" aria-hidden="true">
          ✓
        </div>
        <h1>اطلاعاتت ثبت شد</h1>
        <p className="muted">
          ممنون! همکاران ما به‌زودی با همان شماره‌ای که ثبت کردی تماس می‌گیرند و
          مناسب‌ترین مربی پدل را به تو معرفی می‌کنند.
        </p>
        <p className="muted">
          اگر سؤالی داشتی، از صفحه <Link to="/contact">تماس با ما</Link> با ما در ارتباط باش.
        </p>
        <Link to="/" className="btn">
          بازگشت به خانه
        </Link>
      </div>
    </section>
  )
}
