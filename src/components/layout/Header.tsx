import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const navLinks = [
  { label: 'Services', href: '/services', hasDropdown: true },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Membership', href: '/membership' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const serviceCategories = [
  {
    title: 'WOMEN',
    description: 'Refined beauty rituals for the modern woman.',
    href: '/services/women',
  },
  {
    title: 'MEN',
    description: 'Precision grooming crafted for gentlemen.',
    href: '/services/men',
  },
  {
    title: 'KIDS',
    description: 'Gentle care for little ones in a calm setting.',
    href: '/services/kids',
  },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [user, setUser] = useState<any>(null);
  const location = useLocation();
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { setMobileMenuOpen(false); setShowDropdown(false); }, [location.pathname]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleServicesEnter = () => {
    clearTimeout(dropdownTimeout.current);
    setShowDropdown(true);
  };

  const handleServicesLeave = () => {
    dropdownTimeout.current = setTimeout(() => setShowDropdown(false), 150);
  };

  return (
    <>
      <header
        className="fixed left-0 right-0 top-0 header-main"
        style={{
          zIndex: 9999,
          backgroundColor: 'rgba(242,232,220,0.96)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(164,113,72,0.12)',
        }}
      >
        <div className="h-full flex items-center justify-between px-4 sm:px-6 lg:px-[72px]">
          {/* Logo */}
          <Link to="/" className="header-logo flex flex-col lg:mr-[60px] shrink-0">
            <span
              className="font-headline leading-none text-[24px] sm:text-[28px] lg:text-[36px]"
              style={{ fontWeight: 650, letterSpacing: '0.14em', color: 'var(--ink-dark)' }}
            >
              LUMIÈRE
            </span>
            <span
              className="font-body uppercase"
              style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.38em', color: 'var(--clay)', marginTop: -4 }}
            >
              ATELIER
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center justify-center flex-1" style={{ gap: 48 }}>
            {navLinks.map((link) => (
              <div
                key={link.href}
                className="relative"
                onMouseEnter={link.hasDropdown ? handleServicesEnter : undefined}
                onMouseLeave={link.hasDropdown ? handleServicesLeave : undefined}
              >
                <Link
                  to={link.href}
                  className="nav-link font-body uppercase relative"
                  style={{
                    fontSize: 13,
                    fontWeight: location.pathname.startsWith(link.href) ? 600 : 500,
                    letterSpacing: '0.24em',
                    color: location.pathname.startsWith(link.href) ? 'var(--clay)' : 'var(--ink-dark)',
                  }}
                >
                  {link.label}
                </Link>
              </div>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-6">
            <Link
              to="/book"
              className="book-btn font-body uppercase rounded-full"
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.18em',
                padding: '10px 18px',
                backgroundColor: '#A47148',
                color: '#F2E8DC',
                border: 'none',
                transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
                whiteSpace: 'nowrap',
              }}
            >
              Book Now
            </Link>

            <Link
              to={user ? '/profile' : '/auth'}
              className="hidden md:flex items-center justify-center rounded-full profile-icon-btn"
              style={{
                width: 42,
                height: 42,
                border: '1px solid rgba(164,113,72,0.25)',
                color: '#2F211A',
                transition: 'all 0.3s ease',
              }}
              aria-label="Profile"
            >
              <User size={20} />
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-11 h-11 flex items-center justify-center"
              style={{ color: '#2F211A' }}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Services Dropdown */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 right-0 hidden lg:block"
            style={{
              top: 96,
              zIndex: 9998,
              backgroundColor: '#F2E8DC',
              boxShadow: '0 25px 60px rgba(47,33,26,0.12)',
              borderRadius: '0 0 18px 18px',
            }}
            onMouseEnter={handleServicesEnter}
            onMouseLeave={handleServicesLeave}
          >
            <div className="max-w-[1200px] mx-auto py-14 px-20">
              <div className="grid grid-cols-3 gap-12">
                {serviceCategories.map((cat) => (
                  <Link
                    key={cat.href}
                    to={cat.href}
                    className="group block p-6 rounded-2xl transition-all duration-300"
                    style={{ border: '1px solid transparent' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#EFE3D6';
                      e.currentTarget.style.borderColor = 'rgba(164,113,72,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderColor = 'transparent';
                    }}
                  >
                    <h3
                      className="font-headline mb-2"
                      style={{ fontSize: 24, fontWeight: 600, letterSpacing: '0.06em', color: '#2F211A' }}
                    >
                      {cat.title}
                    </h3>
                    <p
                      className="font-body"
                      style={{ fontSize: 14, fontWeight: 500, color: '#6C5A50', lineHeight: 1.6 }}
                    >
                      {cat.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 lg:hidden"
              style={{ backgroundColor: 'rgba(47,33,26,0.6)', zIndex: 9997 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[300px] lg:hidden overflow-y-auto safe-bottom"
              style={{ backgroundColor: '#F2E8DC', borderLeft: '1px solid rgba(164,113,72,0.15)', zIndex: 9998 }}
            >
              <div className="pt-24 pb-8 px-6">
                {/* Mobile service categories */}
                <div className="mb-6 pb-4" style={{ borderBottom: '1px solid rgba(164,113,72,0.15)' }}>
                  <span className="font-body uppercase block mb-3" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.22em', color: '#A47148' }}>
                    Services
                  </span>
                  {serviceCategories.map((cat) => (
                    <Link
                      key={cat.href}
                      to={cat.href}
                      className="font-body uppercase py-3 block flex items-center mobile-menu-link"
                      style={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.18em', color: '#2F211A', minHeight: 44 }}
                    >
                      {cat.title}
                    </Link>
                  ))}
                </div>

                <nav className="flex flex-col gap-0">
                  {navLinks.filter(l => !l.hasDropdown).map((link, i) => (
                    <motion.div key={link.href} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                      <Link
                        to={link.href}
                        className="font-body uppercase py-4 block flex items-center mobile-menu-link"
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          letterSpacing: '0.22em',
                          color: location.pathname === link.href ? '#A47148' : '#2F211A',
                          borderBottom: '1px solid rgba(164,113,72,0.15)',
                          minHeight: 52,
                        }}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <div className="mt-8 space-y-3">
                  <Link to={user ? '/profile' : '/auth'}
                    className="w-full font-body uppercase py-3.5 rounded-full border flex items-center justify-center gap-2"
                    style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.22em', borderColor: 'rgba(164,113,72,0.30)', color: '#2F211A', minHeight: 48 }}>
                    <User size={16} /> {user ? 'My Profile' : 'Sign In'}
                  </Link>
                  <Link to="/book"
                    className="w-full font-body uppercase py-3.5 rounded-full flex items-center justify-center"
                    style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.22em', backgroundColor: '#A47148', color: '#F2E8DC', minHeight: 48 }}>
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
