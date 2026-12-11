import React from 'react';

export default function LoadingSkeleton({ count = 6, type = 'card' }) {
  if (type === 'detail') {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-6">
        <div className="h-96 bg-surface-variant/40 rounded-card" />
        <div className="h-8 bg-surface-variant/40 rounded-md w-3/4" />
        <div className="h-4 bg-surface-variant/40 rounded-md w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="md:col-span-2 space-y-4">
            <div className="h-4 bg-surface-variant/40 rounded-md w-full" />
            <div className="h-4 bg-surface-variant/40 rounded-md w-5/6" />
            <div className="h-4 bg-surface-variant/40 rounded-md w-4/6" />
          </div>
          <div className="h-48 bg-surface-variant/40 rounded-card" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-card overflow-hidden border border-outline-variant/30 shadow-sm animate-pulse flex flex-col h-80"
        >
          <div className="aspect-[16/10] bg-surface-variant/40 w-full" />
          <div className="p-4 space-y-3 flex-grow flex flex-col">
            <div className="flex justify-between">
              <div className="h-3 bg-surface-variant/40 rounded-md w-1/3" />
              <div className="h-3 bg-surface-variant/40 rounded-md w-1/4" />
            </div>
            <div className="h-5 bg-surface-variant/40 rounded-md w-4/5" />
            <div className="h-3 bg-surface-variant/40 rounded-md w-full" />
            <div className="h-3 bg-surface-variant/40 rounded-md w-2/3" />
            <div className="mt-auto pt-3 border-t border-surface-low flex justify-between">
              <div className="h-4 bg-surface-variant/40 rounded-full w-20" />
              <div className="h-4 bg-surface-variant/40 rounded-md w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
