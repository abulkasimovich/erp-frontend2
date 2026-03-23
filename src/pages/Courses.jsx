import React, { useEffect, useState } from 'react'
import { coursesApi } from '../api/services'
import { Button, Table, PageHeader, Modal, FormGroup, Input, Select, Textarea, Badge, Confirm } from '../components/ui'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
const LEVEL_LABELS = { BEGINNER: 'Begginer', INTERMEDIATE: "Intermediate", ADVANCED: 'Advanced' }
const LEVEL_COLORS = { BEGINNER: 'green', INTERMEDIATE: 'yellow', ADVANCED: 'red' }
const STATUS_COLORS = { ACTIVE: 'green', INACTIVE: 'red', FREEZE: 'yellow' }
const STATUS_LABELS = { ACTIVE: 'Active', INACTIVE: 'Inactive', FREEZE: 'Frozen' }
const empty = { name: '', description: '', durationMonth: '', durationLesson: '', level: 'BEGINNER', price: '' }

export default function CoursesPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await coursesApi.getAll()
      setData(res.data ?? [])
    } catch {
      toast.error("Ma'lumot yuklanmadi")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true) }
  const openEdit = (row) => {
    setEditing(row)
    setForm({
      name: row.name ?? '',
      description: row.description ?? '',
      durationMonth: row.durationMonth ?? '',
      durationLesson: row.durationLesson ?? '',
      level: row.level ?? 'BEGINNER',
      price: row.price ?? '',
    })
    setModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const payload = { ...form, durationMonth: Number(form.durationMonth), durationLesson: Number(form.durationLesson), price: Number(form.price) }
      if (editing) {
        await coursesApi.update(editing.id, payload)
        toast.success("Yangilandi")
      } else {
        await coursesApi.create(payload)
        toast.success("Yaratildi")
      }
      setModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Xatolik yuz berdi")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await coursesApi.delete(confirm.id)
      toast.success("O'chirildi")
      setConfirm(null)
      load()
    } catch {
      toast.error("O'chirib bo'lmadi")
    } finally {
      setDeleting(false)
    }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const columns = [
    { label: '#', key: 'id', width: 50 },
    { label: 'Course Name', render: r => <span style={{ fontWeight: 600 }}>{r.name}</span> },
    { label: 'Duration', render: r => `${r.durationMonth} month / ${r.durationLesson} hours` },
    { label: 'Level', render: r => <Badge color={LEVEL_COLORS[r.level]}>{LEVEL_LABELS[r.level] ?? r.level}</Badge> },
    { label: "Price", render: r => `${Number(r.price).toLocaleString()} sum` },
    { label: 'Status', render: r => <Badge color={STATUS_COLORS[r.status]}>{STATUS_LABELS[r.status] ?? r.status}</Badge> },
    { label: '', width: 90, render: r => (
      <div style={{ display: 'flex', gap: 4 }}>
        <Button size="sm" variant="secondary" icon={<Pencil size={12} />} onClick={() => openEdit(r)}>Edit</Button>
        <Button size="sm" variant="danger" icon={<Trash2 size={12} />} onClick={() => setConfirm(r)}>Delete</Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Courses"
        subtitle="Manage all courses"
        action={<Button icon={<Plus size={14} />} onClick={openCreate}>Yangi kurs</Button>}
      />

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
        <Table columns={columns} data={data} loading={loading} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Course' : 'New Course'} width={500}>
        <FormGroup label="Course name"><Input value={form.name} onChange={set('name')} placeholder="React.js" /></FormGroup>
        <FormGroup label="Description"><Textarea value={form.description} onChange={set('description')} placeholder="Brief description about the course..." /></FormGroup>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormGroup label="Duration (months)"><Input type="number" min="1" value={form.durationMonth} onChange={set('durationMonth')} placeholder="8" /></FormGroup>
          <FormGroup label="Duration (hours)"><Input type="number" min="1" value={form.durationLesson} onChange={set('durationLesson')} placeholder="4" /></FormGroup>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormGroup label="Level">
            <Select value={form.level} onChange={set('level')}>
              {LEVELS.map(l => <option key={l} value={l}>{LEVEL_LABELS[l]}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Price (sum)"><Input type="number" min="0" value={form.price} onChange={set('price')} placeholder="2400000" /></FormGroup>
        </div>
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
        title="Delete Course"
        description={`Are you sure you want to delete the course "${confirm?.name}"?`}
      />
    </div>
  )
}
