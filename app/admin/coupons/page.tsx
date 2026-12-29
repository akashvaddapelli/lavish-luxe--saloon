'use client';
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit2, Eye, EyeOff, Trash2, Search, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { DateTimePicker } from '@/components/ui/date-picker';

interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderValue: number | null;
  maxDiscount: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  validFrom: string | null;
  validUntil: string | null;
}

interface CouponForm {
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: string;
  minOrderValue: string;
  maxDiscount: string;
  maxUses: string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
}

const EMPTY_FORM: CouponForm = {
  code: '', discountType: 'percent', discountValue: '', minOrderValue: '',
  maxDiscount: '', maxUses: '', validFrom: '', validUntil: '', isActive: true,
};

type StatusFilter = 'all' | 'active' | 'expired' | 'disabled';

function getCouponStatus(c: Coupon): 'active' | 'expired' | 'upcoming' | 'disabled' {
  if (!c.isActive) return 'disabled';
  const now = new Date().toISOString();
  if (c.validUntil && now > c.validUntil) return 'expired';
  if (c.validFrom && now < c.validFrom) return 'upcoming';
  return 'active';
}

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  active:   { bg: 'var(--clay-subtle)', color: '#3D6A2D', label: 'Active' },
  expired:  { bg: '#FFF3E0', color: '#B07A4F', label: 'Expired' },
  upcoming: { bg: '#E8F0FE', color: '#1A4A8A', label: 'Upcoming' },
  disabled: { bg: 'var(--bg-elevated)', color: 'var(--text-muted)', label: 'Disabled' },
};

const isoToLocal = (iso: string | null): string => (iso ? iso.slice(0, 16) : '');
const localToIso = (local: string): string | null => (local ? new Date(local).toISOString() : null);

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fmtDiscount(c: Coupon): string {
  return c.discountType === 'percent'
    ? `${c.discountValue}%`
    : `₹${Number(c.discountValue).toLocaleString('en-IN')}`;
}

