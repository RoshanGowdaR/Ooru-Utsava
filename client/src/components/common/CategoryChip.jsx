import React from 'react';

export default function CategoryChip({ category, active, onClick, count }) {
  return (
    <button
      onClick={() => onClick(category)}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-pill text-xs font-semibold whitespace-nowrap transition-all duration-200 border shadow-sm ${
        active
          ? 'bg-primary text-white border-primary shadow-md scale-105'
          : 'bg-white text-on-surface hover:bg-surface-low border-outline-variant/60 hover:border-primary/40'
      }`}
    >
      {category.icon && (
        <span className="material-symbols-outlined text-base">
          {category.icon}
        </span>
      )}
      <span>{category.name}</span>
      {count !== undefined && (
        <span
          className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            active ? 'bg-white/20 text-white' : 'bg-surface-low text-on-surface-variant'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
