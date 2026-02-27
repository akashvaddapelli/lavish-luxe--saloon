import { ReactNode } from 'react';
import Header from './Header';
import BottomNav from './BottomNav';
import ScrollProgress from '../ui/ScrollProgress';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <ScrollProgress />
      <Header />
      <main className="pb-16 md:pb-0 relative z-[1]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
