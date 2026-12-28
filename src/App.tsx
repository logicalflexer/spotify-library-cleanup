import './App.css'
import { useEffect, useRef, useState } from 'react'
import {
  finishSpotifyLogin,
  startSpotifyLogin,
  type SpotifyTokens,
} from './features/spotify/spotifyAuth.ts'

function App() {
  const callbackHandled = useRef(false)
const [tokens, setTokens] = useState<SpotifyTokens | null>(null)
const [authError, setAuthError] = useState<string | null>(null)

useEffect(() => {
  if (callbackHandled.current) return
  callbackHandled.current = true

  void finishSpotifyLogin()
    .then((result) => {
      if (result) setTokens(result)
    })
    .catch((error: unknown) => {
      setAuthError(
        error instanceof Error ? error.message : 'Spotify sign-in failed.',
      )
    })
}, [])
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Clean Cut home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>clean cut</span>
        </a>
        <span className="topbar-note">Your library, a little tidier.</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">A calmer kind of cleanup</p>
          <h1 id="hero-title">
            Keep the version
            <br />
            you actually want.
          </h1>
          <p className="hero-description">
            Find clean and explicit versions of the same song in your Liked
            Songs. Review every match before anything is removed.
          </p>
          <button className="connect-button" type="button" onClick={startSpotifyLogin}>
            Connect Spotify <span aria-hidden="true">↗</span>
          </button>
          <p className="setup-note">
            Spotify sign-in is not configured yet. Your library will not be
            accessed until you connect.
          </p>
          {authError && <p role="alert">{authError}</p>}
          {tokens && <p role="status">Spotify connected.</p>}
        </div>

        <aside className="preview-card" aria-label="How Clean Cut works">
          <div className="card-heading">
            <span className="status-dot" />
            <span>THE REVIEW FLOW</span>
          </div>
          <ol className="steps">
            <li>
              <span className="step-number">01</span>
              <div>
                <h2>Scan Liked Songs</h2>
                <p>Read track details, including Spotify’s explicit label.</p>
              </div>
            </li>
            <li>
              <span className="step-number">02</span>
              <div>
                <h2>Compare likely matches</h2>
                <p>Group versions by title, artist, and other track details.</p>
              </div>
            </li>
            <li>
              <span className="step-number">03</span>
              <div>
                <h2>You choose what stays</h2>
                <p>Review each pair; nothing is removed automatically.</p>
              </div>
            </li>
          </ol>
          <div className="safety-note">
            <span aria-hidden="true">↳</span>
            <p>Only saved tracks you approve will be removed.</p>
          </div>
        </aside>
      </section>

      <footer className="footer">
        <span>Built for thoughtful listening.</span>
        <span>Spotify account access will use secure OAuth sign-in.</span>
      </footer>
    </main>
  )
}

export default App
