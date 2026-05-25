import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { productsApi, categoriesApi } from '@/api/client'

interface Product {
  id: number; sku: string; name: string; category_id: number; category_name: string
  unit: string; cost_price: number; sell_price: number; min_stock: number
  description: string; is_active: boolean
}
interface Category { id: number; name: string }

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const emptyForm = { sku: '', name: '', category_id: '', unit: 'pcs', cost_price: '', sell_price: '', min_stock: '', description: '' }

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<typeof emptyForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = () => {
    const params: Record<string, string> = {}
    if (search) params.search = search
    if (catFilter) params.category_id = catFilter
    if (activeFilter !== '') params.is_active = activeFilter
    productsApi.list(params).then(setProducts).catch(() => {})
  }

  useEffect(() => { categoriesApi.list().then(setCategories).catch(() => {}) }, [])
  useEffect(() => { load() }, [search, catFilter, activeFilter])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({ sku: p.sku ?? '', name: p.name, category_id: String(p.category_id), unit: p.unit,
      cost_price: String(p.cost_price), sell_price: String(p.sell_price),
      min_stock: String(p.min_stock), description: p.description ?? '' })
    setShowModal(true)
  }

  const save = async (e: FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload = { ...form, category_id: Number(form.category_id), cost_price: Number(form.cost_price),
        sell_price: Number(form.sell_price), min_stock: Number(form.min_stock) }
      if (editing) await productsApi.update(editing.id, payload)
      else await productsApi.create(payload)
      setShowModal(false); load()
    } catch { /* ignore */ }
    finally { setSaving(false) }
  }

  const toggleActive = async (p: Product) => {
    await productsApi.update(p.id, { is_active: !p.is_active }); load()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">+ New Product</button>
      </div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or SKU..."
          className="border border-gray-300 rounded px-3 py-2 text-sm w-56 focus:outline-none" />
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={activeFilter} onChange={e => setActiveFilter(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['SKU','Name','Category','Unit','Cost Price','Sell Price','Min Stock','Status','Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{p.sku || '—'}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{p.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{p.category_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{p.unit}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{fmt(p.cost_price)}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{fmt(p.sell_price)}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{p.min_stock}</td>
                <td className="px-4 py-3">
                  <span className={'px-2 py-0.5 rounded-full text-xs font-medium ' + (p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(p)} className="text-xs text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => toggleActive(p)} className={'text-xs hover:underline ' + (p.is_active ? 'text-red-500' : 'text-green-600')}>
                    {p.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">No products found</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-auto py-10">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">{editing ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">SKU (optional)</label>
                  <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
                  <select required value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Unit</label>
                  <input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Cost Price</label>
                  <input type="number" min="0" value={form.cost_price} onChange={e => setForm(f => ({ ...f, cost_price: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Sell Price</label>
                  <input type="number" min="0" value={form.sell_price} onChange={e => setForm(f => ({ ...f, sell_price: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Min Stock</label>
                  <input type="number" min="0" value={form.min_stock} onChange={e => setForm(f => ({ ...f, min_stock: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="border border-gray-300 px-4 py-2 rounded text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
