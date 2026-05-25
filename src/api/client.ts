import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
}

// ─── Categories ──────────────────────────────────────────────────────────────
export const categoriesApi = {
  list: () => api.get('/inventory/categories').then(r => r.data.data),
  create: (d: object) => api.post('/inventory/categories', d).then(r => r.data.data),
  update: (id: number, d: object) => api.put(`/inventory/categories/${id}`, d).then(r => r.data.data),
  delete: (id: number) => api.delete(`/inventory/categories/${id}`).then(r => r.data),
}

// ─── Products ────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: object) => api.get('/inventory/products', { params }).then(r => r.data.data),
  get: (id: number) => api.get(`/inventory/products/${id}`).then(r => r.data.data),
  create: (d: object) => api.post('/inventory/products', d).then(r => r.data.data),
  update: (id: number, d: object) => api.put(`/inventory/products/${id}`, d).then(r => r.data.data),
  delete: (id: number) => api.delete(`/inventory/products/${id}`).then(r => r.data),
  lowStock: () => api.get('/inventory/products/low-stock').then(r => r.data.data),
}

// ─── Warehouses ──────────────────────────────────────────────────────────────
export const warehousesApi = {
  list: () => api.get('/inventory/warehouses').then(r => r.data.data),
  create: (d: object) => api.post('/inventory/warehouses', d).then(r => r.data.data),
  update: (id: number, d: object) => api.put(`/inventory/warehouses/${id}`, d).then(r => r.data.data),
}

// ─── Stock ───────────────────────────────────────────────────────────────────
export const stockApi = {
  list: (warehouse_id?: number) => api.get('/inventory/stock', { params: { warehouse_id } }).then(r => r.data.data),
  summary: () => api.get('/inventory/stock/summary').then(r => r.data.data),
}

// ─── Movements ───────────────────────────────────────────────────────────────
export const movementsApi = {
  list: (params?: object) => api.get('/inventory/movements', { params }).then(r => r.data.data),
  get: (id: number) => api.get(`/inventory/movements/${id}`).then(r => r.data.data),
  create: (d: object) => api.post('/inventory/movements', d).then(r => r.data.data),
}

// ─── Reports ─────────────────────────────────────────────────────────────────
export const invReportsApi = {
  dashboard: () => api.get('/inventory/dashboard').then(r => r.data.data),
  stockValuation: (warehouse_id?: number) => api.get('/inventory/reports/stock-valuation', { params: { warehouse_id } }).then(r => r.data.data),
  lowStock: () => api.get('/inventory/reports/low-stock').then(r => r.data.data),
  movementSummary: (year: number, month?: number) => api.get('/inventory/reports/movement-summary', { params: { year, month } }).then(r => r.data.data),
  turnover: (year: number) => api.get('/inventory/reports/turnover', { params: { year } }).then(r => r.data.data),
}

// ─── Alerts ──────────────────────────────────────────────────────────────────
export const invAlertsApi = {
  get: () => api.get('/inventory/alerts').then(r => r.data.data),
}
