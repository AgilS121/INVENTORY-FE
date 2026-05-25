import { useEffect, useState } from 'react'
import { invReportsApi } from '@/api/client'

interface LowStockItem {
  product_name: string; sku: string; category_name: string
  warehouse_name: string; min_stock: number; qty: number; deficit: number
}

export default function LowStockReport() {
  const [items, setItems] = useState<LowStockItem[]>([])

  useEffect(() => { invReportsApi.lowStock().then(setItems).catch(() => {}) }, [])

  const exportCsv = () => {
    const bom = '﻿'
    const header = 'Product,SKU,Category,Warehouse,Min Stock,Current Qty,Deficit'
    const rows = items.map(i => [i.product_name, i.sku, i.category_name, i.warehouse_name, i.min_stock, i.qty, i.deficit].join(','))
    const csv = bom + [header, ...rows].join('
')
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'low-stock.csv'; a.click()
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Low Stock Report</h1>
        <button onClick={exportCsv} className="border border-gray-300 px-4 py-2 rounded text-sm hover:bg-gray-50">Export CSV</button>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Product','SKU','Category','Warehouse','Min Stock','Current Qty','Deficit'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.product_name}</td>
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.sku || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.category_name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.warehouse_name}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{item.min_stock}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{item.qty}</td>
                <td className="px-4 py-3 text-sm text-right text-red-600 font-medium">{item.deficit}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">No low stock items</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
