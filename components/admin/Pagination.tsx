'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
        aria-label="Previous page"
        className="flex items-center justify-center w-8 h-8 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)' }}
      >
        <ChevronLeft size={14} />
      </button>
      <span className="font-body text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="flex items-center justify-center w-8 h-8 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ border: '1.5px solid var(--border-default)', color: 'var(--text-secondary)' }}
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
