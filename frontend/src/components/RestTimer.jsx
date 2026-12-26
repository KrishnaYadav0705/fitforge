import { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';

const PRESETS = [30, 60, 90, 120];

export function RestTimer({ initialSeconds = 60, activeTrigger = 0 }) {
  const [duration, setDuration] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(false);

  // Allow exercise cards to load & auto-start a rest duration
  useEffect(() => {
    if (activeTrigger > 0) {
      setDuration(initialSeconds);
      setRemaining(initialSeconds);
      setRunning(true);
    }
  }, [initialSeconds, activeTrigger]);

  useEffect(() => {
    if (!running) return undefined;
    if (remaining <= 0) {
      setRunning(false);
      return undefined;
    }
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running, remaining]);

  const selectPreset = (sec) => {
    setRunning(false);
    setDuration(sec);
    setRemaining(sec);
  };

  const handleToggle = () => {
    if (remaining === 0) {
      setRemaining(duration);
      setRunning(true);
    } else {
      setRunning((prev) => !prev);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(duration);
  };

  const mins = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;

  return (
    <div className="rounded-2xl border border-[#242a25] bg-[#121513] p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#f3f5f2]">
          <Timer className="h-4 w-4 text-[#a3e635]" />
          <span>Rest Timer</span>
        </div>
        <span className="text-xs text-[#8d968f]">
          {remaining === 0 && !running ? 'Rest complete' : running ? 'Counting down' : 'Ready'}
        </span>
      </div>

      <div className="my-3 text-center">
        <div className="font-display text-4xl font-bold tabular-nums tracking-tight text-[#f3f5f2]">
          {mins}:{secs}
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1e231f]">
          <div
            className="h-full rounded-full bg-[#a3e635] transition-all duration-300"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
      </div>

      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {PRESETS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => selectPreset(sec)}
            className={`rounded-lg border py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              duration === sec
                ? 'border-[#a3e635]/40 bg-[#a3e635]/12 text-[#bef264]'
                : 'border-[#252c26] bg-[#181c19] text-[#9aa39c] hover:text-[#f3f5f2]'
            }`}
          >
            {sec}s
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Button onClick={handleToggle} className="flex-1" size="sm">
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {running ? 'Pause' : remaining === 0 ? 'Restart' : 'Start'}
        </Button>
        <Button variant="secondary" onClick={handleReset} size="sm" aria-label="Reset timer">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
