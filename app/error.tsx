'use client'
export default function ErrorPage({reset}: {reset: () => void}) {
  return <main className="page"><div className="page__inner">
    <h1 className="section-heading">We couldn’t load this page.</h1>
    <p className="page__intro">Please try again in a moment.</p>
    <button type="button" className="btn btn-fill" onClick={reset}>Try again</button>
  </div></main>
}
