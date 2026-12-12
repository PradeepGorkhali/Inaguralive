import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Official Banner',
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1D3A] via-[#132B52] to-[#0B1D3A] text-amber-200/90 p-6 text-center ${className}`}
      >
        <ImageIcon className="w-8 h-8 mb-2 opacity-75" />
        <span className="text-xs font-medium tracking-wide">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
