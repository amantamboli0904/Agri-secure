interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  xs: 'w-7 h-7 rounded-lg p-0.5',
  sm: 'w-9 h-9 rounded-xl p-0.5',
  md: 'w-11 h-11 rounded-xl p-1',
  lg: 'w-16 h-16 rounded-2xl p-1.5',
  xl: 'w-20 h-20 rounded-2xl p-1.5',
};

export const AGRI_SECURE_LOGO_SRC = '/assets/aistudio/agri-secure-logo-only_e73c495a.jpg';

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  return (
    <div
      className={`bg-white flex items-center justify-center shrink-0 overflow-hidden shadow-xs ring-1 ring-black/5 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={AGRI_SECURE_LOGO_SRC}
        alt="Agri Secure logo"
        className="w-full h-full object-contain"
        decoding="async"
      />
    </div>
  );
}
