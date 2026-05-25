import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

const sections = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard' }],
  },
  {
    label: 'Master Data',
    items: [
      { to: '/products',   label: 'Products' },
      { to: '/categories', label: 'Categories' },
      { to: '/warehouses', label: 'Warehouses' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/stock',     label: 'Stock Levels' },
      { to: '/movements', label: 'Movements' },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/reports/valuation',  label: 'Stock Valuation' },
      { to: '/reports/low-stock',  label: 'Low Stock' },
      { to: '/reports/movement',   label: 'Movement Summary' },
      { to: '/reports/turnover',   label: 'Turnover' },
    ],
  },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="w-56 min-h-screen flex flex-col" style={{ backgroundColor: '#1e3a5f' }}>
      <div className="px-5 py-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-white font-display font-bold text-lg leading-tight">Inventory</p>
        <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>feel-inventory-be</p>
      </div>
      <nav className="flex-1 py-4 px-2 space-y-4">
        {sections.map((section, si) => (
          <div key={si}>
            <p className="text-xs font-medium uppercase tracking-wider px-3 mb-1" style={{ color: 'rgba(255,255,255,0.45)' }}>{section.label}</p>
            <div className="space-y-0.5">
              {section.items.map(n => (
                <NavLink key={n.to} to={n.to}
                  className={({ isActive }) =>
                    `flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'text-white font-medium' : 'hover:text-white'}`
                  }
                  style={({ isActive }) => isActive
                    ? { backgroundColor: 'rgba(255,255,255,0.15)' }
                    : { color: 'rgba(255,255,255,0.7)' }
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-4 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-xs truncate mb-2" style={{ color: 'rgba(255,255,255,0.5)' }}>{user?.email}</p>
        <button onClick={() => { logout(); navigate('/login') }} className="text-xs text-danger-500 hover:text-danger-400">Sign out</button>
      </div>
    </aside>
  )
}
