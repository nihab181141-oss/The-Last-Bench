import React from 'react';

const TLB_STACKED_WHITE = '/assets/tlb-logo-white-transparent.png';
const TLB_STACKED_FOREST = '/assets/tlb-logo-forest-transparent.png';
const TLB_WORDMARK_WHITE = '/assets/tlb-wordmark-white-transparent.png';
const TLB_WORDMARK_FOREST = '/assets/tlb-wordmark-forest-transparent.png';

interface TlbDeskLockupSvgProps {
  className?: string;
  /** Kept for backwards compatibility; logos now always render on a pure transparent background. */
  framed?: boolean;
  variant?: 'auto' | 'dark' | 'light';
  layout?: 'stacked' | 'wordmark';
}

export const TlbDeskLockupSvg: React.FC<TlbDeskLockupSvgProps> = ({
  className = 'w-44 h-auto',
  variant = 'auto',
  layout = 'stacked',
}) => {
  const isOnDark =
    variant === 'dark' ||
    (variant === 'auto' &&
      (className.includes('text-[#FFFFFF]') ||
        className.includes('text-white') ||
        className.includes('text-[#F5F4DC]')));

  const src =
    layout === 'wordmark'
      ? isOnDark
        ? TLB_WORDMARK_WHITE
        : TLB_WORDMARK_FOREST
      : isOnDark
        ? TLB_STACKED_WHITE
        : TLB_STACKED_FOREST;

  return (
    <img
      src={src}
      alt="THE LAST BENCH"
      draggable={false}
      referrerPolicy="no-referrer"
      className={`block bg-transparent select-none object-contain pointer-events-none transition-transform duration-300 ${className}`}
    />
  );
};
