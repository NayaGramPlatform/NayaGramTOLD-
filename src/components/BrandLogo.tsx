import React, { useState } from 'react';
import officialLogo from '../assets/images/nayagram-official-logo.png';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-12 h-12 sm:w-14 sm:h-14',
} as const;

const FALLBACK_URL = 'https://i.postimg.cc/28x52GSZ/NG-Cyan-Logo.png';

export function BrandLogo({ size = 'md', className = '' }: Props) {
  const [src, setSrc] = useState<string>(officialLogo);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${SIZE_MAP[size]} rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center font-display font-extrabold text-sm tracking-tight shrink-0 shadow-md ${className}`}
        aria-label="NayaGram Official Logo"
      >
        NG
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="NayaGram Official Logo"
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== FALLBACK_URL) {
          setSrc(FALLBACK_URL);
        } else {
          setFailed(true);
        }
      }}
      className={`${SIZE_MAP[size]} rounded-full object-contain shrink-0 drop-shadow-[0_4px_12px_rgba(14,165,233,0.32)] ${className}`}
    />
  );
}
