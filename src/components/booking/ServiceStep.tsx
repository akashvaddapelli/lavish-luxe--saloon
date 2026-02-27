import { motion } from 'framer-motion';
import { Clock, Plus, Check, X } from 'lucide-react';

interface Props {
  categories: any[] | undefined;
  services: any[] | undefined;
  selectedCategoryId: string | null;
  selectedServiceIds: string[];
  onCategorySelect: (id: string | null) => void;
  onToggleService: (id: string) => void;
  totalDuration: number;
  totalPrice: number;
}

export default function ServiceStep({
  categories, services, selectedCategoryId, selectedServiceIds = [],
  onCategorySelect, onToggleService, totalDuration = 0, totalPrice = 0,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="font-display text-3xl md:text-4xl mb-2" style={{ color: 'var(--text-primary)' }}>
        Choose Services
      </h2>
      <p className="font-body text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
        Select one or more services
      </p>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2 -mx-1 px-1">
        <button
          onClick={() => onCategorySelect(null)}
          className="font-body text-sm px-5 py-2.5 rounded-full whitespace-nowrap min-h-[44px] transition-all"
          style={{
            backgroundColor: !selectedCategoryId ? 'var(--sage)' : 'var(--bg-surface)',
            color: !selectedCategoryId ? 'var(--text-on-sage)' : 'var(--text-secondary)',
            border: `1px solid ${!selectedCategoryId ? 'var(--sage)' : 'var(--border-default)'}`,
            fontWeight: !selectedCategoryId ? 500 : 400,
          }}
        >
          All
        </button>
        {categories?.map(cat => (
          <button
            key={cat.id}
            onClick={() => onCategorySelect(cat.id)}
            className="font-body text-sm px-5 py-2.5 rounded-full whitespace-nowrap min-h-[44px] transition-all"
            style={{
              backgroundColor: selectedCategoryId === cat.id ? 'var(--sage)' : 'var(--bg-surface)',
              color: selectedCategoryId === cat.id ? 'var(--text-on-sage)' : 'var(--text-secondary)',
              border: `1px solid ${selectedCategoryId === cat.id ? 'var(--sage)' : 'var(--border-default)'}`,
              fontWeight: selectedCategoryId === cat.id ? 500 : 400,
            }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Services list */}
      <div className="space-y-3 max-h-[55vh] overflow-y-auto pb-4">
        {services?.map(service => {
          const isSelected = selectedServiceIds.includes(service.id);
          return (
            <button
              key={service.id}
              onClick={() => onToggleService(service.id)}
              className="w-full text-left p-4 rounded-[var(--r-lg)] border-2 transition-all flex justify-between items-center min-h-[72px]"
              style={{
                backgroundColor: isSelected ? 'var(--sage-subtle)' : 'var(--bg-surface)',
                borderColor: isSelected ? 'var(--sage)' : 'var(--border-default)',
                boxShadow: isSelected ? 'var(--shadow-sm)' : 'none',
              }}
            >
              <div className="flex-1">
                <span className="font-body text-base block mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {service.name}
                </span>
                <span className="font-body text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={12} /> {service.duration_minutes} min
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-xl" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  ₹{Number(service.price).toLocaleString('en-IN')}
                </span>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                  style={{
                    backgroundColor: isSelected ? 'var(--sage)' : 'var(--bg-primary)',
                    border: `1px solid ${isSelected ? 'var(--sage)' : 'var(--border-default)'}`,
                  }}
                >
                  {isSelected ? <Check size={14} style={{ color: 'var(--text-on-sage)' }} /> : <Plus size={14} style={{ color: 'var(--text-secondary)' }} />}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected summary */}
      {selectedServiceIds.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 rounded-[var(--r-lg)] border"
          style={{ backgroundColor: 'var(--sage-subtle)', borderColor: 'var(--sage-border)' }}
        >
          <div className="flex justify-between items-center">
            <div>
              <span className="font-body text-sm" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {selectedServiceIds.length} service{selectedServiceIds.length > 1 ? 's' : ''}
              </span>
              <span className="font-body text-xs block" style={{ color: 'var(--text-secondary)' }}>
                {totalDuration} min total
              </span>
            </div>
            <span className="font-display text-2xl" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
              ₹{totalPrice.toLocaleString('en-IN')}
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
