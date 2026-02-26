import { Link, useLocation } from 'react-router-dom';
import { Home, Scissors, CalendarDays, User } from 'lucide-react';

const tabs = [
  { label: 'Home', icon: Home, href: '/' },
  { label: 'Services', icon: Scissors, href: '/services' },
  { label: 'Book', icon: CalendarDays, href: '/book' },
  { label: 'Profile', icon: User, href: '/auth' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 md:hidden z-[1035] safe-bottom border-t"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'var(--gold-border)',
      }}
    >
      <div className="flex items-stretch justify-around h-14">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.href;
          return (
            <Link
              key={tab.href}
              to={tab.href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 min-w-[44px] min-h-[44px] transition-colors duration-200"
              style={{ color: isActive ? 'var(--gold)' : 'var(--text-muted)' }}
            >
              <tab.icon size={20} strokeWidth={isActive ? 2 : 1.5} />
              <span className="font-caption text-[10px] tracking-[1px] uppercase">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
