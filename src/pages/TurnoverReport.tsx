import { useEffect, useState } from 'react'
import { invReportsApi } from '@/api/client'

interface TurnoverItem {
  product_name: string; sku: string; category_name: string; total_out: number; cost_value: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function TurnoverReport() {
  const [items, setItems] = useState<TurnoverItem[]>([])
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(String(currentYear))

  useEffect(() => {
    invReportsApi.turnover(Number(year)).then(setItems).catch(() => {})
  }, [year])

  const sorted = [...items].sort((a, b) => b.total_out - a.total_out)

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Turnover Report</h1>
      </div>
      <div className="mb-4">
        <select value={year} onChange={e => setYear(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          {[currentYear, currentYear-1, currentYear-2].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Product','SKU','Category','Total Out (qty)','Cost Value'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.product_name}</td>
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.sku || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{item.category_name}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-800">{item.total_out}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-700">{fmt(item.cost_value)}</td>
              </tr>
            ))}
            {sorted.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">No turnover data</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
