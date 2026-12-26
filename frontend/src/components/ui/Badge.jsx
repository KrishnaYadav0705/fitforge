const TONES = {
  lime: 'bg-[#a3e635]/12 text-[#bef264] border-[#a3e635]/25',
  neutral: 'bg-[#1e231f] text-[#b8c1ba] border-[#2c342d]',
  amber: 'bg-amber-400/12 text-amber-300 border-amber-400/25',
  sky: 'bg-sky-400/12 text-sky-300 border-sky-400/25',
  red: 'bg-red-400/12 text-red-300 border-red-400/25',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
