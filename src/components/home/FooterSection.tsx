import { Link } from 'react-router-dom';
import { Instagram, Youtube, MapPin, Phone, Mail, Gift } from 'lucide-react';

const serviceLinks = ['Hair', 'Skin & Face', 'Nails', 'Makeup', "Men's Grooming", 'Bridal', 'Spa & Wellness'];
const quickLinks = [
  { label: 'Gallery', href: '/gallery' },
  { label: 'Membership', href: '/membership' },
  { label: 'Blog', href: '/blog' },
  { label: '🎁 Gift Vouchers', href: '/gift-vouchers' },
  { label: 'Book Appointment', href: '/book' },
];
const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Careers', href: '/contact' },
];

export default function FooterSection() {
  return (
    <footer className="border-t py-12 md:py-16 px-4 md:px-10" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--gold-border)' }}>
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <span className="font-logo text-[20px] font-semibold tracking-[4px] block mb-2" style={{ color: 'var(--gold)' }}>
            ✦ LUXE
          </span>
          <p className="font-body text-[13px] italic leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
            Crafting beauty stories since 2008.
          </p>
          <div className="flex gap-4">
            {[
              { icon: Instagram, href: 'https://instagram.com' },
              { icon: Youtube, href: 'https://youtube.com' },
            ].map(({ icon: Icon, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border flex items-center justify-center transition-colors hover:border-opacity-100"
                style={{ borderColor: 'var(--gold-border)', color: 'var(--text-muted)' }}>
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Services</h4>
          <div className="flex flex-col gap-2">
            {serviceLinks.map(s => (
              <Link key={s} to="/services" className="font-body text-[13px] transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
                {s}
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Quick Links</h4>
          <div className="flex flex-col gap-2">
            {quickLinks.map(l => (
              <Link key={l.label} to={l.href} className="font-body text-[13px] transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Company</h4>
          <div className="flex flex-col gap-2">
            {companyLinks.map(l => (
              <Link key={l.label} to={l.href} className="font-body text-[13px] transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>Contact</h4>
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>42 Hill Road, Bandra West, Mumbai 400050</span>
            </div>
            <a href="tel:+919876543210" className="flex items-center gap-2">
              <Phone size={14} style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>+91 98765 43210</span>
            </a>
            <a href="mailto:hello@luxesalon.in" className="flex items-center gap-2">
              <Mail size={14} style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>hello@luxesalon.in</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-6xl mx-auto mt-10 pt-6 border-t flex flex-col md:flex-row justify-between items-center gap-3" style={{ borderColor: 'var(--gold-border)' }}>
        <span className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} LUXE Salon & Spa. All rights reserved.
        </span>
        <div className="flex items-center gap-4 font-body text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span>💳 Secured Payments</span>
          <span>♻️ Eco-Friendly</span>
          <span>🇮🇳 Made with ♥ in India</span>
        </div>
      </div>
    </footer>
  );
}
