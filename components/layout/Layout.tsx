import { ReactNode } from 'react';
import Header from './Header';
import BottomNav from './BottomNav';
import ScrollProgress from '../ui/ScrollProgress';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <ScrollProgress />
      <Header />
      <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 relative z-[1]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
