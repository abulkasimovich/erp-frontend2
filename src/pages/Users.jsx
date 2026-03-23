import React, { useEffect, useState } from 'react'
import { usersApi } from '../api/services'
import { Button, Table, PageHeader, Modal, FormGroup, Input, Select, Badge, Confirm } from '../components/ui'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLES = ['ADMIN', 'SUPERADMIN', 'TEACHER', 'MANAGEMENT', 'ADMINSTRATOR']
const STATUS_COLORS = { ACTIVE: 'green', INACTIVE: 'red', FREEZE: 'yellow' }
const STATUS_LABELS = { ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE', FREEZE: 'FREEZE' }

const empty = { fullName: '', email: '', password: '', role: 'ADMIN', position: '', hire_date: '', address: '' }

export default function UsersPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [photo, setPhoto] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await usersApi.getAll()
      setData(res.data ?? [])
    } catch {
      toast.error("Data not loaded.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(empty)
    setPhoto(null)
    setModal(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({
      fullName: row.fullName ?? '',
      email: row.email ?? '',
      password: '',
      role: row.role ?? 'ADMIN',
      position: row.position ?? '',
      hire_date: row.hire_date?.slice(0, 10) ?? '',
      address: row.address ?? '',
    })
    setPhoto(null)
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v) })
      if (photo) fd.append('photo', photo)
      if (editing) {
        await usersApi.update(editing.id, fd)
        toast.success("Yangilandi")
      } else {
        await usersApi.create(fd)
        toast.success("Yaratildi")
      }
      setModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message ?? "ERROR SYSTEMS")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await usersApi.delete(confirm.id)
      toast.success("deleted")
      setConfirm(null)
      load()
    } catch {
      toast.error("Do not deleted")
    } finally {
      setDeleting(false)
    }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const columns = [
    { label: '#', key: 'id', width: 50 },
    { label: 'Full name', render: r => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
          {r.fullName?.[0]}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{r.fullName}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>{r.email}</div>
        </div>
      </div>
    )},
    { label: 'Position', key: 'position' },
    { label: 'Role', render: r => <Badge color="blue">{r.role}</Badge> },
    { label: 'Status', render: r => <Badge color={STATUS_COLORS[r.status]}>{STATUS_LABELS[r.status] ?? r.status}</Badge> },
    { label: 'Added', render: r => r.hire_date?.slice(0, 10) },
    { label: '', width: 90, render: r => (
      <div style={{ display: 'flex', gap: 4 }}>
        <Button size="sm" variant="secondary" icon={<Pencil size={12} />} onClick={() => openEdit(r)}>Edit</Button>
        <Button size="sm" variant="danger" icon={<Trash2 size={12} />} onClick={() => setConfirm(r)}></Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="USERS"
        subtitle="System user management"
        action={<Button icon={<Plus size={14} />} onClick={openCreate}>New user</Button>}
      />

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit user' : 'New user'} width={520}>
        <FormGroup label="Full name"><Input value={form.fullName} onChange={set('fullName')} placeholder="Ali Valiyev" /></FormGroup>
        <FormGroup label="Email"><Input type="email" value={form.email} onChange={set('email')} placeholder="ali@gmail.com" /></FormGroup>
        <FormGroup label={editing ? "New password (optional)" : "Password"}><Input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" /></FormGroup>
        <FormGroup label="Position"><Input value={form.position} onChange={set('position')} placeholder="System administrator" /></FormGroup>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormGroup label="Rol">
            <Select value={form.role} onChange={set('role')}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Date of employment"><Input type="date" value={form.hire_date} onChange={set('hire_date')} /></FormGroup>
        </div>
        <FormGroup label="Address"><Input value={form.address} onChange={set('address')} placeholder="Toshkent, Yunusobod" /></FormGroup>
        <FormGroup label="Photo">
          <Input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />
        </FormGroup>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
          <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
          <Button loading={saving} onClick={handleSave}>{editing ? 'Save' : 'Create'}</Button>
        </div>
      </Modal>

      <Confirm
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        description={`Are you sure you want to delete "${confirm?.fullName}"? This action cannot be undone.`}
      />
    </div>
  )
}
