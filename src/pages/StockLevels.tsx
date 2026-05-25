import { useEffect, useState } from 'react'
import { stockApi, warehousesApi } from '@/api/client'

interface StockItem {
  product_id: number; product_name: string; sku: string; category_name: string
  unit: string; qty: number; min_stock: number; warehouse_name: string
}
interface Warehouse { id: number; name: string }

export default function StockLevels() {
  const [items, setItems] = useState<StockItem[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [warehouseId, setWarehouseId] = useState<string>('')

  useEffect(() => { warehousesApi.list().then(setWarehouses).catch(() => {}) }, [])
  useEffect(() => {
    stockApi.list(warehouseId ? Number(warehouseId) : undefined).then(setItems).catch(() => {})
  }, [warehouseId])

  const statusBadge = (qty: number, min: number) => {
    if (qty === 0) return { label: 'Out', cls: 'bg-red-100 text-red-700' }
    if (qty <= min) return { label: 'Low', cls: 'bg-amber-100 text-amber-700' }
    return { label: 'OK', cls: 'bg-green-100 text-green-700' }
  }

  const exportCsv = () => {
    const bom = '﻿'
    const header = 'Product,SKU,Category,Unit,Qty,Min Stock,Status'
    const rows = items.map(i => {
      const s = statusBadge(i.qty, i.min_stock).label
      return [i.product_name, i.sku, i.category_name, i.unit, i.qty, i.min_stock, s].join(',')
    })
    const csv = bom + [header, ...rows].join('
')
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'stock-levels.csv'; a.click()
  }
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Stock Levels</h1>
        <button onClick={exportCsv} className="border border-gray-300 px-4 py-2 rounded text-sm hover:bg-gray-50">Export CSV</button>
      </div>
      <div className="mb-4">
        <select value={warehouseId} onChange={e => setWarehouseId(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          <option value="">All Warehouses</option>
          {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Current Qty</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Min Stock</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, i) => {
              const st = statusBadge(item.qty, item.min_stock)
              return (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.product_name}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.sku || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.category_name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{item.unit}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-800">{item.qty}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-600">{item.min_stock}</td>
                  <td className="px-4 py-3">
                    <span className={'px-2 py-0.5 rounded-full text-xs font-medium ' + st.cls}>{st.label}</span>
                  </td>
                </tr>
              )
            })}
            {items.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">No stock data</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
