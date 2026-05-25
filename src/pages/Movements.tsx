import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { movementsApi, productsApi, warehousesApi } from '@/api/client'

interface Movement {
  id: number; ref_no: string; movement_type: string; product_name: string
  warehouse_name: string; dest_warehouse_name: string; qty: number; note: string; created_at: string
}
interface Product { id: number; sku: string; name: string }
interface Warehouse { id: number; name: string }

const typeBadge: Record<string, string> = {
  in: 'bg-green-100 text-green-700',
  out: 'bg-red-100 text-red-700',
  transfer: 'bg-blue-100 text-blue-700',
  adjustment: 'bg-amber-100 text-amber-700',
  opname: 'bg-purple-100 text-purple-700',
}

const emptyForm = { movement_type: 'in', product_id: '', warehouse_id: '', dest_warehouse_id: '', qty: '', cost_price: '', note: '' }

export default function Movements() {
  const [movements, setMovements] = useState<Movement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [typeFilter, setTypeFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<typeof emptyForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = () => {
    const params: Record<string, string> = {}
    if (typeFilter) params.movement_type = typeFilter
    if (dateFrom) params.date_from = dateFrom
    if (dateTo) params.date_to = dateTo
    movementsApi.list(params).then(setMovements).catch(() => {})
  }

  useEffect(() => {
    productsApi.list().then(setProducts).catch(() => {})
    warehousesApi.list().then(setWarehouses).catch(() => {})
  }, [])
  useEffect(() => { load() }, [typeFilter, dateFrom, dateTo])

  const save = async (e: FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        movement_type: form.movement_type, product_id: Number(form.product_id),
        warehouse_id: Number(form.warehouse_id), qty: Number(form.qty), note: form.note
      }
      if (form.movement_type === 'transfer' && form.dest_warehouse_id) payload.dest_warehouse_id = Number(form.dest_warehouse_id)
      if (form.movement_type === 'in' && form.cost_price) payload.cost_price = Number(form.cost_price)
      await movementsApi.create(payload)
      setShowModal(false); setForm(emptyForm); load()
    } catch { /* ignore */ }
    finally { setSaving(false) }
  }
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Movements</h1>
        <button onClick={() => setShowModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">+ Record Movement</button>
      </div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          <option value="">All Types</option>
          {['in','out','transfer','adjustment','opname'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Ref No','Type','Product','From Warehouse','To Warehouse','Qty','Note','Date'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {movements.map(m => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{m.ref_no}</td>
                <td className="px-4 py-3">
                  <span className={'px-2 py-0.5 rounded-full text-xs font-medium ' + (typeBadge[m.movement_type] || 'bg-gray-100 text-gray-600')}>{m.movement_type}</span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-800">{m.product_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{m.warehouse_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{m.dest_warehouse_name || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-800">{m.qty}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{m.note || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(m.created_at).toLocaleDateString('id-ID')}</td>
              </tr>
            ))}
            {movements.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">No movements found</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-auto py-10">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Record Movement</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Type *</label>
                <select required value={form.movement_type} onChange={e => setForm(f => ({ ...f, movement_type: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  {['in','out','transfer','adjustment','opname'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Product *</label>
                <select required value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.sku ? p.sku+' - '+p.name : p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Warehouse *</label>
                <select required value={form.warehouse_id} onChange={e => setForm(f => ({ ...f, warehouse_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  <option value="">Select warehouse</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              {form.movement_type === 'transfer' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Destination Warehouse *</label>
                  <select value={form.dest_warehouse_id} onChange={e => setForm(f => ({ ...f, dest_warehouse_id: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                    <option value="">Select destination</option>
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Qty *</label>
                  <input required type="number" min="1" value={form.qty} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
                {form.movement_type === 'in' && (
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Cost Price</label>
                    <input type="number" min="0" value={form.cost_price} onChange={e => setForm(f => ({ ...f, cost_price: e.target.value }))}
                      className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Note</label>
                <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2}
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
