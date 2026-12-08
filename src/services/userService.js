import { api } from './http'

export async function getMember(id) {
  const { data } = await api.get('/users/' + id, { requiresSession: true })
  return data.data
}
