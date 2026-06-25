import { useState, useEffect } from 'react'
import './App.css'

const API = '/api/items'

export default function App() {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // Form tạo / sửa
  const [form, setForm]       = useState({ name: '', description: '' })
  const [editing, setEditing] = useState(null) // item đang sửa
  const [saving, setSaving]   = useState(false)

  // ── Fetch ────────────────────────────────────────────────────
  const fetchItems = async () => {
    try {
      const res = await fetch(API)
      if (!res.ok) throw new Error('Lỗi tải dữ liệu')
      setItems(await res.json())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchItems() }, [])

  // ── Create / Update ──────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    setError(null)

    const url    = editing ? `${API}/${editing.id}` : API
    const method = editing ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const body = await res.json()
        throw new Error(Object.values(body.errors ?? {}).flat().join(', ') || 'Lỗi lưu dữ liệu')
      }
      resetForm()
      await fetchItems()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // ── Delete ───────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!confirm('Xóa item này?')) return
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Xóa thất bại')
      setItems(prev => prev.filter(i => i.id !== id))
    } catch (e) {
      setError(e.message)
    }
  }

  // ── Edit ─────────────────────────────────────────────────────
  const startEdit = (item) => {
    setEditing(item)
    setForm({ name: item.name, description: item.description ?? '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setEditing(null)
    setForm({ name: '', description: '' })
  }

  // ── UI ───────────────────────────────────────────────────────
  return (
    <div className="container">
      <header>
        <h1>📋 Item Manager</h1>
        <p className="subtitle">Laravel API + React</p>
      </header>

      {/* Form */}
      <section className="card">
        <h2>{editing ? `✏️ Sửa: ${editing.name}` : '➕ Thêm item mới'}</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Tên item *"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            disabled={saving}
            required
          />
          <textarea
            placeholder="Mô tả (tùy chọn)"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            disabled={saving}
            rows={3}
          />
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={saving || !form.name.trim()}>
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Thêm'}
            </button>
            {editing && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Hủy
              </button>
            )}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      {/* List */}
      <section className="card">
        <h2>Danh sách ({items.length})</h2>
        {loading ? (
          <p className="hint">Đang tải...</p>
        ) : items.length === 0 ? (
          <p className="hint">Chưa có item nào. Thêm item đầu tiên!</p>
        ) : (
          <ul className="item-list">
            {items.map(item => (
              <li key={item.id} className={`item ${editing?.id === item.id ? 'editing' : ''}`}>
                <div className="item-content">
                  <strong>{item.name}</strong>
                  {item.description && <p>{item.description}</p>}
                  <span className="item-date">
                    {new Date(item.created_at).toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="item-actions">
                  <button className="btn-edit" onClick={() => startEdit(item)} title="Sửa">✏️</button>
                  <button className="btn-delete" onClick={() => handleDelete(item.id)} title="Xóa">🗑</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
