import { api } from './http'

export function saveRating(id, rating) {
  return api.put('/books/' + id + '/rating', { rating }, { requiresSession: true })
}

export async function addComment(id, body) {
  const { data } = await api.post('/books/' + id + '/comments', { body }, { requiresSession: true })
  return data.data
}
