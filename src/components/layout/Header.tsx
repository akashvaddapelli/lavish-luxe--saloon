import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const navLinks = [
  { label: 'Services', href: '/services' },
  { label: 'Spa', href: '/spa' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Membership', href: '/membership' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <>
      <header
        className={`fixed left-0 right-0 transition-all duration-300 z-[1020] ${isScrolled ? 'border-b' : ''}`}
        style={{
          top: 0,
          height: isScrolled ? 56 : 72,
          backgroundColor: isScrolled ? 'var(--bg-overlay)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(20px) saturate(160%)' : 'none',
          borderColor: 'var(--sage-border)',
        }}
      >
        <div className="max-w-[1200px] mx-auto h-full flex items-center justify-between px-4 md:px-8">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-start">
            <span className="font-logo text-[22px] md:text-[26px] tracking-[2px]" style={{ color: 'var(--cream)' }}>
              LUXE
            </span>
            <span className="font-body text-[8px] tracking-[3px] uppercase -mt-1" style={{ color: 'var(--text-muted)', fontWeight: 100 }}>
              GROOMING ATELIER
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="font-body text-[12px] tracking-[2px] uppercase transition-colors duration-200"
                style={{
                  color: location.pathname === link.href ? 'var(--sage)' : 'var(--text-secondary)',
                  fontWeight: 300,
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/book"
              className="hidden md:inline-flex font-body text-[11px] tracking-[3px] uppercase px-6 py-2.5 rounded-full transition-all duration-200 hover:scale-[1.015]"
              style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}
            >
              Book Now
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              className="hidden md:flex w-10 h-10 items-center justify-center rounded-full transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Profile"
            >
              <User size={18} />
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-11 h-11 flex items-center justify-center"
              style={{ color: 'var(--cream)' }}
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
              style={{ backgroundColor: 'rgba(9,16,13,0.7)' }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[300px] z-[1019] lg:hidden overflow-y-auto safe-bottom"
              style={{ backgroundColor: 'var(--bg-secondary)', borderLeft: '1px solid var(--sage-border)' }}
            >
              <div className="pt-20 pb-8 px-6">
                <nav className="flex flex-col gap-0">
                  {navLinks.map((link, i) => (
                    <motion.div key={link.href} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                      <Link
                        to={link.href}
                        className="font-body text-[13px] tracking-[2px] uppercase py-4 block min-h-[52px] flex items-center border-b transition-colors"
                        style={{
                          color: location.pathname === link.href ? 'var(--sage)' : 'var(--text-secondary)',
                          borderColor: 'var(--sage-border)',
                          fontWeight: 300,
                        }}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-8 space-y-3">
                  <Link to={user ? '/profile' : '/auth'}
                    className="w-full font-body text-[12px] tracking-[2px] uppercase py-3.5 rounded-full border flex items-center justify-center gap-2 min-h-[48px]"
                    style={{ borderColor: 'var(--sage-border)', color: 'var(--cream)', fontWeight: 300 }}>
                    <User size={16} /> {user ? 'My Profile' : 'Sign In'}
                  </Link>
                  <Link to="/book"
                    className="w-full font-body text-[12px] tracking-[3px] uppercase py-3.5 rounded-full flex items-center justify-center min-h-[48px]"
                    style={{ background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', color: 'var(--text-on-sage)', fontWeight: 400 }}>
                    Book Appointment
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
