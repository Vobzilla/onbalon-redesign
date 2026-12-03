'use client'

import { startTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

// Error page for the public site: anything a (site) page throws while
// rendering lands here instead of the bare Next.js 500. The (site) layout
// (cookie banner, tags) stays, so Header/Footer are rendered here the same
// way app/not-found.tsx does it, with its styles. The customer sees no
// details; the error itself only goes to the console.
// «Spróbuj ponownie»: reset() alone only re-renders on the client, so an
// error thrown by a server component would come straight back; refresh()
// fetches the page from the server again first.
// Plain <a> for the links: a full load recovers even if the client router
// is what broke.
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  // The error page goes out with HTTP 200, so tell Google not to index it.
  // Next 13.5 renders this boundary only in the browser (the server sends an
  // empty __next_error__ shell, headers already sent), and a client component
  // can't export metadata, so the robots tag is added to <head> here; Google
  // reads it after rendering. Removed again when the page recovers
  // («Spróbuj ponownie» or navigation), so it never sticks to a working page.
  useEffect(() => {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => robots.remove()
  }, [])

  // In Next 13.5 this boundary also catches notFound() and redirect() from
  // the pages below it (app/not-found.tsx sits above (site)), so a missing
  // product would show this page instead of the 404. Pass those on to Next.
  const digest = error?.digest ?? ''
  if (digest === 'NEXT_NOT_FOUND' || digest.startsWith('NEXT_REDIRECT')) {
    throw error
  }

  return (
    <>
      <Header />
      <main className="not-found-page">
        <div className="not-found-inner">
          <div className="not-found-balloon">🎈</div>
          <h1 className="not-found-sub">Ups, coś poszło nie tak</h1>
          <p className="not-found-desc">
            Odśwież stronę albo wróć za chwilę. Jeśli problem się powtarza — napisz do nas.
          </p>
          <div className="not-found-btns">
            <button
              type="button"
              className="btn-primary"
              onClick={() =>
                startTransition(() => {
                  router.refresh()
                  reset()
                })
              }>
              Spróbuj ponownie
            </button>
            <a href="/" className="btn-secondary">
              Strona główna
            </a>
            <a href="/#products" className="btn-secondary">
              Katalog
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
