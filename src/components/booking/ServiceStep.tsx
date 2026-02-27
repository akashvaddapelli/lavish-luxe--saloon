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
      <h3 className="font-display italic text-[24px] mb-5" style={{ color: 'var(--cream)' }}>Choose a Service</h3>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5 pb-2">
        <button onClick={() => onCategorySelect(null)}
          className="font-body text-[11px] tracking-[1px] uppercase px-4 py-2 rounded-full whitespace-nowrap min-h-[44px] transition-all"
          style={{ backgroundColor: !selectedCategoryId ? 'var(--sage)' : 'var(--bg-card)', color: !selectedCategoryId ? 'var(--text-on-sage)' : 'var(--text-secondary)', border: '1px solid var(--sage-border)', fontWeight: !selectedCategoryId ? 400 : 300 }}>All</button>
        {categories?.map(cat => (
          <button key={cat.id} onClick={() => onCategorySelect(cat.id)}
            className="font-body text-[11px] tracking-[1px] uppercase px-4 py-2 rounded-full whitespace-nowrap min-h-[44px] transition-all"
            style={{ backgroundColor: selectedCategoryId === cat.id ? 'var(--sage)' : 'var(--bg-card)', color: selectedCategoryId === cat.id ? 'var(--text-on-sage)' : 'var(--text-secondary)', border: '1px solid var(--sage-border)', fontWeight: selectedCategoryId === cat.id ? 400 : 300 }}>{cat.icon} {cat.name}</button>
        ))}
      </div>
      <div className="space-y-2 max-h-[50vh] overflow-y-auto">
        {services?.map(service => (
          <button key={service.id} onClick={() => onServiceSelect(service.id)}
            className="w-full text-left p-4 rounded-[var(--r-md)] border transition-all flex justify-between items-center min-h-[56px]"
            style={{ backgroundColor: selectedServiceId === service.id ? 'var(--sage-subtle)' : 'var(--bg-card)', borderColor: selectedServiceId === service.id ? 'var(--sage-border-strong)' : 'var(--sage-border)' }}>
            <div>
              <span className="font-display italic text-[18px] block" style={{ color: 'var(--cream)' }}>{service.name}</span>
              <span className="font-body text-[12px] flex items-center gap-2" style={{ color: 'var(--text-muted)', fontWeight: 300 }}><Clock size={12} /> {service.duration_minutes} min</span>
            </div>
            <span className="font-display text-[18px]" style={{ color: 'var(--sage)', fontWeight: 600 }}>₹{Number(service.price).toLocaleString('en-IN')}</span>
          </button>
        ))}
      </div>
    </FadeUp>
  );
}
