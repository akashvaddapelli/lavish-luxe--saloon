'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ServiceForm {
  name: string; description: string; price: string; durationMinutes: string;
  categoryId: string; imageUrl: string; isPopular: boolean;
}
const EMPTY: ServiceForm = { name: '', description: '', price: '', durationMinutes: '', categoryId: '', imageUrl: '', isPopular: false };

export default function AdminServices() {
  const qc = useQueryClient();
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<ServiceForm>(EMPTY);

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => fetch('/api/categories').then(r => r.json()),
  });

  const { data: services } = useQuery({
    queryKey: ['admin-services', activeCat],
    queryFn: () => fetch(`/api/admin/services${activeCat ? `?category=${activeCat}` : ''}`).then(r => r.json()),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      fetch(`/api/admin/services/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive }) }).then(r => { if (!r.ok) throw new Error('Failed'); }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-services'] }),
    onError: () => toast.error('Failed to update'),
  });

  const upsert = useMutation({
    mutationFn: (d: ServiceForm & { id?: string }) => {
      const url = d.id ? `/api/admin/services/${d.id}` : '/api/admin/services';
      const method = d.id ? 'PATCH' : 'POST';
      return fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: d.name, description: d.description || null, price: parseFloat(d.price), durationMinutes: parseInt(d.durationMinutes), categoryId: d.categoryId, imageUrl: d.imageUrl || null, isPopular: d.isPopular }) }).then(r => { if (!r.ok) throw new Error('Failed'); });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-services'] });
      setShowModal(false); setEditing(null); setForm(EMPTY);
      toast.success(editing ? 'Service updated' : 'Service created');
    },
    onError: () => toast.error('Failed to save service'),
  });

  const openEdit = (s: any) => {
    setEditing(s);
    setForm({ name: s.name, description: s.description ?? '', price: String(s.price), durationMinutes: String(s.durationMinutes), categoryId: s.categoryId ?? '', imageUrl: s.imageUrl ?? '', isPopular: s.isPopular ?? false });
    setShowModal(true);
  };

  const tabStyle = (active: boolean) => ({
    backgroundColor: active ? 'var(--clay)' : 'var(--bg-surface)',
    color: active ? 'var(--text-on-clay)' : 'var(--text-secondary)',
    border: `1px solid ${active ? 'var(--clay)' : 'var(--border-default)'}`,
  } as React.CSSProperties);

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="max-w-[1000px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-headline text-2xl mb-1" style={{ color: 'var(--text-primary)', fontWeight: 600, letterSpacing: '0.04em' }}>Services</h1>
              <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Manage your salon&apos;s service catalog</p>
            </div>
            <button onClick={() => { setEditing(null); setForm({ ...EMPTY, categoryId: activeCat ?? categories?.[0]?.id ?? '' }); setShowModal(true); }} className="flex items-center gap-2 font-body text-sm px-4 py-2.5 rounded-xl min-h-[40px]" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
              <Plus size={14} /> New Service
            </button>
          </div>

          <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
            <button onClick={() => setActiveCat(null)} className="font-body text-sm px-4 py-2 rounded-full whitespace-nowrap min-h-[36px]" style={tabStyle(!activeCat)}>All</button>
            {categories?.map((c: any) => (
              <button key={c.id} onClick={() => setActiveCat(c.id)} className="font-body text-sm px-4 py-2 rounded-full whitespace-nowrap min-h-[36px]" style={tabStyle(activeCat === c.id)}>{c.name}</button>
            ))}
          </div>

          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-default)', backgroundColor: 'var(--bg-elevated)' }}>
                  {['Service', 'Category', 'Price', 'Duration', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-body text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {services?.map((s: any) => (
                  <tr key={s.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                    <td className="px-4 py-3">
                      <span className="font-body text-sm block" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.name}</span>
                      {s.isPopular && <span className="font-body text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--clay-subtle)', color: 'var(--clay)' }}>Popular</span>}
                    </td>
                    <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{s.categoryName ?? '—'}</td>
                    <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>₹{Number(s.price).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{s.durationMinutes} min</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive.mutate({ id: s.id, isActive: !s.isActive })} className="flex items-center gap-1 font-body text-xs">
                        {s.isActive ? <><Eye size={12} style={{ color: '#3D6A2D' }} /><span style={{ color: '#3D6A2D' }}>Active</span></> : <><EyeOff size={12} style={{ color: 'var(--text-muted)' }} /><span style={{ color: 'var(--text-muted)' }}>Inactive</span></>}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openEdit(s)} className="p-1.5 rounded transition-all hover:opacity-70" style={{ color: 'var(--text-secondary)' }}><Edit2 size={14} /></button>
                    </td>
                  </tr>
                ))}
                {!services?.length && <tr><td colSpan={6} className="px-4 py-10 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>No services</td></tr>}
              </tbody>
            </table>
            </div>
          </div>

          {showModal && (
            <div className="fixed inset-0 z-50 flex items-start justify-center px-4 py-8 overflow-y-auto" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
              <div className="w-full max-w-md rounded-2xl p-6 my-auto" style={{ backgroundColor: 'var(--bg-surface)' }}>
                <h2 className="font-headline text-xl mb-5" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{editing ? 'Edit Service' : 'New Service'}</h2>
                <div className="space-y-4">
                  <FF label="Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
                  <FF label="Description" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} />
                  <div className="grid grid-cols-2 gap-4">
                    <FF label="Price (₹)" value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} type="number" />
                    <FF label="Duration (min)" value={form.durationMinutes} onChange={v => setForm(f => ({ ...f, durationMinutes: v }))} type="number" />
                  </div>
                  <div>
                    <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Category</label>
                    <Select value={form.categoryId ?? ''} onValueChange={v => setForm(f => ({ ...f, categoryId: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <FF label="Image URL (optional)" value={form.imageUrl} onChange={v => setForm(f => ({ ...f, imageUrl: v }))} />
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isPopular} onChange={e => setForm(f => ({ ...f, isPopular: e.target.checked }))} />
                    <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Mark as Popular</span>
                  </label>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => { setShowModal(false); setEditing(null); setForm(EMPTY); }} className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px]" style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)' }}>Cancel</button>
                  <button onClick={() => upsert.mutate({ ...form, ...(editing ? { id: editing.id } : {}) })} disabled={!form.name || !form.price || !form.durationMinutes || !form.categoryId || upsert.isPending} className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px] disabled:opacity-40" style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}>
                    {upsert.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Create Service'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}

function FF({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} className="w-full h-10 px-3 rounded-xl font-body text-sm focus:outline-none" style={{ backgroundColor: 'var(--bg-input)', border: '1.5px solid var(--border-default)', color: 'var(--text-primary)' }} />
    </div>
  );
}
