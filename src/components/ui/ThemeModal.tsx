import { X, Check } from 'lucide-react';
import { useTheme, THEME_PRESETS } from '@/contexts/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

interface ThemeModalProps {
  onClose: () => void;
}

const previewColors: Record<string, { bg: string; accent: string; text: string }> = {
  default: { bg: '#F2E8DC', accent: '#A47148', text: '#2F211A' },
  dark: { bg: '#121212', accent: '#D4915A', text: '#E8D5C4' },
};

export default function ThemeModal({ onClose }: ThemeModalProps) {
  const { activeThemeId, setTheme } = useTheme();

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[1058]"
        style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
      />
      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="fixed z-[1059] rounded-xl overflow-hidden"
        style={{
          bottom: 150,
          right: 20,
          width: 280,
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-default)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-default)' }}
        >
          <span
            className="font-headline"
            style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.04em' }}
          >
            Theme
          </span>
          <button
            onClick={onClose}
            className="rounded-full flex items-center justify-center transition-colors duration-200 hover:opacity-70"
            style={{
              width: 32,
              height: 32,
              color: 'var(--text-muted)',
            }}
            aria-label="Close theme settings"
          >
            <X size={16} />
          </button>
        </div>

        {/* Presets */}
        <div className="p-4 flex flex-col gap-3">
          {THEME_PRESETS.map((preset) => {
            const colors = previewColors[preset.id] || previewColors.default;
            const isActive = activeThemeId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => setTheme(preset.id)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: isActive ? 'var(--clay-subtle)' : 'transparent',
                  border: isActive
                    ? '1.5px solid var(--clay)'
                    : '1.5px solid var(--border-default)',
                }}
              >
                {/* Color preview */}
                <div
                  className="rounded-full flex items-center justify-center shrink-0"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: colors.bg,
                    border: `2px solid ${colors.accent}`,
                  }}
                >
                  <div
                    className="rounded-full"
                    style={{
                      width: 14,
                      height: 14,
                      backgroundColor: colors.accent,
                    }}
                  />
                </div>
                <span
                  className="font-body flex-1 text-left"
                  style={{
                    fontSize: 14,
                    fontWeight: isActive ? 600 : 400,
                    color: 'var(--text-primary)',
                  }}
                >
                  {preset.name}
                </span>
                {isActive && (
                  <Check size={16} style={{ color: 'var(--clay)' }} />
                )}
              </button>
            );
          })}
        </div>
      </motion.div>
    </>
  );
}
