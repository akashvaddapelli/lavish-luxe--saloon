'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { format, parseISO } from 'date-fns';
import { Search, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import Pagination from '@/components/admin/Pagination';

const STATUS_OPTIONS = ['all', 'confirmed', 'completed', 'cancelled', 'no_show'];
const STATUS_COLORS: Record<string, string> = {
  confirmed: '#3D6A2D', completed: '#1A4A8A', cancelled: '#C0392B', pending: '#B07A4F', no_show: '#6B5B4A',
};
const PAGE_SIZE = 5;

export default function AdminBookings() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const setStatusFilterAndResetPage = (v: string) => { setStatusFilter(v); setPage(1); };
  const setDateFromAndResetPage = (v: string) => { setDateFrom(v); setPage(1); };
  const setDateToAndResetPage = (v: string) => { setDateTo(v); setPage(1); };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-bookings', statusFilter, dateFrom, dateTo, page],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);
      params.set('page', String(page));
      params.set('limit', String(PAGE_SIZE));
      return fetch(`/api/admin/bookings?${params}`).then(r => {
        if (!r.ok) throw new Error('Failed to load bookings');
        return r.json();
      });
    },
    placeholderData: keepPreviousData,
  });

  const bookings = data?.data ?? [];
  const pagination = data?.pagination ?? { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 };

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      fetch(`/api/admin/bookings/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }).then(r => { if (!r.ok) throw new Error('Failed'); }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-bookings'] }); toast.success('Status updated'); },
    onError: () => toast.error('Failed to update status'),
  });

  const filtered = bookings.filter((b: any) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return b.customerName?.toLowerCase().includes(q) || b.customerPhone?.includes(q) || b.bookingRef?.toLowerCase().includes(q);
  });

  const exportCSV = () => {
    const rows = [
      ['Ref', 'Customer', 'Phone', 'Date', 'Time', 'Amount', 'Status'],
      ...filtered.map((b: any) => [b.bookingRef, b.customerName, b.customerPhone, b.bookingDate, b.bookingTime, b.amount, b.status]),
    ];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'bookings.csv' });
    a.click();
  };

  const inputStyle = { backgroundColor: 'var(--bg-surface)', border: '1.5px solid var(--border-default)', color: 'var(--text-primary)' } as React.CSSProperties;

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-headline text-2xl mb-1" style={{ color: 'var(--text-primary)', fontWeight: 600, letterSpacing: '0.04em' }}>Bookings</h1>
              <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>View and manage all customer bookings</p>
            </div>
            <button onClick={exportCSV} className="flex items-center gap-2 font-body text-sm px-4 py-2.5 rounded-xl min-h-[40px]" style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface)' }}>
              <Download size={14} /> Export CSV
            </button>
          </div>

          <div className="flex flex-wrap gap-3 mb-5">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, phone, ref..." className="w-full h-10 pl-9 pr-4 rounded-xl font-body text-sm focus:outline-none" style={inputStyle} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilterAndResetPage}>
              <SelectTrigger className="w-[160px] flex-shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(s => (
                  <SelectItem key={s} value={s}>{s === 'all' ? 'All Statuses' : s.replace('_', ' ')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DatePicker value={dateFrom} onChange={setDateFromAndResetPage} placeholder="From date" />
            <DatePicker value={dateTo} onChange={setDateToAndResetPage} placeholder="To date" />
          </div>

          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-default)', backgroundColor: 'var(--bg-elevated)' }}>
                    {['Ref', 'Customer', 'Phone', 'Service', 'Date', 'Time', 'Amount', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-body text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isLoading && (
                    <tr><td colSpan={9} className="px-4 py-12 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>Loading bookings…</td></tr>
                  )}
                  {isError && (
                    <tr><td colSpan={9} className="px-4 py-12 text-center font-body text-sm" style={{ color: '#C0392B' }}>Failed to load bookings. Please try again.</td></tr>
                  )}
                  {!isLoading && !isError && filtered.map((b: any) => (
                    <tr key={b.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                      <td className="px-4 py-3 font-body text-xs" style={{ color: 'var(--text-muted)' }}>{b.bookingRef}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{b.customerName}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b.customerPhone}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b.serviceName ?? '—'}</td>
                      <td className="px-4 py-3 font-body text-sm whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{b.bookingDate ? format(parseISO(b.bookingDate), 'MMM d, yyyy') : '—'}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b.bookingTime}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>₹{Number(b.amount ?? 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className="font-body text-xs px-2.5 py-1 rounded-full capitalize whitespace-nowrap" style={{ backgroundColor: `${STATUS_COLORS[b.status ?? 'pending']}18`, color: STATUS_COLORS[b.status ?? 'pending'], fontWeight: 500 }}>
                          {b.status ?? 'pending'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {b.status === 'confirmed' && (
                            <button onClick={() => updateStatus.mutate({ id: b.id, status: 'completed' })} className="font-body text-xs px-3 py-1.5 rounded-full min-h-[32px]" style={{ backgroundColor: '#1A4A8A18', color: '#1A4A8A', fontWeight: 500 }}>Complete</button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button onClick={() => { if (confirm('Cancel this booking?')) updateStatus.mutate({ id: b.id, status: 'cancelled' }); }} className="font-body text-xs px-3 py-1.5 rounded-full min-h-[32px]" style={{ backgroundColor: '#C0392B18', color: '#C0392B', fontWeight: 500 }}>Cancel</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!isLoading && !isError && !filtered.length && (
                    <tr><td colSpan={9} className="px-4 py-12 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>No bookings found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-6 py-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
              <span className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>
                {pagination.total} booking{pagination.total !== 1 ? 's' : ''}
                {search && ` (${filtered.length} matching search on this page)`}
              </span>
              <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
            </div>
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
