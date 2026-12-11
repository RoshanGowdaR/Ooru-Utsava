import React from 'react';
import { CalendarX, RefreshCw } from 'lucide-react';

export default function EmptyState({
  title = 'No events found',
  description = 'Try adjusting your search criteria, selecting another ward, or browsing a different category.',
  actionText = 'Reset Filters',
  onAction,
}) {
  return (
    <div className="text-center py-16 px-4 max-w-md mx-auto bg-white rounded-card border border-outline-variant/30 shadow-subtle my-8">
      <div className="w-16 h-16 bg-surface-low text-primary rounded-full flex items-center justify-center mx-auto mb-4">
        <CalendarX className="w-8 h-8" />
      </div>
      <h3 className="font-headline font-bold text-lg text-on-surface mb-2">{title}</h3>
      <p className="text-xs text-on-surface-variant leading-relaxed mb-6">{description}</p>
      {onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-pill hover:bg-primary-container transition shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
}
