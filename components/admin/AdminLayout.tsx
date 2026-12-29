'use client';
import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { LayoutDashboard, CalendarDays, Users, Scissors, Bell, Menu, LogOut, Tag } from 'lucide-react';
import { clearBookingDraft } from '@/lib/bookingDraft';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
  { label: 'Bookings', icon: CalendarDays, href: '/admin/bookings' },
  { label: 'Users', icon: Users, href: '/admin/users' },
  { label: 'Services', icon: Scissors, href: '/admin/services' },
  { label: 'Coupons', icon: Tag, href: '/admin/coupons' },
  { label: 'Notifications', icon: Bell, href: '/admin/notifications' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    clearBookingDraft();
    await signOut({ callbackUrl: '/auth' });
  };

  const SidebarContent = () => (
    <aside className="flex flex-col h-full" style={{ backgroundColor: 'var(--bg-surface)', borderRight: '1px solid var(--border-default)', width: 220 }}>
      <div className="h-14 flex-shrink-0 flex flex-col justify-center px-6 border-b" style={{ borderColor: 'var(--border-default)' }}>
        <Link href="/" className="font-headline text-[15px] tracking-widest block leading-tight transition-opacity hover:opacity-70" style={{ color: 'var(--text-primary)', fontWeight: 700, letterSpacing: '0.1em' }}>
          LUMIÈRE
        </Link>
        <span className="font-body text-[9px] uppercase tracking-[0.18em] block mt-0.5 leading-tight" style={{ color: 'var(--clay)', fontWeight: 600 }}>
          Admin Panel
        </span>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ label, icon: Icon, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-4 py-2 rounded-xl transition-all font-body text-sm min-h-10"
              style={{
                backgroundColor: isActive ? 'var(--clay-subtle)' : 'transparent',
                color: isActive ? 'var(--clay)' : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500,
                borderLeft: isActive ? '3px solid var(--clay)' : '3px solid transparent',
              }}
            >
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t" style={{ borderColor: 'var(--border-default)' }}>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2 rounded-xl font-body text-sm min-h-10 w-full transition-all hover:opacity-70"
          style={{ color: 'var(--text-secondary)' }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="fixed inset-0 flex overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="hidden md:flex h-full flex-shrink-0" style={{ width: 220 }}>
        <SidebarContent />
      </div>

      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div style={{ width: 220 }}>
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col h-full min-w-0">
        <button
          className="md:hidden flex-shrink-0 self-start mt-4 ml-4 p-2 rounded-xl transition-all"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Menu size={20} />
        </button>

        <main className="flex-1 overflow-y-auto px-6 pb-6 pt-8 md:pt-10">{children}</main>
      </div>
    </div>
  );
}
