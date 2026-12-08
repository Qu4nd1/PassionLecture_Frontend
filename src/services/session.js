import { readonly, ref } from 'vue'
import { api } from './http'

const tokenKey = 'passion-lecture-token'
let token = sessionStorage.getItem(tokenKey)
const currentUser = ref(null)
export const user = readonly(currentUser)

function clearSession() {
  token = null
  currentUser.value = null
  sessionStorage.removeItem(tokenKey)
}

// Le jeton est réservé aux routes qui demandent une authentification.
api.interceptors.request.use((config) => {
  if (config.requiresSession && token) config.headers.set('Authorization', 'Bearer ' + token)
  return config
})

api.interceptors.response.use(undefined, (error) => {
  if (
    error.response?.status === 401 &&
    token &&
    error.config?.headers?.get('Authorization') === 'Bearer ' + token
  ) {
    clearSession()
  }
  return Promise.reject(error)
})

let restoring

export async function restoreSession() {
  if (!token || currentUser.value) return
  if (!restoring) {
    const savedToken = token
    restoring = api
      .get('/account/profile', { requiresSession: true })
      .then(({ data }) => {
        if (token === savedToken) currentUser.value = data.data
      })
      .catch(() => {})
      .finally(() => {
        restoring = undefined
      })
  }
  await restoring
}

async function authenticate(path, credentials) {
  const { data } = await api.post(path, credentials)
  token = data.data.token
  sessionStorage.setItem(tokenKey, token)
  currentUser.value = data.data.user
}

export const login = (credentials) => authenticate('/auth/login', credentials)
export const signUp = (credentials) => authenticate('/auth/signup', credentials)

export async function logout() {
  if (token) {
    try {
      await api.post('/account/logout', undefined, { requiresSession: true })
    } catch (error) {
      if (error.response?.status !== 401) throw error
    }
  }
  clearSession()
}

export function canManageBook(book) {
  return Boolean(
    currentUser.value &&
    (currentUser.value.role === 'admin' || currentUser.value.id === book.postedBy.id),
  )
}
