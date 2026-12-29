'use client';
import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { cn } from '@/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('font-body', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-2',
        month: 'flex flex-col gap-3',
        caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'font-headline text-sm font-semibold tracking-wide',
        nav: 'flex items-center gap-1',
        nav_button:
          'h-7 w-7 flex items-center justify-center rounded-full transition-colors bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--clay-subtle)] hover:text-[var(--clay)]',
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',
        table: 'w-full border-collapse',
        head_row: 'flex',
        head_cell:
          'text-[var(--text-muted)] rounded-md w-9 font-body font-medium text-[0.7rem] uppercase tracking-wider',
        row: 'flex w-full mt-1',
        cell: 'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
        day: 'h-9 w-9 p-0 font-body text-sm rounded-full transition-colors text-[var(--text-primary)] hover:bg-[var(--clay-subtle)] hover:text-[var(--clay)] aria-selected:opacity-100',
        day_selected:
          'bg-[var(--clay)] text-[var(--text-on-clay)] hover:bg-[var(--clay)] hover:text-[var(--text-on-clay)] focus:bg-[var(--clay)] focus:text-[var(--text-on-clay)]',
        day_today: 'border border-[var(--clay-border-strong)] text-[var(--clay)] font-semibold',
        day_outside: 'text-[var(--text-muted)] opacity-40 aria-selected:opacity-100',
        day_disabled: 'text-[var(--text-muted)] opacity-30 cursor-not-allowed',
        day_range_middle: 'aria-selected:bg-[var(--clay-subtle)] aria-selected:text-[var(--clay)]',
        day_hidden: 'invisible',
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft size={14} />,
        IconRight: () => <ChevronRight size={14} />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };
