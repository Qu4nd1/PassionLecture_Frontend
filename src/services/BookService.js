import { api } from './http'

const authenticated = { requiresSession: true }

export async function getBook(id) {
  const { data } = await api.get('/books/' + id, authenticated)
  return data.data
}

export async function addBook(book) {
  const { data } = await api.post('/books', book, authenticated)
  return data.data
}

export async function updateBook(id, book) {
  const { data } = await api.put('/books/' + id, book, authenticated)
  return data.data
}

export function deleteBook(id) {
  return api.delete('/books/' + id, authenticated)
}
