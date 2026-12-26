import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-[#8d968f]">
      <Loader2 className="h-7 w-7 animate-spin text-[#a3e635]" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#0a0c0b] flex items-center justify-center">
        {content}
      </div>
    );
  }
  return content;
}
