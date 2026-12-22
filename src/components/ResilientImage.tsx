import React, { useState } from 'react';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  const hasValidRealUrl =
    Boolean(src) &&
    !src.includes('179715258') &&
    (src.startsWith('http://') ||
      src.startsWith('https://') ||
      src.startsWith('data:') ||
      src.startsWith('/assets/'));

  if (failed || !hasValidRealUrl) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-[#F5F4DC] text-[#063D30]/75 ${className}`}
        aria-label={alt}
      >
        <TlbStackedCrestSvg className="w-16 h-16 shrink-0" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
