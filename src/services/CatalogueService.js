import { api } from './http'

export async function listGenres(params) {
  const { data } = await api.get('/genres', { params })
  return data.data
}

export async function listBooks(params) {
  const { data } = await api.get('/books', { params })
  return data.data
}
