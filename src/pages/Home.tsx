import { Link } from 'react-router-dom'

// Padel is scored like tennis, so the sign-up sequence is scored too.
const score = [
  {
    n: '۱۵',
    title: 'شماره‌ات را بده',
    text: 'یک کد پیامکی می‌فرستیم. نه رمزی، نه ایمیلی، نه فرم ده‌صفحه‌ای.',
  },
  {
    n: '۳۰',
    title: 'بگو کجایی و چقدر بلدی',
    text: 'شهر و سطح بازی‌ات را وارد کن. همین‌قدر که بدانیم از کجا شروع کنیم کافی است.',
  },
  {
    n: '۴۰',
    title: 'ما زنگ می‌زنیم',
    text: 'یکی از همکاران ما تماس می‌گیرد، چند دقیقه حرف می‌زنیم و مربی‌ات را انتخاب می‌کنیم.',
  },
]

export default function Home() {
  return (
    <>
      <section className="container court-wrap">
        <div className="court">
          <span className="court-centre" />
          <span className="court-bolt tl" />
          <span className="court-bolt tr" />
          <span className="court-bolt bl" />
          <span className="court-bolt br" />
          <span className="ball" />

          <div className="court-copy">
            <p className="eyebrow">پـچ — مربی‌یابی پدل</p>
            <h1>زمین را بلدی. بازی را یادت می‌دهیم.</h1>
            <p className="lead">
              شماره‌ات را ثبت کن، ما زنگ می‌زنیم و مربی‌ای را به تو معرفی می‌کنیم که به سطح،
              شهر و ساعت‌های خالی‌ات بخورد.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-lg">
                شروع کن
              </Link>
              <Link to="/about" className="btn btn-lg btn-ghost">
                پچ چطور کار می‌کند
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <p className="eyebrow">از ثبت‌نام تا اولین جلسه</p>
        <div className="score">
          {score.map((s) => (
            <article className="score-item" key={s.n}>
              <span className="score-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>

        <div className="game">
          <span className="game-n">گیم</span>
          <p>ثبت‌نام کمتر از دو دقیقه طول می‌کشد.</p>
          <Link to="/login" className="btn btn-lg">
            ثبت‌نام
          </Link>
        </div>
      </section>
    </>
  )
}
