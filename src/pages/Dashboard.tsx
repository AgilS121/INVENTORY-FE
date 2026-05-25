import { useEffect, useState } from 'react'
import { invReportsApi } from '@/api/client'
import { useNavigate } from 'react-router-dom'

interface DashboardData {
  total_products: number
  total_warehouses: number
  total_stock_value: number
  low_stock_count: number
  recent_movements: RecentMovement[]
}

interface RecentMovement {
  id: number
  ref_no: string
  product_name: string
  warehouse_name: string
  movement_type: string
  qty: number
  created_at: string
}

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function Card({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-card p-5">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-display font-bold mt-1 ${color ?? 'text-navy-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

const typeBadge: Record<string, string> = {
  in:         'bg-green-100 text-green-700',
  out:        'bg-red-100 text-red-700',
  transfer:   'bg-blue-100 text-blue-700',
  adjustment: 'bg-amber-100 text-amber-700',
  opname:     'bg-purple-100 text-purple-700',
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [d, setD] = useState<DashboardData | null>(null)

  useEffect(() => {
    invReportsApi.dashboard().then(setD).catch(() => {})
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
      </div>
      {d ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card label="Total Products"    value={d.total_products} />
            <Card label="Total Warehouses"  value={d.total_warehouses} />
            <Card label="Total Stock Value" value={fmt(d.total_stock_value)} />
            <Card label="Low Stock Items"   value={d.low_stock_count} color={d.low_stock_count > 0 ? 'text-red-600' : undefined} />
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Recent Movements</h2>
              <div className="flex gap-2">
                <button onClick={() => navigate('/movements')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
                  Record Movement
                </button>
                <button onClick={() => navigate('/reports/low-stock')}
                  className="border border-gray-300 px-4 py-2 rounded text-sm hover:bg-gray-50">
                  View Low Stock
                </button>
              </div>
            </div>
            {d.recent_movements && d.recent_movements.length > 0 ? (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ref No</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Warehouse</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {d.recent_movements.map(m => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-mono text-gray-700">{m.ref_no}</td>
                      <td className="px-4 py-3 text-sm text-gray-800">{m.product_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{m.warehouse_name}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadge[m.movement_type] ?? 'bg-gray-100 text-gray-600'}`}>
                          {m.movement_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-800">{m.qty}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{new Date(m.created_at).toLocaleDateString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">No recent movements</p>
            )}
          </div>
        </>
      ) : (
        <p className="text-gray-400 text-sm">Loading...</p>
      )}
    </div>
  )
}
