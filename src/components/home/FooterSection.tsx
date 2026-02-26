import { Link } from 'react-router-dom';
import { Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';

const serviceLinks = ['Hair', 'Skin & Face', 'Nails', 'Makeup', "Men's Grooming", 'Bridal', 'Spa & Wellness'];
const quickLinks = [
  { label: 'Gallery', href: '/gallery' },
  { label: 'Membership', href: '/membership' },
  { label: 'Blog', href: '/blog' },
  { label: 'Gift Vouchers', href: '/gift-vouchers' },
  { label: 'Book Appointment', href: '/book' },
];
const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Careers', href: '/contact' },
];

export default function FooterSection() {
  return (
    <footer className="border-t py-14 md:py-16 px-4 md:px-8" style={{ borderColor: 'var(--border-default)' }}>
      <div className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
        <div className="col-span-2 md:col-span-1">
          <span className="font-logo text-[18px] tracking-[3px] block mb-3" style={{ color: 'var(--text-primary)' }}>LUXE</span>
          <p className="font-body text-[13px] leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
            Crafting beauty stories since 2008.
          </p>
          <div className="flex gap-3">
            {[{ icon: Instagram, href: 'https://instagram.com' }, { icon: Youtube, href: 'https://youtube.com' }].map(({ icon: Icon, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-body text-[12px] font-medium uppercase tracking-[1px] mb-4" style={{ color: 'var(--text-primary)' }}>Services</h4>
          <div className="flex flex-col gap-2.5">
            {serviceLinks.map(s => (
              <Link key={s} to="/services" className="font-body text-[13px] transition-colors hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>{s}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-body text-[12px] font-medium uppercase tracking-[1px] mb-4" style={{ color: 'var(--text-primary)' }}>Quick Links</h4>
          <div className="flex flex-col gap-2.5">
            {quickLinks.map(l => (
              <Link key={l.label} to={l.href} className="font-body text-[13px] transition-colors hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>{l.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-body text-[12px] font-medium uppercase tracking-[1px] mb-4" style={{ color: 'var(--text-primary)' }}>Company</h4>
          <div className="flex flex-col gap-2.5">
            {companyLinks.map(l => (
              <Link key={l.label} to={l.href} className="font-body text-[13px] transition-colors hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>{l.label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-body text-[12px] font-medium uppercase tracking-[1px] mb-4" style={{ color: 'var(--text-primary)' }}>Contact</h4>
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>42 Hill Road, Bandra West, Mumbai 400050</span>
            </div>
            <a href="tel:+919876543210" className="flex items-center gap-2">
              <Phone size={14} style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>+91 98765 43210</span>
            </a>
            <a href="mailto:hello@luxesalon.in" className="flex items-center gap-2">
              <Mail size={14} style={{ color: 'var(--text-muted)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>hello@luxesalon.in</span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto mt-10 pt-6 border-t flex flex-col md:flex-row justify-between items-center gap-3" style={{ borderColor: 'var(--border-default)' }}>
        <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>© {new Date().getFullYear()} LUXE Salon & Spa. All rights reserved.</span>
        <span className="font-body text-[11px]" style={{ color: 'var(--text-muted)' }}>Made with care in India</span>
      </div>
    </footer>
  );
}
