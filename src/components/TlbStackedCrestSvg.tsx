import React from 'react';

interface TlbStackedCrestSvgProps {
  className?: string;
  variant?: 'auto' | 'dark' | 'light';
}

export const TlbStackedCrestSvg: React.FC<TlbStackedCrestSvgProps> = ({
  className = 'w-12 h-12',
  variant = 'auto',
}) => {
  const isLightOnDark =
    variant === 'dark' ||
    (variant === 'auto' &&
      (className.includes('text-[#FFFFFF]') ||
        className.includes('text-white') ||
        className.includes('text-[#F5F4DC]') ||
        className.includes('text-[#C8F34A]')));

  const src = isLightOnDark
    ? '/assets/tlb-logo-white-transparent.png'
    : '/assets/tlb-logo-forest-transparent.png';

  return (
    <img
      src={src}
      alt="THE LAST BENCH"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`block bg-transparent object-contain select-none pointer-events-none ${className}`}
    />
  );
};
