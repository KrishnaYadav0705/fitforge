import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  RefreshCw,
  Search,
  Clock,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Moon,
  Timer,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../api/client';
import { formatLabel } from '../constants/options';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { RestTimer } from '../components/RestTimer';

function getTodayDayNumber() {
  const d = new Date().getDay();
  return d === 0 ? 7 : d;
}

export function WorkoutPlanPage() {
  const toast = useToast();
  const [plan, setPlan] = useState(null);
  const [selectedDayNum, setSelectedDayNum] = useState(getTodayDayNumber());
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [busyExerciseId, setBusyExerciseId] = useState(null);
  const [busyDayId, setBusyDayId] = useState(null);
  const [notes, setNotes] = useState('');
  const [timerState, setTimerState] = useState({ seconds: 60, trigger: 0 });

  const loadPlan = useCallback(async () => {
    try {
      const { data } = await api.get('/plans/current');
      setPlan(data.plan);
      if (data.plan?.days?.length) {
        const match =
          data.plan.days.find((d) => d.dayNumber === getTodayDayNumber()) || data.plan.days[0];
        setSelectedDayNum((prev) =>
          data.plan.days.some((d) => d.dayNumber === prev) ? prev : match.dayNumber
        );
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load workout plan.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const activeDay = useMemo(
    () => plan?.days?.find((d) => d.dayNumber === selectedDayNum) || null,
    [plan, selectedDayNum]
  );

  useEffect(() => {
    setNotes(activeDay?.notesToday || '');
  }, [activeDay?.id, activeDay?.notesToday]);

  const filteredExercises = useMemo(() => {
    if (!activeDay?.exercises) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeDay.exercises;
    return activeDay.exercises.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) || ex.muscleGroup.toLowerCase().includes(q)
    );
  }, [activeDay, searchQuery]);

  const handleToggleExercise = async (exercise) => {
    setBusyExerciseId(exercise.id);
    const nextCompleted = !exercise.completedToday;
    try {
      await api.put(`/plans/exercises/${exercise.id}/complete`, { completed: nextCompleted });
      setPlan((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.id !== activeDay.id
            ? d
            : {
                ...d,
                exercises: d.exercises.map((ex) =>
                  ex.id === exercise.id ? { ...ex, completedToday: nextCompleted } : ex
                ),
              }
        ),
      }));
      if (nextCompleted && exercise.restSeconds) {
        setTimerState((s) => ({ seconds: exercise.restSeconds, trigger: s.trigger + 1 }));
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update exercise status.'));
    } finally {
      setBusyExerciseId(null);
    }
  };

  const handleToggleDayComplete = async () => {
    if (!activeDay) return;
    const nextCompleted = !activeDay.completedToday;
    setBusyDayId(activeDay.id);
    try {
      await api.put(`/plans/days/${activeDay.id}/complete`, {
        completed: nextCompleted,
        notes: notes.trim() || undefined,
      });
      setPlan((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.id !== activeDay.id
            ? d
            : {
                ...d,
                completedToday: nextCompleted,
                notesToday: nextCompleted ? notes.trim() : '',
                exercises: nextCompleted
                  ? d.exercises.map((ex) => ({ ...ex, completedToday: true }))
                  : d.exercises,
              }
        ),
      }));
      toast.success(
        nextCompleted
          ? `Awesome work! "${activeDay.title}" logged to your history.`
          : 'Workout completion removed for today.'
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not update workout completion.'));
    } finally {
      setBusyDayId(null);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    setConfirmRegen(false);
    try {
      const { data } = await api.post('/plans/generate');
      setPlan(data.plan);
      setSearchQuery('');
      toast.success('New workout plan generated from your preferences!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not regenerate workout plan.'));
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) return <Spinner label="Loading your workout plan..." />;

  if (!plan) {
    return (
      <EmptyState
        icon={Dumbbell}
        title="No active workout plan yet"
        description="Generate a safe, structured weekly schedule tailored to your experience level, home or gym preference, and available equipment."
        action={
          <Button onClick={handleRegenerate} loading={regenerating}>
            <Sparkles className="h-4 w-4" />
            Generate My Workout Plan
          </Button>
        }
      />
    );
  }

  const completedInDay = activeDay?.exercises?.filter((e) => e.completedToday).length || 0;
  const totalInDay = activeDay?.exercises?.length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone="lime">{formatLabel(plan.experienceLevel)}</Badge>
            <Badge tone="neutral">{formatLabel(plan.workoutLocation)}</Badge>
            <Badge tone="neutral">{plan.daysPerWeek} days / week</Badge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
            {plan.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#8d968f]">{plan.description}</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => setConfirmRegen(true)}
          loading={regenerating}
          className="shrink-0"
        >
          <RefreshCw className="h-4 w-4" />
          Regenerate Plan
        </Button>
      </div>

      {/* Weekly Calendar Strip */}
      <div className="grid grid-cols-7 gap-2">
        {plan.days.map((day) => {
          const isSelected = day.dayNumber === selectedDayNum;
          const isToday = day.dayNumber === getTodayDayNumber();
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                setSelectedDayNum(day.dayNumber);
                setSearchQuery('');
              }}
              className={`flex flex-col items-center rounded-xl border px-1 py-2.5 sm:px-2 sm:py-3 text-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#a3e635] bg-[#a3e635]/14 text-[#f3f5f2]'
                  : 'border-[#242a25] bg-[#121513] text-[#9aa39c] hover:border-[#374038]'
              }`}
            >
              <span className={`text-[11px] font-semibold uppercase ${isToday ? 'text-[#a3e635]' : ''}`}>
                {day.dayLabel}
              </span>
              <span className="mt-1.5 flex h-6 w-6 items-center justify-center rounded-full">
                {day.completedToday ? (
                  <CheckCircle2 className="h-4 w-4 text-[#a3e635]" />
                ) : day.isRestDay ? (
                  <Moon className="h-3.5 w-3.5 text-[#6e7770]" />
                ) : (
                  <span
                    className={`h-2 w-2 rounded-full ${isSelected ? 'bg-[#a3e635]' : 'bg-[#3b453d]'}`}
                  />
                )}
              </span>
              <span className="mt-1 hidden sm:block text-[10px] truncate max-w-full text-[#7c857e]">
                {day.isRestDay ? 'Rest' : 'Train'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day + Side Timer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {activeDay?.isRestDay ? (
            <Card className="py-10 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/12 text-sky-300">
                <Moon className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#f3f5f2]">{activeDay.title}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#8d968f]">
                {activeDay.focus}. Giving muscles time to recover keeps progress sustainable and
                prevents burnout.
              </p>
            </Card>
          ) : activeDay ? (
            <>
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-[#f3f5f2]">
                        {activeDay.title}
                      </h2>
                      {activeDay.completedToday && <Badge tone="lime">Completed</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-[#8d968f]">
                      {activeDay.focus} · ~{activeDay.estimatedMinutes} min · {completedInDay}/
                      {totalInDay} done
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f7871]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search exercises..."
                      className="w-full rounded-xl border border-[#262d27] bg-[#191d1a] py-2 pl-9 pr-3 text-sm text-[#f3f5f2] placeholder-[#68716a] outline-none focus:border-[#a3e635]"
                    />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#1e231f]">
                  <div
                    className="h-full rounded-full bg-[#a3e635] transition-all duration-300"
                    style={{
                      width: `${totalInDay > 0 ? Math.round((completedInDay / totalInDay) * 100) : 0}%`,
                    }}
                  />
                </div>
              </Card>

              {/* Exercises List */}
              {filteredExercises.length === 0 ? (
                <Card className="text-center py-8">
                  <p className="text-sm text-[#8d968f]">
                    No exercises match “{searchQuery}”.
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {filteredExercises.map((ex) => {
                    const isExpanded = expandedId === ex.id;
                    return (
                      <div
                        key={ex.id}
                        className={`rounded-2xl border p-4 transition-colors ${
                          ex.completedToday
                            ? 'border-[#a3e635]/30 bg-[#131910]'
                            : 'border-[#242a25] bg-[#121513]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleExercise(ex)}
                            disabled={busyExerciseId === ex.id}
                            className="mt-0.5 shrink-0 text-[#a3e635] hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer"
                            aria-label={`Mark ${ex.name} as ${ex.completedToday ? 'incomplete' : 'completed'}`}
                          >
                            {ex.completedToday ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              <Circle className="h-5 w-5 text-[#5b645d]" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className={`text-sm sm:text-base font-semibold ${
                                  ex.completedToday ? 'text-[#d9f99d] line-through decoration-[#a3e635]/50' : 'text-[#f3f5f2]'
                                }`}
                              >
                                {ex.name}
                              </h3>
                              <Badge tone="neutral">{ex.muscleGroup}</Badge>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9aa39c]">
                              <span>
                                <strong className="text-[#e7ece8]">{ex.sets}</strong> sets ×{' '}
                                <strong className="text-[#e7ece8]">{ex.reps}</strong>
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-[#a3e635]" />
                                {ex.restSeconds}s rest
                              </span>
                              <span>{formatLabel(ex.equipment)}</span>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#a3aca5] hover:text-[#f3f5f2] cursor-pointer"
                              >
                                {isExpanded ? (
                                  <>
                                    Hide instructions <ChevronUp className="h-3.5 w-3.5" />
                                  </>
                                ) : (
                                  <>
                                    How to do it <ChevronDown className="h-3.5 w-3.5" />
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTimerState((s) => ({
                                    seconds: ex.restSeconds || 60,
                                    trigger: s.trigger + 1,
                                  }))
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#a3e635] hover:text-[#bef264] cursor-pointer"
                              >
                                <Timer className="h-3.5 w-3.5" /> Start {ex.restSeconds}s rest
                              </button>
                            </div>

                            {isExpanded && (
                              <p className="mt-3 rounded-xl border border-[#222823] bg-[#0e110f] px-3.5 py-2.5 text-xs leading-relaxed text-[#b8c1ba]">
                                {ex.instructions}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Complete Workout Box */}
              <Card className="space-y-3">
                <label className="block text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
                  Optional Session Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                  placeholder="How did today’s session feel? (e.g., steady pace, extra focus on form)"
                  className="w-full rounded-xl border border-[#262d27] bg-[#191d1a] px-3.5 py-2.5 text-sm text-[#f3f5f2] placeholder-[#68716a] outline-none focus:border-[#a3e635]"
                />
                <Button
                  onClick={handleToggleDayComplete}
                  loading={busyDayId === activeDay.id}
                  variant={activeDay.completedToday ? 'secondary' : 'primary'}
                  className="w-full sm:w-auto"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {activeDay.completedToday ? 'Undo Workout Completion' : 'Mark Workout as Completed'}
                </Button>
              </Card>
            </>
          ) : null}
        </div>

        {/* Sticky Timer Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="lg:sticky lg:top-24 space-y-4">
            <RestTimer
              initialSeconds={timerState.seconds}
              activeTrigger={timerState.trigger}
            />
            <Card className="text-xs leading-relaxed text-[#8d968f]">
              <p className="font-semibold text-[#d4dcd5] mb-1">Training note</p>
              Warm up lightly before starting and stop any movement that causes sharp pain.
              Checking off an exercise automatically loads its suggested rest countdown.
            </Card>
          </div>
        </div>
      </div>

      {/* Confirm Regenerate Modal */}
      <Modal
        open={confirmRegen}
        onClose={() => setConfirmRegen(false)}
        title="Regenerate workout plan?"
      >
        <p className="text-sm text-[#a3aca5] leading-relaxed">
          This will create a fresh weekly schedule based on your current profile preferences.
          Your past workout history and completed sessions will stay safely saved.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmRegen(false)}>
            Cancel
          </Button>
          <Button onClick={handleRegenerate} loading={regenerating}>
            Regenerate
          </Button>
        </div>
      </Modal>
    </div>
  );
}
