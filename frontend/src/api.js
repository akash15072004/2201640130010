import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4000',
  timeout: 5000
});

export async function createShortUrl(payload) {
  return api.post('/shorturls', payload).then(r => r.data);
}
export async function getStats(shortcode) {
  return api.get(`/shorturls/${shortcode}`).then(r => r.data);
}
export async function fetchAllShorts() {
  return [];
}

export default api;