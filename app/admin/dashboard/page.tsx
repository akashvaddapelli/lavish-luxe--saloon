'use client';
import { useQuery } from '@tanstack/react-query';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminLayout from '@/components/admin/AdminLayout';
import { format } from 'date-fns';
import { CalendarDays, Users, TrendingUp, Clock } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  confirmed: '#3D6A2D', completed: '#1A4A8A', cancelled: '#C0392B', pending: '#B07A4F',
};

export default function AdminDashboard() {
  const { data: stats } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => fetch('/api/admin/dashboard').then(r => { if (!r.ok) throw new Error('Failed to load dashboard'); return r.json(); }),
  });

  const { data: recentBookingsRes } = useQuery({
    queryKey: ['admin-recent'],
    queryFn: () => fetch('/api/admin/bookings?limit=10').then(r => { if (!r.ok) throw new Error('Failed to load recent bookings'); return r.json(); }),
  });
  const recentBookings = recentBookingsRes?.data;

  const statCards = [
    { label: "Today's Bookings", value: stats?.todayCount ?? 0, icon: CalendarDays },
    { label: 'Month Revenue', value: `₹${(stats?.monthRevenue ?? 0).toLocaleString('en-IN')}`, icon: TrendingUp },
    { label: 'Month Bookings', value: stats?.monthBookings ?? 0, icon: Clock },
    { label: 'New Users (7d)', value: stats?.newUsers ?? 0, icon: Users },
  ];

  return (
    <AdminGuard>
      <AdminLayout>
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-8">
            <h1 className="font-headline text-2xl mb-1" style={{ color: 'var(--text-primary)', fontWeight: 600, letterSpacing: '0.04em' }}>
              Dashboard
            </h1>
            <p className="font-body text-sm" style={{ color: 'var(--text-secondary)' }}>
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map(({ label, value, icon: Icon }) => (
              <div key={label} className="p-5 rounded-xl" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: 'var(--clay-subtle)' }}>
                  <Icon size={16} style={{ color: 'var(--clay)' }} />
                </div>
                <span className="font-headline text-2xl block mb-1" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{value}</span>
                <span className="font-body text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)' }}>
            <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--border-default)' }}>
              <h2 className="font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Recent Bookings</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-default)', backgroundColor: 'var(--bg-elevated)' }}>
                    {['Ref', 'Customer', 'Phone', 'Date', 'Time', 'Amount', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-body text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentBookings?.map((b: any) => (
                    <tr key={b.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                      <td className="px-4 py-3 font-body text-xs" style={{ color: 'var(--text-muted)' }}>{b.bookingRef}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{b.customerName}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b.customerPhone}</td>
                      <td className="px-4 py-3 font-body text-sm whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{b.bookingDate ? format(new Date(b.bookingDate), 'MMM d') : '—'}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-secondary)' }}>{b.bookingTime}</td>
                      <td className="px-4 py-3 font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>₹{Number(b.amount ?? 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className="font-body text-xs px-2.5 py-1 rounded-full capitalize" style={{ backgroundColor: `${STATUS_COLORS[b.status ?? 'pending']}18`, color: STATUS_COLORS[b.status ?? 'pending'], fontWeight: 500 }}>
                          {b.status ?? 'pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!recentBookings?.length && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center font-body text-sm" style={{ color: 'var(--text-muted)' }}>No bookings yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </AdminLayout>
    </AdminGuard>
  );
}
