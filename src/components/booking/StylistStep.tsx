import FadeUp from '@/components/ui/FadeUp';

interface Props {
  stylists: any[] | undefined;
  onSelect: (id: string | null) => void;
}

export default function StylistStep({ stylists, onSelect }: Props) {
  return (
    <FadeUp>
      <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Choose a Stylist</h3>
      <button onClick={() => onSelect(null)}
        className="w-full text-left p-4 rounded-xl border transition-all mb-2 min-h-[56px]"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
        <span className="font-display text-[18px]" style={{ color: 'var(--text-primary)' }}>Any Available Stylist</span>
      </button>
      {stylists?.map(stylist => (
        <button key={stylist.id}
          onClick={() => onSelect(stylist.id)}
          className="w-full text-left p-4 rounded-xl border transition-all mb-2 flex items-center gap-4 min-h-[56px]"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--gold-border)' }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <span className="font-display text-[20px]" style={{ color: 'var(--gold-dark)' }}>{stylist.name.charAt(0)}</span>
          </div>
          <div>
            <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{stylist.name}</span>
            <span className="font-caption text-[11px] uppercase tracking-[1px]" style={{ color: 'var(--gold)' }}>{stylist.role}</span>
          </div>
        </button>
      ))}
    </FadeUp>
  );
}
