import { Clock } from 'lucide-react';
import FadeUp from '@/components/ui/FadeUp';

interface Props {
  categories: any[] | undefined;
  services: any[] | undefined;
  selectedCategoryId: string | null;
  selectedServiceId: string | null;
  onCategorySelect: (id: string | null) => void;
  onServiceSelect: (id: string) => void;
}

export default function ServiceStep({ categories, services, selectedCategoryId, selectedServiceId, onCategorySelect, onServiceSelect }: Props) {
  return (
    <FadeUp>
      <h3 className="font-display text-[24px] mb-4" style={{ color: 'var(--text-primary)' }}>Choose a Service</h3>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-2">
        <button onClick={() => onCategorySelect(null)}
          className="font-caption text-[10px] uppercase tracking-[1.5px] px-3 py-2 rounded-full whitespace-nowrap min-h-[44px]"
          style={{
            backgroundColor: !selectedCategoryId ? 'var(--gold)' : 'var(--bg-card)',
            color: !selectedCategoryId ? 'var(--bg-primary)' : 'var(--text-secondary)',
            border: '1px solid var(--gold-border)',
          }}>All</button>
        {categories?.map(cat => (
          <button key={cat.id} onClick={() => onCategorySelect(cat.id)}
            className="font-caption text-[10px] uppercase tracking-[1.5px] px-3 py-2 rounded-full whitespace-nowrap min-h-[44px]"
            style={{
              backgroundColor: selectedCategoryId === cat.id ? 'var(--gold)' : 'var(--bg-card)',
              color: selectedCategoryId === cat.id ? 'var(--bg-primary)' : 'var(--text-secondary)',
              border: '1px solid var(--gold-border)',
            }}>{cat.icon} {cat.name}</button>
        ))}
      </div>

      <div className="space-y-2 max-h-[50vh] overflow-y-auto">
        {services?.map(service => (
          <button key={service.id}
            onClick={() => onServiceSelect(service.id)}
            className="w-full text-left p-4 rounded-xl border transition-all flex justify-between items-center min-h-[56px]"
            style={{
              backgroundColor: selectedServiceId === service.id ? 'var(--gold-subtle)' : 'var(--bg-card)',
              borderColor: selectedServiceId === service.id ? 'var(--gold)' : 'var(--gold-border)',
            }}>
            <div>
              <span className="font-display text-[18px] block" style={{ color: 'var(--text-primary)' }}>{service.name}</span>
              <span className="font-body text-[13px] flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <Clock size={12} /> {service.duration_minutes} min
              </span>
            </div>
            <span className="font-display font-semibold text-[20px]" style={{ color: 'var(--gold)' }}>₹{Number(service.price).toLocaleString('en-IN')}</span>
          </button>
        ))}
      </div>
    </FadeUp>
  );
}
