import React from 'react';
import { Inbox, RefreshCw } from 'lucide-react';

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="w-full overflow-hidden bg-white rounded-xl border border-gray-100 divide-y divide-gray-100 animate-pulse">
      {/* Header bar */}
      <div className="flex bg-gray-50/50 p-4 gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-200 rounded-md flex-1" />
        ))}
      </div>
      {/* Row list */}
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex p-4 gap-4 items-center">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-4 bg-gray-100 rounded-md flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
};

interface EmptyStateProps {
  title?: string;
  description?: string;
  onAction?: () => void;
  actionText?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  title = "No records found", 
  description = "There are currently no items matching your filter preferences.",
  onAction,
  actionText
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl border border-gray-100 shadow-sm max-w-xl mx-auto my-6">
      <div className="w-16 h-16 rounded-full bg-primary-50 text-primary flex items-center justify-center mb-4">
        <Inbox size={32} />
      </div>
      <h3 className="font-display font-semibold text-lg text-charcoal-800 tracking-tight">
        {title}
      </h3>
      <p className="text-sm text-charcoal-400 mt-2 max-w-sm">
        {description}
      </p>
      {onAction && (
        <button
          onClick={onAction}
          className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg shadow-md hover:bg-primary-600 transition-all"
        >
          <RefreshCw size={16} />
          <span>{actionText || "Reset Filters"}</span>
        </button>
      )}
    </div>
  );
};
