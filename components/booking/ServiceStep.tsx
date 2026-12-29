'use client';
import { motion } from 'framer-motion';
import { Clock, Plus, Check, AlertTriangle, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const SEPARATE_APPOINTMENT_MESSAGE = 'Available only as a separate appointment.';

interface Props {
  categories: any[] | undefined;
  services: any[] | undefined;
  selectedCategoryId: string | null;
  selectedServiceIds: string[];
  selectedServices?: any[];
  onCategorySelect: (id: string | null) => void;
  onToggleService: (id: string) => void;
  totalDuration: number;
  totalPrice: number;
  noEligibleStylist?: boolean;
  // Ids of services that could still be added to the current selection and
  // leave at least one stylist able to perform the whole set. `null` means
  // nothing is selected yet, so nothing should be disabled.
  compatibleServiceIds?: string[] | null;
  // Pairs within the current selection that no single stylist can perform
  // together — only populated when the full selection is already impossible.
  conflictingPairs?: [string, string][];
}

export default function ServiceStep({
  categories, services, selectedCategoryId, selectedServiceIds = [], selectedServices = [],
  onCategorySelect, onToggleService, totalDuration = 0, totalPrice = 0,
  noEligibleStylist = false, compatibleServiceIds = null, conflictingPairs = [],
}: Props) {
  const serviceName = (id: string) => selectedServices.find((s: any) => s.id === id)?.name ?? 'that service';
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

      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6 pb-2 -mx-1 px-1">
        <button
          onClick={() => onCategorySelect(null)}
          className="font-body text-sm px-5 py-2.5 rounded-full whitespace-nowrap min-h-[44px] transition-all"
          style={{
            backgroundColor: !selectedCategoryId ? 'var(--clay)' : 'var(--bg-surface)',
            color: !selectedCategoryId ? 'var(--text-on-clay)' : 'var(--text-secondary)',
            border: `1px solid ${!selectedCategoryId ? 'var(--clay)' : 'var(--border-default)'}`,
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
              backgroundColor: selectedCategoryId === cat.id ? 'var(--clay)' : 'var(--bg-surface)',
              color: selectedCategoryId === cat.id ? 'var(--text-on-clay)' : 'var(--text-secondary)',
              border: `1px solid ${selectedCategoryId === cat.id ? 'var(--clay)' : 'var(--border-default)'}`,
              fontWeight: selectedCategoryId === cat.id ? 500 : 400,
            }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="space-y-3 max-h-[55vh] overflow-y-auto pb-4">
        {services?.map(service => {
          const isSelected = selectedServiceIds.includes(service.id);
          const isDisabled = !isSelected && compatibleServiceIds !== null && !compatibleServiceIds.includes(service.id);
          return (
            <button
              key={service.id}
              onClick={() => {
                if (isDisabled) { toast(SEPARATE_APPOINTMENT_MESSAGE, { icon: '🔒' }); return; }
                onToggleService(service.id);
              }}
              title={isDisabled ? SEPARATE_APPOINTMENT_MESSAGE : undefined}
              aria-disabled={isDisabled}
              className="w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center min-h-[72px]"
              style={{
                backgroundColor: isSelected ? 'var(--clay-subtle)' : 'var(--bg-surface)',
                borderColor: isSelected ? 'var(--clay)' : 'var(--border-default)',
                boxShadow: isSelected ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                opacity: isDisabled ? 0.45 : 1,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
              }}
            >
              <div className="flex-1">
                <span className="font-body text-base block mb-1" style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                  {service.name}
                </span>
                <span className="font-body text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={12} /> {service.durationMinutes} min
                </span>
                {isDisabled && (
                  <span className="font-body text-xs flex items-center gap-1.5 mt-1" style={{ color: 'var(--clay)' }}>
                    <Lock size={11} /> {SEPARATE_APPOINTMENT_MESSAGE}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-xl" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  ₹{Number(service.price).toLocaleString('en-IN')}
                </span>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                  style={{
                    backgroundColor: isSelected ? 'var(--clay)' : 'var(--bg-primary)',
                    border: `1px solid ${isSelected ? 'var(--clay)' : 'var(--border-default)'}`,
                  }}
                >
                  {isSelected ? <Check size={14} style={{ color: 'var(--text-on-clay)' }} /> : isDisabled ? <Lock size={13} style={{ color: 'var(--text-secondary)' }} /> : <Plus size={14} style={{ color: 'var(--text-secondary)' }} />}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedServiceIds.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--clay-subtle)', borderColor: 'var(--clay-border)' }}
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

      {noEligibleStylist && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 rounded-xl border flex items-start gap-3"
          style={{ backgroundColor: 'var(--clay-subtle)', borderColor: 'var(--clay-border)' }}
          role="alert"
        >
          <AlertTriangle size={18} style={{ color: 'var(--clay)', flexShrink: 0, marginTop: 2 }} />
          <div className="font-body text-sm" style={{ color: 'var(--text-primary)' }}>
            <span style={{ fontWeight: 500 }}>⚠ No stylist can perform all of these services in a single appointment.</span>
            {conflictingPairs.length > 0 && (
              <ul className="mt-2 space-y-1 list-disc pl-4">
                {conflictingPairs.map(([aId, bId]) => (
                  <li key={`${aId}-${bId}`}>
                    <span style={{ fontWeight: 500 }}>{serviceName(aId)}</span> and <span style={{ fontWeight: 500 }}>{serviceName(bId)}</span> can&apos;t be done by the same stylist.
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2">Remove one of the conflicting services above, or book them as separate appointments.</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
