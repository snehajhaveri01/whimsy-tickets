// Thin wrapper over the backend REST API. Relative URLs work in dev (via the Vite
// proxy) and in production (FastAPI serves the built files on the same origin).

const BASE = '/api'

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    let detail = res.statusText
    try {
      const data = await res.json()
      detail = data.detail || detail
    } catch {
      /* non-JSON error body */
    }
    throw new Error(detail)
  }
  if (res.status === 204) return null
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export const getNotes = () => request('GET', '/notes')
export const getStatus = () => request('GET', '/status')
export const sync = () => request('POST', '/sync')

export const createNote = (payload) => request('POST', '/notes', payload)
export const updateNote = (id, patch) => request('PATCH', `/notes/${id}`, patch)
export const deleteNote = (id) => request('DELETE', `/notes/${id}`)

export const addItem = (id, item) => request('POST', `/notes/${id}/items`, item)
export const updateItem = (id, itemId, patch) =>
  request('PATCH', `/notes/${id}/items/${itemId}`, patch)
export const deleteItem = (id, itemId) => request('DELETE', `/notes/${id}/items/${itemId}`)
