'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Scissors, CalendarDays, User } from 'lucide-react';
import { useSession } from 'next-auth/react';

const tabs = [
  { label: 'Home', icon: Home, href: '/' },
  { label: 'Services', icon: Scissors, href: '/services' },
  { label: 'Book', icon: CalendarDays, href: '/book' },
  { label: 'Profile', icon: User, href: '/profile' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:hidden z-[1035] safe-bottom border-t" style={{ backgroundColor: 'var(--bg-overlay)', backdropFilter: 'blur(20px) saturate(160%)', borderColor: 'var(--clay-border)' }}>
      <div className="flex items-stretch justify-around h-14">
        {tabs.map((tab) => {
          const href = tab.href === '/profile' && !session ? '/auth' : tab.href;
          const isActive = pathname === tab.href || (tab.href === '/profile' && pathname === '/auth');
          const isBook = tab.label === 'Book';
          return (
            <Link key={tab.href} href={href} className="flex flex-col items-center justify-center gap-0.5 flex-1 min-w-[44px] min-h-[44px] transition-colors duration-200" style={{ color: isActive ? 'var(--clay)' : 'var(--text-muted)' }}>
              <div className={isBook ? 'w-10 h-10 -mt-3 rounded-full flex items-center justify-center' : ''} style={isBook ? { backgroundColor: 'var(--clay)', color: 'var(--text-on-clay)' } : {}}>
                <tab.icon size={isBook ? 18 : 20} strokeWidth={isActive ? 2 : 1.5} />
              </div>
              <span className="font-body text-[9px] tracking-[1px] uppercase" style={{ fontWeight: 500 }}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
