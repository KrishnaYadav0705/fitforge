export function Input({
  label,
  error,
  id,
  className = '',
  containerClassName = '',
  ...props
}) {
  const inputId = id || props.name;
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-xl border bg-[#191d1a] px-3.5 py-2.5 text-sm text-[#f3f5f2] placeholder-[#68716a] outline-none transition-colors focus:border-[#a3e635] focus:ring-2 focus:ring-[#a3e635]/20 ${
          error ? 'border-red-500/60' : 'border-[#262d27]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
