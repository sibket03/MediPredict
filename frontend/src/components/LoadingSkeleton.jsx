import React from 'react';

const LoadingSkeleton = ({ count = 3, height = 'h-20' }) => {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`w-full ${height} bg-slate-200/70 dark:bg-slate-800/70 rounded-2xl animate-pulse`}
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
