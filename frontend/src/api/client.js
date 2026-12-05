const BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://job-portal-vrkv.onrender.com' : 'http://127.0.0.1:8000')
).replace(/\/+$/, '')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export const getToken = () => {
  try { return localStorage.getItem('token') } catch { return null }
}
export const setToken = (t) => {
  try { t ? localStorage.setItem('token', t) : localStorage.removeItem('token') } catch { /* ignore */ }
}

// Free hosting sleeps when idle, so retry network failures a few times
// and let the UI show "waking up the server..." through onWaking.
export async function api(path, { method = 'GET', body, form, onWaking } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    payload = new URLSearchParams(form)
  } else if (body) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      res = await fetch(`${BASE}${path}`, { method, headers, body: payload })
      break
    } catch {
      if (attempt === 3) throw new Error('Cannot reach the server. Please try again in a minute.')
      onWaking?.()
      await sleep(4000)
    }
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    // expired or invalid token: log the user out everywhere
    if (res.status === 401 && token && path !== '/auth/login') {
      setToken(null)
      window.dispatchEvent(new Event('auth-expired'))
    }
    const first = data?.errors?.[0]
    const msg = first ? `${first.field}: ${first.message}` : (typeof data?.detail === 'string' ? data.detail : 'Something went wrong')
    const err = new Error(msg)
    err.status = res.status
    throw err
  }
  return data
}
