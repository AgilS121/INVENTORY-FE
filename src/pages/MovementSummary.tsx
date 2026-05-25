import { useEffect, useState } from 'react'
import { invReportsApi } from '@/api/client'

interface SummaryItem {
  product_name: string; sku: string; total_in: number; total_out: number; net: number
}

export default function MovementSummary() {
  const [items, setItems] = useState<SummaryItem[]>([])
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(String(currentYear))
  const [month, setMonth] = useState('')

  useEffect(() => {
    invReportsApi.movementSummary(Number(year), month ? Number(month) : undefined).then(setItems).catch(() => {})
  }, [year, month])

  const netColor = (net: number) => net > 0 ? 'text-green-600' : net < 0 ? 'text-red-600' : 'text-gray-500'

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Movement Summary</h1>
      </div>
      <div className="flex gap-3 mb-4">
        <select value={year} onChange={e => setYear(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          {[currentYear, currentYear-1, currentYear-2].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={month} onChange={e => setMonth(e.target.value)} className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
          <option value="">All Months</option>
          {Array.from({length:12},(_,i)=>i+1).map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Product','SKU','Total In','Total Out','Net'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{item.product_name}</td>
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.sku || '—'}</td>
                <td className="px-4 py-3 text-sm text-right text-green-600">{item.total_in}</td>
                <td className="px-4 py-3 text-sm text-right text-red-600">{item.total_out}</td>
                <td className={'px-4 py-3 text-sm text-right font-medium ' + netColor(item.net)}>{item.net}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">No data for selected period</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
