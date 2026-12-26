export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[#242a25] bg-[#121513] p-5 shadow-[0_8px_28px_rgba(0,0,0,0.28)] ${
        hover ? 'transition-colors duration-150 hover:border-[#364037] hover:bg-[#151916]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
