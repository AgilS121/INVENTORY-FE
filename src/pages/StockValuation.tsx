import { useEffect, useState } from 'react'
import { invReportsApi, warehousesApi } from '@/api/client'

interface ValuationItem {
  category_name: string; product_name: string; sku: string; unit: string
  qty: number; cost_price: number; total_value: number
}
interface Warehouse { id: number; name: string }

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function StockValuation() {
  const [items, setItems] = useState<ValuationItem[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [warehouseId, setWarehouseId] = useState<string>('')

  useEffect(() => { warehousesApi.list().then(setWarehouses).catch(() => {}) }, [])
  useEffect(() => {
    invReportsApi.stockValuation(warehouseId ? Number(warehouseId) : undefined).then(setItems).catch(() => {})
  }, [warehouseId])

  const exportCsv = () => {
    const bom = '﻿'
    const header = 'Product,SKU,Category,Unit,Qty,Cost Price,Total Value'
    const rows = items.map(i => [i.product_name, i.sku, i.category_name, i.unit, i.qty, i.cost_price, i.total_value].join(','))
    const csv = bom + [header, ...rows].join('
')
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'stock-valuation.csv'; a.click()
  }

  const grouped = items.reduce((acc: Record<string, ValuationItem[]>, item) => {
    const key = item.category_name || 'Uncategorized'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})

  const grandTotal = items.reduce((s, i) => s + i.total_value, 0)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Stock Valuation</h1>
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
              {['Product','SKU','Unit','Qty','Cost Price','Total Value'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(grouped).map(([cat, catItems]) => (
              <>
                <tr key={cat} className="bg-gray-100">
                  <td colSpan={6} className="px-4 py-2 text-xs font-semibold text-gray-600 uppercase">{cat}</td>
                </tr>
                {catItems.map((item, i) => (
                  <tr key={i} className="hover:bg-gray-50 divide-y divide-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-800">{item.product_name}</td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.sku || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.unit}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-800">{item.qty}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-700">{fmt(item.cost_price)}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-700">{fmt(item.total_value)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50">
                  <td colSpan={5} className="px-4 py-2 text-xs font-medium text-gray-600 text-right">Subtotal:</td>
                  <td className="px-4 py-2 text-sm font-semibold text-right text-gray-800">{fmt(catItems.reduce((s, i) => s + i.total_value, 0))}</td>
                </tr>
              </>
            ))}
            <tr className="bg-navy-50">
              <td colSpan={5} className="px-4 py-3 font-bold text-gray-800 text-right">Grand Total:</td>
              <td className="px-4 py-3 font-bold text-right text-navy-800">{fmt(grandTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
