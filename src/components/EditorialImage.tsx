import React, { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fallbackTitle?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
  fallbackTitle,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-center justify-center overflow-hidden bg-[#171717] border border-[#F1E9D8]/10 ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#C63225]/15 via-transparent to-[#0D0D0D]"
        />
        <div className="relative px-6 py-8 text-center">
          <span className="block font-serif text-sm tracking-[0.2em] uppercase text-[#F1E9D8]/80">
            {fallbackTitle || 'Soma Roy'}
          </span>
          <span className="mt-1 block text-xs text-[#AAA49A]">{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={`h-full w-full ${src.endsWith('.png') ? 'object-contain' : 'object-cover'} ${src.endsWith('/campus.jpg') ? 'grayscale' : ''} ${imgClassName}`}
      />
    </div>
  );
};
