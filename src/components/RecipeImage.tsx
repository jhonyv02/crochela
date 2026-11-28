import React, { useState } from 'react';
import { Scissors } from 'lucide-react';

interface RecipeImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
}

export const RecipeImage: React.FC<RecipeImageProps> = ({
  src,
  alt,
  title,
  className = '',
  loading = 'lazy',
  decoding = 'async',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE5] text-[#1B5E4A] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scissors className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
        <span className="text-sm font-medium text-[#1F2421] line-clamp-2">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
};
