import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { categoriesApi } from '@/api/client'

interface Category { id: number; name: string; description: string }

export default function Categories() {
  const [cats, setCats] = useState<Category[]>([])
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [editForm, setEditForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = () => categoriesApi.list().then(setCats).catch(() => {})
  useEffect(() => { load() }, [])

  const add = async (e: FormEvent) => {
    e.preventDefault(); setAdding(true)
    try { await categoriesApi.create({ name: newName, description: newDesc }); setNewName(''); setNewDesc(''); load() }
    catch { /* ignore */ }
    finally { setAdding(false) }
  }

  const openEdit = (c: Category) => { setEditing(c); setEditForm({ name: c.name, description: c.description ?? '' }) }

  const saveEdit = async (e: FormEvent) => {
    e.preventDefault(); if (!editing) return; setSaving(true)
    try { await categoriesApi.update(editing.id, editForm); setEditing(null); load() }
    catch { /* ignore */ }
    finally { setSaving(false) }
  }

  const del = async (id: number) => {
    if (!confirm('Delete this category?')) return
    await categoriesApi.delete(id); load()
  }
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
      </div>
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <p className="text-sm font-medium text-gray-700 mb-3">Add New Category</p>
        <form onSubmit={add} className="flex gap-3 flex-wrap">
          <input required value={newName} onChange={e => setNewName(e.target.value)} placeholder="Category name *"
            className="border border-gray-300 rounded px-3 py-2 text-sm w-48 focus:outline-none" />
          <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description"
            className="border border-gray-300 rounded px-3 py-2 text-sm flex-1 min-w-48 focus:outline-none" />
          <button type="submit" disabled={adding} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50">
            {adding ? 'Adding...' : 'Add'}
          </button>
        </form>
      </div>
      <div className="bg-white rounded-lg shadow overflow-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cats.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-gray-800">{c.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{c.description || '—'}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => openEdit(c)} className="text-xs text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => del(c.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-400 text-sm">No categories yet</td></tr>}
          </tbody>
        </table>
      </div>
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-auto py-10">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">Edit Category</h2>
              <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            <form onSubmit={saveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                <input required value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <input value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="border border-gray-300 px-4 py-2 rounded text-sm">Cancel</button>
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
