import FadeUp from './FadeUp';

interface SectionHeadingProps {
  label?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export default function SectionHeading({ label, title, subtitle, align = 'center' }: SectionHeadingProps) {
  const textAlign = align === 'center' ? 'text-center' : 'text-left';

  return (
    <FadeUp className={`mb-10 md:mb-14 ${textAlign}`}>
      {label && (
        <span className="font-body text-[11px] uppercase tracking-[3px] block mb-3" style={{ color: 'var(--sage)', fontWeight: 300 }}>
          {label}
        </span>
      )}
      <h2 className="font-display italic font-light text-[32px] md:text-[48px] leading-[1.1]" style={{ color: 'var(--cream)' }}>
        {title}
      </h2>
      {subtitle && (
        <p className="font-body text-[14px] leading-relaxed mt-3 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}
