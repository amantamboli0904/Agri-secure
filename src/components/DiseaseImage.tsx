import { useState } from 'react';
import { Leaf } from 'lucide-react';

interface DiseaseImageProps {
  imagePath?: string;
  alt: string;
  className?: string;
}

export function DiseaseImage({ imagePath, alt, className = 'w-full h-48' }: DiseaseImageProps) {
  const [hasError, setHasError] = useState(false);

  if (imagePath && !hasError) {
    return (
      <div className={`overflow-hidden bg-[#E9EFE5] ${className}`}>
        <img
          src={imagePath}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Bespoke illustrated botanical symptom card when imagePath is omitted or fails to load
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#EDF3E8] via-[#E2ECD9] to-[#D4E2CA] flex flex-col items-center justify-center p-4 ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 180 120"
        className="w-40 h-28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Stem */}
        <path d="M90 110 C90 85, 88 65, 90 36" stroke="#2D5A37" strokeWidth="4" strokeLinecap="round" />
        {/* Healthy Left Leaf */}
        <path
          d="M89 72 C62 72, 42 56, 36 38 C56 36, 78 46, 89 72 Z"
          fill="#4A8C57"
          stroke="#264D2E"
          strokeWidth="2"
        />
        {/* Affected Right Leaf with angular spots */}
        <path
          d="M91 66 C118 66, 140 50, 146 30 C125 28, 102 40, 91 66 Z"
          fill="#5B9B64"
          stroke="#264D2E"
          strokeWidth="2"
        />
        <polygon points="116,46 126,42 128,51 118,54" fill="#6F4423" opacity="0.88" />
        <polygon points="103,52 110,49 111,57 104,59" fill="#6F4423" opacity="0.82" />
        {/* Cotton Boll */}
        <circle cx="90" cy="30" r="16" fill="#F8F9F6" stroke="#264D2E" strokeWidth="2" />
        <path d="M77 35 Q90 48 103 35" stroke="#264D2E" strokeWidth="2" fill="none" />
        {/* Boll Rot Lesion */}
        <ellipse cx="96" cy="27" rx="5.5" ry="4.5" fill="#5A3319" opacity="0.88" />
      </svg>
      <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#2E4D36]">
        <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
        {alt}
      </span>
    </div>
  );
}
