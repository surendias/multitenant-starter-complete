import { api } from './client'
export const EventsAPI = {
  list: () => api.get('/events').then(r => r.data),
  create: (payload: any) => api.post('/events', payload).then(r => r.data),
  update: (id: string, payload: any) => api.patch(`/events/${id}`, payload).then(r => r.data),
  remove: (id: string) => api.delete(`/events/${id}`).then(r => r.status === 204),
}
