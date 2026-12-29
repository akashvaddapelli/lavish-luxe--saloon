'use client';
import * as React from 'react';
import { format, parseISO } from 'date-fns';
import { CalendarIcon, X } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

function ClearButton({ onClear }: { onClear: () => void }) {
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label="Clear date"
      onClick={e => { e.stopPropagation(); onClear(); }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); onClear(); }
      }}
      className="ml-auto flex-shrink-0 rounded-full p-0.5 transition-colors hover:bg-[var(--clay-subtle)] hover:text-[var(--clay)]"
    >
      <X size={12} />
    </span>
  );
}

interface DatePickerProps {
  value: string; // yyyy-MM-dd or ''
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** Themed single-date picker. Keeps the same `yyyy-MM-dd` string contract as a native `<input type="date">`. */
export function DatePicker({ value, onChange, placeholder = 'Select date', className }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const selected = value ? parseISO(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-10 items-center gap-2 rounded-xl px-3 font-body text-sm transition-colors',
            className
          )}
          style={{ backgroundColor: 'var(--bg-input)', border: '1.5px solid var(--border-default)', color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}
        >
          <CalendarIcon size={14} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span className="whitespace-nowrap">{value && selected ? format(selected, 'MMM d, yyyy') : placeholder}</span>
          {value && <ClearButton onClear={() => onChange('')} />}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={date => { onChange(date ? format(date, 'yyyy-MM-dd') : ''); setOpen(false); }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

interface DateTimePickerProps {
  value: string; // yyyy-MM-ddTHH:mm or ''
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/** Themed date+time picker. Keeps the same `yyyy-MM-ddTHH:mm` string contract as a native `<input type="datetime-local">`. */
export function DateTimePicker({ value, onChange, placeholder = 'Select date & time', className }: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [datePart, timePart] = value ? value.split('T') : ['', ''];
  const selected = datePart ? parseISO(datePart) : undefined;

  const commit = (nextDate: string, nextTime: string) => {
    onChange(nextDate ? `${nextDate}T${nextTime || '00:00'}` : '');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-10 w-full items-center gap-2 rounded-xl px-3 font-body text-sm transition-colors',
            className
          )}
          style={{ backgroundColor: 'var(--bg-input)', border: '1.5px solid var(--border-default)', color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}
        >
          <CalendarIcon size={14} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span className="truncate">{selected ? `${format(selected, 'MMM d, yyyy')} · ${timePart || '00:00'}` : placeholder}</span>
          {value && <ClearButton onClear={() => onChange('')} />}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={date => commit(date ? format(date, 'yyyy-MM-dd') : '', timePart)}
          initialFocus
        />
        <div className="mt-2 flex items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--border-default)' }}>
          <label className="font-body text-xs" style={{ color: 'var(--text-secondary)' }}>Time</label>
          <input
            type="time"
            value={timePart}
            onChange={e => commit(datePart || format(new Date(), 'yyyy-MM-dd'), e.target.value)}
            className="h-8 flex-1 rounded-lg px-2 font-body text-sm"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' }}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
