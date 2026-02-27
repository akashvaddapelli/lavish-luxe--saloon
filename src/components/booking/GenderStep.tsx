import { motion } from 'framer-motion';

interface Props {
  selected: string | null;
  onSelect: (gender: string) => void;
}

const options = [
  { value: 'women', label: 'Women', icon: '👩' },
  { value: 'men', label: 'Men', icon: '👨' },
  { value: 'unisex', label: 'Everyone', icon: '✨' },
];

export default function GenderStep({ selected, onSelect }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl text-center mb-2" style={{ color: 'var(--text-primary)' }}>
        Who's this for?
      </h2>
      <p className="font-body text-sm text-center mb-10" style={{ color: 'var(--text-secondary)' }}>
        We'll show you the right services
      </p>

      <div className="grid grid-cols-1 gap-4 max-w-sm mx-auto">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSelect(opt.value)}
            className="w-full p-6 rounded-[var(--r-lg)] border-2 transition-all min-h-[80px] flex items-center gap-4 active:scale-[1.015]"
            style={{
              backgroundColor: selected === opt.value ? 'var(--sage)' : 'var(--bg-surface)',
              borderColor: selected === opt.value ? 'var(--sage)' : 'var(--border-default)',
              boxShadow: selected === opt.value ? 'var(--shadow-card)' : 'none',
            }}
          >
            <span className="text-2xl">{opt.icon}</span>
            <span
              className="font-body text-lg"
              style={{
                color: selected === opt.value ? 'var(--text-on-sage)' : 'var(--text-primary)',
                fontWeight: 500,
              }}
            >
              {opt.label}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
