import React from 'react';

interface LovviLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  white?: boolean;
}

export const LovviLogo: React.FC<LovviLogoProps> = ({ className = '', size = 'md', white = false }) => {
  const sizeClasses = {
    sm: 'text-2xl h-7',
    md: 'text-3xl h-9',
    lg: 'text-4xl h-12',
  };

  const heartSizes = {
    sm: 'w-3.5 h-3.5 -top-1 right-[22px]',
    md: 'w-4 h-4 -top-1.5 right-[28px]',
    lg: 'w-6 h-6 -top-2 right-[36px]',
  };

  return (
    <div id="lovvi-brand-logo" className={`relative inline-flex items-center select-none font-bold tracking-tight ${sizeClasses[size]} ${className}`}>
      {/* Brand Name Text with exact soft bubbly geometry */}
      <span className={`${white ? 'text-white' : 'text-[#00AEF0]'} font-extrabold tracking-tighter flex items-center`}>
        lovv<span className="relative">i
          {/* Cute Floating Heart Dot above the 'i' or 'v' matching Bumpy/Lovvi logo */}
          <span className={`absolute ${heartSizes[size]} text-[#00AEF0] ${white ? '!text-white' : ''} transform -translate-y-1 scale-95 animate-pulse`}>
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full drop-shadow-sm">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </span>
        </span>
      </span>
    </div>
  );
};
