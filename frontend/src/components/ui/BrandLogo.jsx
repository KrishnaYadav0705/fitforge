import { Dumbbell } from 'lucide-react';

export function BrandLogo({ size = 'md' }) {
  const iconWrap = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex items-center justify-center bg-[#a3e635] text-[#0a0c0b] shadow-[0_0_20px_rgba(163,230,53,0.28)] ${iconWrap}`}
      >
        <Dumbbell className={`${iconSize} stroke-[2.5]`} />
      </span>
      <span className={`font-display font-extrabold tracking-tight text-[#f3f5f2] ${textSize}`}>
        Fit<span className="text-[#a3e635]">Forge</span>
      </span>
    </span>
  );
}
