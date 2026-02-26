import { Link } from 'react-router-dom';
import { Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';

export default function FooterSection() {
  return (
    <footer className="border-t py-12 md:py-16 px-4 md:px-10" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--gold-border)' }}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
        {/* Brand */}
        <div className="md:col-span-1">
          <span className="font-logo text-[18px] font-semibold tracking-[4px] block mb-3" style={{ color: 'var(--gold)' }}>
            ✦ LUXE
          </span>
          <p className="font-body text-[13px] leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
            Premium unisex salon & spa — crafting beauty stories since 2008.
          </p>
          <div className="flex gap-4">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
              <Instagram size={18} />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)' }}>
              <Youtube size={18} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>
            Quick Links
          </h4>
          <div className="flex flex-col gap-2.5">
            {['Services', 'Gallery', 'Membership', 'Contact'].map((link) => (
              <Link key={link} to={`/${link.toLowerCase()}`} className="font-body text-[13px] transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
                {link}
              </Link>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>
            Services
          </h4>
          <div className="flex flex-col gap-2.5">
            {['Hair', 'Skin & Face', 'Bridal', 'Spa & Wellness'].map((s) => (
              <Link key={s} to="/services" className="font-body text-[13px] transition-colors hover:opacity-80" style={{ color: 'var(--text-secondary)' }}>
                {s}
              </Link>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-logo text-[11px] uppercase tracking-[2px] mb-4" style={{ color: 'var(--gold)' }}>
            Contact
          </h4>
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
              <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                123 MG Road, Bengaluru, Karnataka 560001
              </span>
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
        <div className="flex gap-4">
          <Link to="/privacy" className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>Privacy Policy</Link>
          <Link to="/terms" className="font-body text-[12px]" style={{ color: 'var(--text-muted)' }}>Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
