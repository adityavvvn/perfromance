'use client';

import React, { memo } from 'react';

export interface AlertBadgeProps {
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  persistent?: boolean;
}

export const AlertBadge = memo(function AlertBadge({
  type,
  message,
  icon,
  onClose,
  persistent = false,
}: AlertBadgeProps) {
  const typeClasses = {
    success: {
      bg: 'bg-emerald-500/20 border-emerald-500/50',
      text: 'text-emerald-400',
      icon: 'text-emerald-400',
    },
    warning: {
      bg: 'bg-amber-500/20 border-amber-500/50',
      text: 'text-amber-400',
      icon: 'text-amber-400',
    },
    error: {
      bg: 'bg-rose-500/20 border-rose-500/50',
      text: 'text-rose-400',
      icon: 'text-rose-400',
    },
    info: {
      bg: 'bg-cyan-500/20 border-cyan-500/50',
      text: 'text-cyan-400',
      icon: 'text-cyan-400',
    },
  };

  const defaultIcons = {
    success: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  const classes = typeClasses[type];
  const displayIcon = icon || defaultIcons[type];

  return (
    <div
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border ${classes.bg} ${classes.text} backdrop-blur-sm shadow-lg animate-in fade-in slide-in-from-top-2`}
    >
      <div className={classes.icon}>{displayIcon}</div>
      <span className="text-sm font-medium">{message}</span>
      {onClose && !persistent && (
        <button
          onClick={onClose}
          className={`ml-2 ${classes.text} hover:opacity-75 transition-opacity`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
});

