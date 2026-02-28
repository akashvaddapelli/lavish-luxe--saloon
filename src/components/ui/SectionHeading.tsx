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
    <FadeUp className={`mb-12 md:mb-16 ${textAlign}`}>
      {label && (
        <span className="font-body text-[10px] uppercase tracking-[4px] block mb-3" style={{ color: 'var(--clay)', fontWeight: 600 }}>
          {label}
        </span>
      )}
      <h2 className="font-headline leading-[1.1]" style={{ color: 'var(--ink-dark)', fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 600 }}>
        {title}
      </h2>
      {subtitle && (
        <p className="font-body text-[15px] leading-[1.75] mt-4 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}
