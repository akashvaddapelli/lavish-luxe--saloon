import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { label: 'Services', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Team', href: '/team' },
  { label: 'Membership', href: '/membership' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 transition-all duration-300 z-[1020] ${
          isScrolled
            ? 'h-12 md:h-14 shadow-lg backdrop-blur-xl border-b'
            : 'h-14 md:h-[72px]'
        }`}
        style={{
          backgroundColor: isScrolled ? 'rgba(12,10,8,0.92)' : 'transparent',
          borderColor: isScrolled ? 'var(--gold-border)' : 'transparent',
        }}
      >
        <div className="container h-full flex items-center justify-between px-4 md:px-10">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-logo text-[18px] md:text-[22px] font-semibold tracking-[4px] md:tracking-[6px]"
              style={{ color: 'var(--gold)' }}>
              ✦ LUXE
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="font-logo text-[12px] uppercase tracking-[2px] transition-colors duration-300 hover:opacity-100"
                style={{
                  color: location.pathname === link.href ? 'var(--gold)' : 'var(--text-secondary)',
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
              className="hidden md:inline-flex font-logo text-[11px] uppercase tracking-[2px] px-5 py-2.5 rounded-full relative overflow-hidden transition-all duration-300"
              style={{
                backgroundColor: 'var(--gold)',
                color: 'var(--bg-primary)',
              }}
            >
              <span className="relative z-10">Book Now</span>
              <span className="absolute inset-0" style={{
                background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)',
                backgroundSize: '250% 100%',
                animation: 'btnShimmer 3.5s ease infinite',
              }} />
            </Link>

            <Link to="/auth" className="hidden md:flex w-10 h-10 items-center justify-center rounded-full border transition-colors"
              style={{ borderColor: 'var(--gold-border)', color: 'var(--text-secondary)' }}>
              <User size={18} />
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-11 h-11 flex items-center justify-center"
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
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[1019] pt-14 md:hidden"
            style={{ backgroundColor: 'var(--bg-overlay)' }}
          >
            <nav className="flex flex-col items-center gap-6 pt-12">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    to={link.href}
                    className="font-logo text-[14px] uppercase tracking-[3px]"
                    style={{
                      color: location.pathname === link.href ? 'var(--gold)' : 'var(--text-primary)',
                    }}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navLinks.length * 0.06 }}
              >
                <Link
                  to="/book"
                  className="font-logo text-[12px] uppercase tracking-[2px] px-8 py-3 rounded-full mt-4"
                  style={{ backgroundColor: 'var(--gold)', color: 'var(--bg-primary)' }}
                >
                  Book Now
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
