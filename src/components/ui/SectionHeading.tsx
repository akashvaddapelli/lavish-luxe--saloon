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
        <span className="font-body text-[12px] uppercase tracking-[2px] block mb-3" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
      )}
      <h2 className="font-display font-light text-[32px] md:text-[48px] leading-[1.1]" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h2>
      {subtitle && (
        <p className="font-body text-[15px] leading-relaxed mt-3 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}