export default function AdminCoupons() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponForm>(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { data: coupons, isLoading, isError } = useQuery<Coupon[]>({
    queryKey: ['admin-coupons', statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      return fetch(`/api/admin/coupons?${params}`).then(r => {
        if (!r.ok) throw new Error('Failed to load coupons');
        return r.json();
      });
    },
  });

  const filtered = useMemo(() => {
    if (!coupons) return [];
    if (!search.trim()) return coupons;
    const q = search.trim().toUpperCase();
    return coupons.filter(c => c.code.includes(q));
  }, [coupons, search]);

  const upsert = useMutation({
    mutationFn: (payload: CouponForm & { id?: string }) => {
      const body = {
        code: payload.code.trim().toUpperCase(),
        discountType: payload.discountType,
        discountValue: payload.discountValue,
        minOrderValue: payload.minOrderValue || null,
        maxDiscount: payload.maxDiscount || null,
        maxUses: payload.maxUses || null,
        validFrom: localToIso(payload.validFrom),
        validUntil: localToIso(payload.validUntil),
        isActive: payload.isActive,
      };
      const url = payload.id ? `/api/admin/coupons/${payload.id}` : '/api/admin/coupons';
      const method = payload.id ? 'PATCH' : 'POST';
      return fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then(async r => {
        if (!r.ok) {
          const data = await r.json();
          throw new Error(data.error ?? 'Failed to save');
        }
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
      closeModal();
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      fetch(`/api/admin/coupons/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      }).then(r => { if (!r.ok) throw new Error('Failed'); }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-coupons'] }),
    onError: () => toast.error('Failed to update coupon'),
  });

  const deleteCoupon = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' }).then(async r => {
        if (!r.ok) {
          const data = await r.json();
          throw new Error(data.error ?? 'Failed to delete');
        }
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
      setDeleteConfirm(null);
      toast.success('Coupon deleted');
    },
    onError: (e: Error) => {
      setDeleteConfirm(null);
      toast.error(e.message);
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (c: Coupon) => {
    setEditing(c);
    setForm({
      code: c.code,
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      minOrderValue: c.minOrderValue != null ? String(c.minOrderValue) : '',
      maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : '',
      maxUses: c.maxUses != null ? String(c.maxUses) : '',
      validFrom: isoToLocal(c.validFrom),
      validUntil: isoToLocal(c.validUntil),
      isActive: c.isActive,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    backgroundColor: active ? 'var(--clay)' : 'var(--bg-surface)',
    color: active ? 'var(--text-on-clay)' : 'var(--text-secondary)',
    border: `1px solid ${active ? 'var(--clay)' : 'var(--border-default)'}`,
  });

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-input)',
    border: '1.5px solid var(--border-default)',
    color: 'var(--text-primary)',
  };

  const TABS: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'expired', label: 'Expired' },
    { key: 'disabled', label: 'Disabled' },
  ];

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="max-w-[1100px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Tag size={20} style={{ color: 'var(--clay)' }} />
                <h1 className="font-headline text-2xl" style={{ color: 'var(--text-primary)', fontWeight: 600, letterSpacing: '0.04em' }}>
                  Coupons
                </h1>
              </div>
              <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
                Create and manage discount coupons
              </p>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 font-body text-sm px-4 py-2.5 rounded-xl min-h-[40px]"
              style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}
            >
              <Plus size={14} /> New Coupon
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="flex gap-2 overflow-x-auto pb-1 flex-shrink-0">
              {TABS.map(t => (
                <button
                  key={t.key}
                  onClick={() => setStatusFilter(t.key)}
                  className="font-body text-sm px-4 py-2 rounded-full whitespace-nowrap min-h-[36px]"
                  style={tabStyle(statusFilter === t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-0">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by code…"
                className="w-full h-9 pl-8 pr-3 rounded-xl font-body text-sm focus:outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-default)', backgroundColor: 'var(--bg-elevated)' }}>
                    {['Code', 'Discount', 'Min Order', 'Max Discount', 'Usage', 'Valid Until', 'Status', ''].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-body text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>
                        Loading…
                      </td>
                    </tr>
                  )}
                  {isError && (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center font-body text-sm" style={{ color: '#C0392B' }}>
                        Failed to load coupons. Please refresh.
                      </td>
                    </tr>
                  )}
                  {!isLoading && !isError && filtered.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <Tag size={28} className="mx-auto mb-2 opacity-30" style={{ color: 'var(--text-muted)' }} />
                        <p className="font-body text-sm" style={{ color: 'var(--text-muted)' }}>
                          {search ? 'No coupons match your search' : 'No coupons yet — create one to get started'}
                        </p>
                      </td>
                    </tr>
                  )}
                  {filtered.map(c => {
                    const st = getCouponStatus(c);
                    const stStyle = STATUS_STYLE[st];
                    return (
                      <tr key={c.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                        <td className="px-4 py-3">
                          <span className="font-mono text-sm font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                            {c.code}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-body text-sm font-semibold" style={{ color: 'var(--clay)' }}>
                            {fmtDiscount(c)}
                          </span>
                          <span className="font-body text-xs ml-1" style={{ color: 'var(--text-muted)' }}>
                            {c.discountType}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {c.minOrderValue != null ? `₹${Number(c.minOrderValue).toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {c.maxDiscount != null ? `₹${Number(c.maxDiscount).toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
                          <span style={{ color: c.usedCount > 0 ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: c.usedCount > 0 ? 500 : 400 }}>
                            {c.usedCount}
                          </span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {c.maxUses != null ? ` / ${c.maxUses}` : ' / ∞'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {fmtDate(c.validUntil)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="font-body text-[11px] px-2 py-1 rounded-full"
                            style={{ backgroundColor: stStyle.bg, color: stStyle.color, fontWeight: 500 }}
                          >
                            {stStyle.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => toggleActive.mutate({ id: c.id, isActive: !c.isActive })}
                              title={c.isActive ? 'Deactivate' : 'Activate'}
                              className="p-1.5 rounded transition-all hover:opacity-70"
                              style={{ color: c.isActive ? '#3D6A2D' : 'var(--text-muted)' }}
                            >
                              {c.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                            </button>
                            <button
                              onClick={() => openEdit(c)}
                              title="Edit"
                              className="p-1.5 rounded transition-all hover:opacity-70"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              <Edit2 size={14} />
                            </button>
                            {c.usedCount === 0 && (
                              <button
                                onClick={() => setDeleteConfirm(c.id)}
                                title="Delete"
                                className="p-1.5 rounded transition-all hover:opacity-70"
                                style={{ color: '#C0392B' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {filtered.length > 0 && (
            <p className="font-body text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
              {filtered.length} coupon{filtered.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Create / Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-start justify-center px-4 py-8 overflow-y-auto" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="w-full max-w-md rounded-2xl p-6 my-auto" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <h2 className="font-headline text-xl mb-5" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {editing ? 'Edit Coupon' : 'New Coupon'}
              </h2>

              {editing && (
                <div className="mb-4 px-3 py-2 rounded-xl font-body text-xs" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
                  Used <strong style={{ color: 'var(--text-primary)' }}>{editing.usedCount}</strong> time{editing.usedCount !== 1 ? 's' : ''} — usage count is preserved
                </div>
              )}

              <div className="space-y-4">
                <FF label="Coupon Code" value={form.code} onChange={v => setForm(f => ({ ...f, code: v.toUpperCase() }))} placeholder="e.g. SUMMER20" />

                <div>
                  <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Discount Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['percent', 'flat'] as const).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, discountType: t }))}
                        className="font-body text-sm py-2.5 rounded-xl min-h-[40px]"
                        style={{
                          backgroundColor: form.discountType === t ? 'var(--clay)' : 'var(--bg-input)',
                          color: form.discountType === t ? 'var(--text-on-clay)' : 'var(--text-secondary)',
                          border: `1.5px solid ${form.discountType === t ? 'var(--clay)' : 'var(--border-default)'}`,
                          fontWeight: form.discountType === t ? 500 : 400,
                        }}
                      >
                        {t === 'percent' ? 'Percentage (%)' : 'Flat Amount (₹)'}
                      </button>
                    ))}
                  </div>
                </div>

                <FF
                  label={form.discountType === 'percent' ? 'Discount Value (%)' : 'Discount Value (₹)'}
                  value={form.discountValue}
                  onChange={v => setForm(f => ({ ...f, discountValue: v }))}
                  type="number"
                  placeholder={form.discountType === 'percent' ? '0–100' : 'e.g. 200'}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FF label="Min Order (₹) optional" value={form.minOrderValue} onChange={v => setForm(f => ({ ...f, minOrderValue: v }))} type="number" placeholder="—" />
                  <FF label="Max Discount (₹) optional" value={form.maxDiscount} onChange={v => setForm(f => ({ ...f, maxDiscount: v }))} type="number" placeholder="—" />
                </div>

                <FF label="Max Uses (optional)" value={form.maxUses} onChange={v => setForm(f => ({ ...f, maxUses: v }))} type="number" placeholder="Unlimited" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Start Date (optional)</label>
                    <DateTimePicker value={form.validFrom} onChange={v => setForm(f => ({ ...f, validFrom: v }))} />
                  </div>
                  <div>
                    <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>End Date (optional)</label>
                    <DateTimePicker value={form.validUntil} onChange={v => setForm(f => ({ ...f, validUntil: v }))} />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  <span className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>Active (available for use immediately)</span>
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeModal}
                  className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px]"
                  style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => upsert.mutate({ ...form, ...(editing ? { id: editing.id } : {}) })}
                  disabled={!form.code || !form.discountValue || upsert.isPending}
                  className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px] disabled:opacity-40"
                  style={{ backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)', fontWeight: 500 }}
                >
                  {upsert.isPending ? 'Saving…' : editing ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
            <div className="w-full max-w-sm rounded-2xl p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <h2 className="font-headline text-lg mb-2" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Delete Coupon?</h2>
              <p className="font-body text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
                This cannot be undone. The coupon will be permanently removed.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px]"
                  style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteCoupon.mutate(deleteConfirm)}
                  disabled={deleteCoupon.isPending}
                  className="flex-1 font-body text-sm py-3 rounded-full min-h-[48px] disabled:opacity-40"
                  style={{ backgroundColor: '#C0392B', color: '#fff', fontWeight: 500 }}
                >
                  {deleteCoupon.isPending ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </AdminLayout>
    </AdminGuard>
  );
}

function FF({
  label, value, onChange, type = 'text', placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="font-body text-xs block mb-1.5" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3 rounded-xl font-body text-sm focus:outline-none"
        style={{ backgroundColor: 'var(--bg-input)', border: '1.5px solid var(--border-default)', color: 'var(--text-primary)' }}
      />
    </div>
  );
}
