import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Sidebar from '@/components/Sidebar'
import AlertBanner from '@/components/AlertBanner'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Products from '@/pages/Products'
import Categories from '@/pages/Categories'
import Warehouses from '@/pages/Warehouses'
import StockLevels from '@/pages/StockLevels'
import Movements from '@/pages/Movements'
import StockValuation from '@/pages/StockValuation'
import LowStockReport from '@/pages/LowStockReport'
import MovementSummary from '@/pages/MovementSummary'
import TurnoverReport from '@/pages/TurnoverReport'

function AppShell() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <AlertBanner />
        <main className="flex-1 bg-gray-100 overflow-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/warehouses" element={<Warehouses />} />
            <Route path="/stock" element={<StockLevels />} />
            <Route path="/movements" element={<Movements />} />
            <Route path="/reports/valuation" element={<StockValuation />} />
            <Route path="/reports/low-stock" element={<LowStockReport />} />
            <Route path="/reports/movement" element={<MovementSummary />} />
            <Route path="/reports/turnover" element={<TurnoverReport />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function RootRouter() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={user ? <AppShell /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RootRouter />
      </BrowserRouter>
    </AuthProvider>
  )
}
