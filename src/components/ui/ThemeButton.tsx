import { useState } from 'react';
import { Palette } from 'lucide-react';
import ThemeModal from './ThemeModal';

export default function ThemeButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Theme settings"
        className="fixed z-[1055] rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
        style={{
          bottom: 90,
          right: 20,
          width: 48,
          height: 48,
          backgroundColor: 'var(--clay)',
          color: 'var(--text-on-clay)',
          boxShadow: 'var(--shadow-card-hover)',
          border: '2px solid var(--clay-light)',
        }}
      >
        <Palette size={20} />
      </button>
      {open && <ThemeModal onClose={() => setOpen(false)} />}
    </>
  );
}
