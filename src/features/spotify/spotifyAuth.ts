const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = "http://127.0.0.1:5173/callback";
const SCOPES = ["user-library-read", "user-library-modify"];

export type SpotifyTokens = {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
}

function isSpotifyTokens(value: unknown): value is SpotifyTokens {
  if (typeof value !== 'object' || value === null) return false

  const body = value as Record<string, unknown>
  return (
    typeof body.access_token === 'string' &&
    typeof body.expires_in === 'number'
  )
}

function toBase64Url(bytes: Uint8Array): string {
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join(
    "",
  );
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function randomUrlSafe(byteLength: number): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));
}

export async function startSpotifyLogin(): Promise<void> {
  if (!CLIENT_ID) {
    throw new Error("Set VITE_SPOTIFY_CLIENT_ID in .env.local");
  }


  const verifier = randomUrlSafe(32);
  const state = randomUrlSafe(16);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  const challenge = toBase64Url(new Uint8Array(digest));

  sessionStorage.setItem("spotify_code_verifier", verifier);
  sessionStorage.setItem("spotify_auth_state", state);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: SCOPES.join(" "),
    state,
    code_challenge_method: "S256",
    code_challenge: challenge,
  });


  window.location.assign(
    `https://accounts.spotify.com/authorize?${params.toString()}`,
  );
}


export async function finishSpotifyLogin(): Promise<SpotifyTokens | null> {
  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  const spotifyError = params.get('error')
  const returnedState = params.get('state')

  // No Spotify response in the URL; this is a normal page load.
  if (!code && !spotifyError) return null

  const expectedState = sessionStorage.getItem('spotify_auth_state')
  const verifier = sessionStorage.getItem('spotify_code_verifier')

  // Remove the authorization code from the address bar.
  window.history.replaceState({}, document.title, window.location.pathname)
  sessionStorage.removeItem('spotify_auth_state')
  sessionStorage.removeItem('spotify_code_verifier')

  if (!expectedState || returnedState !== expectedState) {
    throw new Error('Spotify sign-in state did not match.')
  }
  if (spotifyError) {
    throw new Error(`Spotify sign-in failed: ${spotifyError}`)
  }
  if (!code || !verifier || !CLIENT_ID) {
    throw new Error('Missing Spotify sign-in information.')
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
    code_verifier: verifier,
  })

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!response.ok) {
    throw new Error(`Spotify token request failed (${response.status}).`)
  }

  const result: unknown = await response.json()
  if (!isSpotifyTokens(result)) {
    throw new Error('Spotify returned an unexpected token response.')
  }

  return result
}
