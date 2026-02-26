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
    <FadeUp className={`mb-8 md:mb-12 ${textAlign}`}>
      {label && (
        <span
          className="font-caption text-[11px] md:text-[12px] uppercase tracking-[3px] block mb-3"
          style={{ color: 'var(--gold)' }}
        >
          {label}
        </span>
      )}
      <h2
        className="font-display italic font-light text-[32px] md:text-[52px] leading-[1.1] md:leading-[1.05]"
        style={{ color: 'var(--text-primary)' }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="font-body text-[14px] md:text-[16px] leading-relaxed mt-3 max-w-xl mx-auto"
          style={{ color: 'var(--text-secondary)' }}
        >
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}
