import React from 'react';

export const BrandSignature = ({ size = 'sm', inverted = false, subtitle }) => {
  const isLg = size === 'lg';
  return (
    <span className="inline-flex flex-col items-start select-none group">
      <span className="relative inline-flex items-baseline gap-1.5">
        <span
          className={`font-signature font-bold tracking-normal leading-none transition-colors ${
            isLg ? 'text-4xl sm:text-[2.6rem]' : 'text-[1.85rem] sm:text-[2rem]'
          } ${
            inverted
              ? 'text-white'
              : 'text-[#1E312B] dark:text-[#EDF3F0] group-hover:text-[#0E6B53] dark:group-hover:text-[#5FD1B0]'
          }`}
        >
          Sahulat
        </span>
        <span
          className="inline-block rounded-full w-1.5 h-1.5 mb-1.5 bg-[#F4A93C]"
          aria-hidden="true"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 120 12"
          fill="none"
          className={`absolute -bottom-1 left-0 w-full ${isLg ? 'h-2.5' : 'h-2'} pointer-events-none`}
        >
          <path
            d="M3 8.5C28 3.2 66 2.2 117 6.5"
            stroke={inverted ? '#5FD1B0' : 'var(--theme-primary, #0E6B53)'}
            strokeWidth={isLg ? '2.2' : '1.9'}
            strokeLinecap="round"
          />
          <path
            d="M74 9.5C92 8.2 104 7.8 113 8.8"
            stroke="#F4A93C"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {subtitle && (
        <span
          className={`font-mono text-[10px] tracking-[0.16em] uppercase mt-1.5 ${
            inverted ? 'text-[#5FD1B0]' : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          {subtitle}
        </span>
      )}
    </span>
  );
};
