import FadeUp from '@/components/ui/FadeUp';

interface Props { stylists: any[] | undefined; onSelect: (id: string | null) => void; }

export default function StylistStep({ stylists, onSelect }: Props) {
  return (
    <FadeUp>
      <h3 className="font-display italic text-[24px] mb-5" style={{ color: 'var(--cream)' }}>Choose a Stylist</h3>
      <button onClick={() => onSelect(null)} className="w-full text-left p-4 rounded-[var(--r-md)] border transition-all mb-2 min-h-[56px]"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--sage-border)' }}>
        <span className="font-display italic text-[18px]" style={{ color: 'var(--cream)' }}>Any Available Stylist</span>
      </button>
      {stylists?.map(stylist => (
        <button key={stylist.id} onClick={() => onSelect(stylist.id)}
          className="w-full text-left p-4 rounded-[var(--r-md)] border transition-all mb-2 flex items-center gap-4 min-h-[56px]"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--sage-border)' }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--sage-subtle)', border: '1px solid var(--sage-border)' }}>
            <span className="font-display italic text-[20px]" style={{ color: 'var(--sage)' }}>{stylist.name.charAt(0)}</span>
          </div>
          <div>
            <span className="font-display italic text-[18px] block" style={{ color: 'var(--cream)' }}>{stylist.name}</span>
            <span className="font-body text-[11px] tracking-[1px] uppercase" style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>{stylist.role}</span>
          </div>
        </button>
      ))}
    </FadeUp>
  );
}
