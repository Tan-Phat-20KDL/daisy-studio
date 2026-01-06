import React from 'react';

export const DaisyLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" fill="#fbbf24" stroke="none" />
    <path d="M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" stroke="#f59e0b" />
    <path d="M12 2C12 2 14 6 12 7C10 8 8 6 8 6" fill="#fff" stroke="#fbbf24" />
    <path d="M12 22C12 22 10 18 12 17C14 16 16 18 16 18" fill="#fff" stroke="#fbbf24" />
    <path d="M22 12C22 12 18 14 17 12C16 10 18 8 18 8" fill="#fff" stroke="#fbbf24" />
    <path d="M2 12C2 12 6 10 7 12C8 14 6 16 6 16" fill="#fff" stroke="#fbbf24" />
    <path d="M19.07 4.93C19.07 4.93 16.24 7.76 15.53 6.34C14.82 4.93 16.93 2.8 16.93 2.8" fill="#fff" stroke="#fbbf24" />
    <path d="M4.93 19.07C4.93 19.07 7.76 16.24 8.47 15.53C9.18 16.95 7.07 19.07 7.07 19.07" fill="#fff" stroke="#fbbf24" />
    <path d="M19.07 19.07C19.07 19.07 16.95 16.95 15.53 17.66C14.11 18.37 16.24 21.2 16.24 21.2" fill="#fff" stroke="#fbbf24" />
    <path d="M4.93 4.93C4.93 4.93 7.05 7.05 8.47 6.34C9.89 5.63 7.76 2.8 7.76 2.8" fill="#fff" stroke="#fbbf24" />
  </svg>
);

export const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-10">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
  </div>
);