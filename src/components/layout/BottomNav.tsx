import { Link, useLocation } from 'react-router-dom';
import { Home, Scissors, CalendarDays, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const tabs = [
  { label: 'Home', icon: Home, href: '/' },
  { label: 'Services', icon: Scissors, href: '/services' },
  { label: 'Book', icon: CalendarDays, href: '/book' },
  { label: 'Profile', icon: User, href: '/profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 md:hidden z-[1035] safe-bottom border-t"
      style={{
        backgroundColor: 'var(--bg-overlay)',
        backdropFilter: 'blur(20px) saturate(160%)',
        borderColor: 'var(--sage-border)',
      }}
    >
      <div className="flex items-stretch justify-around h-14">
        {tabs.map((tab) => {
          const href = tab.href === '/profile' && !user ? '/auth' : tab.href;
          const isActive = location.pathname === tab.href || (tab.href === '/profile' && location.pathname === '/auth');
          const isBook = tab.label === 'Book';
          return (
            <Link
              key={tab.href}
              to={href}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 min-w-[44px] min-h-[44px] transition-colors duration-200"
              style={{ color: isActive ? 'var(--sage)' : 'var(--text-muted)' }}
            >
              <div className={`${isBook ? 'w-10 h-10 -mt-3 rounded-full flex items-center justify-center' : ''}`}
                style={isBook ? { background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)' } : {}}>
                <tab.icon size={isBook ? 18 : 20} strokeWidth={isActive ? 2 : 1.5} />
              </div>
              <span className="font-body text-[9px] tracking-[1px] uppercase" style={{ fontWeight: 300 }}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
