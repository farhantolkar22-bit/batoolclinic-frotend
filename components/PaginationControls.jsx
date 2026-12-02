'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PaginationControls({
  pagination,
  onPageChange,
  onLimitChange,
  itemLabel = 'bookings'
}) {
  if (!pagination || pagination.totalRecords === 0) {
    return null;
  }

  const { page, limit, totalRecords, totalPages, hasPrevPage, hasNextPage } = pagination;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalRecords);

  // Build visible page numbers (compact window around current page)
  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <div className="text-gray-600">
        Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
        <strong>{totalRecords}</strong> {itemLabel} (Page <strong>{page}</strong> of{' '}
        <strong>{totalPages}</strong>)
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onLimitChange && (
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Rows per page"
            className="px-2.5 py-1.5 bg-clinic-bg border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-clinic-primary"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        )}

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={!hasPrevPage}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-clinic-bg text-gray-700 font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {pages.map((p, idx) =>
            p === '...' ? (
              <span key={`dots-${idx}`} className="px-2 text-gray-400">
                ...
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`min-w-[30px] px-2.5 py-1.5 rounded-lg font-bold transition ${
                  p === page
                    ? 'bg-clinic-primary text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-clinic-bg'
                }`}
              >
                {p}
              </button>
            )
          )}

          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-clinic-bg text-gray-700 font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
