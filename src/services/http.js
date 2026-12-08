import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333/api/v1',
  headers: { Accept: 'application/json' },
})

export function apiError(error, fallback) {
  const { status, data } = error.response ?? {}
  if (status === 422 && Array.isArray(data?.errors)) {
    return data.errors.map(({ message }) => message).join(' ')
  }
  if (status === 401) return 'Identifiants incorrects ou session expirée.'
  if (status === 403) return data?.message || 'Tu n’as pas les droits nécessaires.'
  if (status === 404) return 'Cette ressource est introuvable.'
  return fallback
}
