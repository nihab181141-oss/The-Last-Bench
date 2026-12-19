import React from 'react';

const TLB_NEW_LOGO_SRC = '/assets/aistudio/file_00000000699882118d4592ed8de27571_7e86f74d.png';

interface TlbDeskLockupSvgProps {
  className?: string;
}

export const TlbDeskLockupSvg: React.FC<TlbDeskLockupSvgProps> = ({ className = 'w-48 h-auto' }) => {
  const isOnDark = className.includes('text-[#FFFFFF]') || className.includes('text-white');

  return (
    <div
      className={`relative aspect-[1.16/1] overflow-hidden select-none shrink-0 ${
        isOnDark
          ? 'mix-blend-lighten'
          : 'rounded-2xl bg-[#033a25]'
      } ${className}`}
    >
      <img
        src={TLB_NEW_LOGO_SRC}
        alt="THE LAST BENCH"
        draggable={false}
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-none h-auto pointer-events-none ${
          isOnDark
            ? 'w-[136%] group-hover:opacity-90 transition-opacity'
            : 'w-[122%]'
        }`}
      />
    </div>
  );
};

