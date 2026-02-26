import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const navLinks = [
  { label: 'Services', href: '/services' },
  { label: 'Spa', href: '/services?category=spa' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Membership', href: '/membership' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const announcements = [
  '📣 30% off all Spa packages — Use code LUXE30',
  '🎁 Free head massage with every haircut this weekend',
  '💍 Book your bridal consultation now — limited slots',
  '⭐ 5,000+ happy clients trust LUXE — Join the family',
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [user, setUser] = useState<any>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

  // Announcement rotation
  useEffect(() => {
    if (announcementDismissed) return;
    const timer = setInterval(() => setAnnouncementIndex(i => (i + 1) % announcements.length), 5000);
    return () => clearInterval(timer);
  }, [announcementDismissed]);

  // Check dismiss timestamp
  useEffect(() => {
    const dismissed = localStorage.getItem('luxe_announcement_dismissed');
    if (dismissed && Date.now() - parseInt(dismissed) < 24 * 60 * 60 * 1000) {
      setAnnouncementDismissed(true);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const dismissAnnouncement = () => {
    setAnnouncementDismissed(true);
    localStorage.setItem('luxe_announcement_dismissed', Date.now().toString());
  };

  return (
    <>
      {/* Announcement Bar */}
      <AnimatePresence>
        {!announcementDismissed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative z-[1021] overflow-hidden"
            style={{ backgroundColor: 'var(--gold)' }}
          >
            <div className="flex items-center justify-center h-8 px-10">
              <AnimatePresence mode="wait">
                <motion.span
                  key={announcementIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="font-body text-[12px] font-medium"
                  style={{ color: 'var(--bg-primary)' }}
                >
                  {announcements[announcementIndex]}
                </motion.span>
              </AnimatePresence>
              <button
                onClick={dismissAnnouncement}
                className="absolute right-2 w-8 h-8 flex items-center justify-center"
                style={{ color: 'var(--bg-primary)' }}
                aria-label="Dismiss announcement"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header
        className={`fixed left-0 right-0 transition-all duration-300 z-[1020] ${
          isScrolled ? 'shadow-lg backdrop-blur-xl border-b' : ''
        }`}
        style={{
          top: announcementDismissed ? 0 : 32,
          height: isScrolled ? (window.innerWidth < 768 ? 48 : 56) : (window.innerWidth < 768 ? 56 : 72),
          backgroundColor: isScrolled ? 'rgba(12,10,8,0.92)' : 'transparent',
          borderColor: isScrolled ? 'var(--gold-border)' : 'transparent',
        }}
      >
        <div className="container h-full flex items-center justify-between px-4 md:px-10">
          {/* Logo */}
          <Link to="/" className="flex flex-col">
            <span className="font-logo text-[18px] md:text-[22px] font-semibold tracking-[4px] md:tracking-[6px]"
              style={{ color: 'var(--gold)' }}>
              ✦ LUXE
            </span>
            <span className="font-caption text-[8px] md:text-[9px] uppercase tracking-[2px] -mt-0.5 hidden md:block"
              style={{ color: 'var(--text-muted)' }}>
              EST. 2008 · GROOMING ATELIER
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="font-logo text-[11px] uppercase tracking-[2px] transition-colors duration-300"
                style={{
                  color: location.pathname === link.href ? 'var(--gold)' : 'var(--text-secondary)',
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/book"
              className="hidden md:inline-flex font-logo text-[11px] uppercase tracking-[2px] px-5 py-2.5 rounded-full relative overflow-hidden transition-all"
              style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
            >
              <span className="relative z-10">Book Now</span>
              <span className="absolute inset-0" style={{
                background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                backgroundSize: '250% 100%',
                animation: 'btnShimmer 3.5s ease infinite',
              }} />
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              className="hidden md:flex w-10 h-10 items-center justify-center rounded-full border transition-colors"
              style={{ borderColor: 'var(--gold-border)', color: user ? 'var(--gold)' : 'var(--text-secondary)' }}
              aria-label="Profile"
            >
              <User size={18} />
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-11 h-11 flex items-center justify-center"
              style={{ color: 'var(--text-primary)' }}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[1018] lg:hidden"
              style={{ backgroundColor: 'rgba(12,10,8,0.6)' }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[280px] z-[1019] lg:hidden overflow-y-auto safe-bottom"
              style={{ backgroundColor: 'var(--bg-primary)', borderLeft: '1px solid var(--gold-border)' }}
            >
              <div className="pt-16 pb-8 px-6">
                <nav className="flex flex-col gap-1">
                  {navLinks.map((link, i) => (
                    <motion.div key={link.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                      <Link
                        to={link.href}
                        className="font-logo text-[13px] uppercase tracking-[2px] py-3 block min-h-[52px] flex items-center border-b transition-colors"
                        style={{
                          color: location.pathname === link.href ? 'var(--gold)' : 'var(--text-primary)',
                          borderColor: 'var(--gold-border)',
                        }}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-6 space-y-3">
                  <Link to={user ? '/profile' : '/auth'}
                    className="w-full font-logo text-[11px] uppercase tracking-[2px] py-3 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ borderColor: 'var(--gold-border-strong)', color: 'var(--gold)' }}>
                    <User size={16} /> {user ? 'My Profile' : 'Sign In'}
                  </Link>
                  <Link to="/book"
                    className="w-full font-logo text-[12px] uppercase tracking-[2px] py-3 rounded-full flex items-center justify-center min-h-[48px] relative overflow-hidden"
                    style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}>
                    <span className="relative z-10">Book Now</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
