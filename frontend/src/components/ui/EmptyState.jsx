export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2b332c] bg-[#101311] px-6 py-10 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#a3e635]/10 text-[#a3e635]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#f3f5f2]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#8d968f]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
