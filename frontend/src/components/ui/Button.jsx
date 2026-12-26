import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#a3e635] text-[#0b0e08] font-semibold hover:bg-[#bef264] focus-visible:ring-[#a3e635]/50',
  secondary:
    'bg-[#191d1a] text-[#f3f5f2] border border-[#2a312b] hover:bg-[#222823] hover:border-[#374038] focus-visible:ring-[#a3e635]/40',
  ghost:
    'bg-transparent text-[#b8c1ba] hover:bg-[#191d1a] hover:text-[#f3f5f2] focus-visible:ring-[#a3e635]/30',
  danger:
    'bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 focus-visible:ring-red-400/40',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
