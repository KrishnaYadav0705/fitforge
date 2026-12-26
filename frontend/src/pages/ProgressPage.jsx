import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Save,
  Trophy,
  X,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../api/client';
import { formatDisplayDate } from '../constants/options';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ActivityChart } from '../components/ActivityChart';

export function ProgressPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [metric, setMetric] = useState('workouts');
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const loadHistory = useCallback(async (from = '', to = '') => {
    setLoading(true);
    try {
      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const { data: res } = await api.get('/history', { params });
      setData(res);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to load progress history.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    loadHistory(fromDate, toDate);
  };

  const handleResetFilter = () => {
    setFromDate('');
    setToDate('');
    loadHistory('', '');
  };

  const startEditNote = (entry) => {
    setEditingId(entry.id);
    setNoteDraft(entry.notes || '');
  };

  const saveNote = async (id) => {
    setSavingNote(true);
    try {
      const { data: res } = await api.patch(`/history/${id}/note`, { notes: noteDraft.trim() });
      setData((prev) => ({
        ...prev,
        histories: prev.histories.map((h) => (h.id === id ? res.entry : h)),
      }));
      setEditingId(null);
      toast.success('Activity note saved.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save note.'));
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
            Progress Tracker
          </h1>
          <p className="mt-1 text-sm text-[#8d968f]">
            Review your completed workouts, exercise log, and weekly consistency.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[#242a25] bg-[#121513] px-4 py-2.5">
          <Trophy className="h-5 w-5 text-[#a3e635]" />
          <div>
            <p className="text-[11px] uppercase tracking-wide text-[#8d968f]">Total Completed</p>
            <p className="font-display text-lg font-bold leading-none text-[#f3f5f2]">
              {data?.totalCompleted ?? 0} workouts
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Activity Chart */}
      <Card>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#f3f5f2]">This Week’s Activity</h2>
            <p className="text-xs text-[#8d968f]">Switch between completed workouts and exercises</p>
          </div>
          <div className="inline-flex rounded-xl border border-[#252c26] bg-[#0e110f] p-1 self-start">
            {['workouts', 'exercises'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  metric === m ? 'bg-[#a3e635] text-[#0b0e08]' : 'text-[#8d968f] hover:text-[#f3f5f2]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <ActivityChart data={data?.weeklyActivity || []} metric={metric} height={240} />
      </Card>

      {/* Date Filter */}
      <Card>
        <form onSubmit={handleApplyFilter} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              <Calendar className="h-3.5 w-3.5" /> From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-[#262d27] bg-[#191d1a] px-3 py-2 text-sm text-[#f3f5f2] outline-none focus:border-[#a3e635]"
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              <Calendar className="h-3.5 w-3.5" /> To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-[#262d27] bg-[#191d1a] px-3 py-2 text-sm text-[#f3f5f2] outline-none focus:border-[#a3e635]"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="md">
              Filter
            </Button>
            {(fromDate || toDate) && (
              <Button type="button" variant="secondary" onClick={handleResetFilter}>
                Reset
              </Button>
            )}
          </div>
        </form>
      </Card>

      {loading ? (
        <Spinner label="Loading workout history..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Workout History List */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-semibold text-[#f3f5f2]">Workout History</h2>
            {data?.histories?.length ? (
              <div className="space-y-3">
                {data.histories.map((entry) => (
                  <Card key={entry.id} className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#a3e635] shrink-0" />
                          <h3 className="text-sm sm:text-base font-semibold text-[#f3f5f2]">
                            {entry.workoutTitle}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-[#8d968f]">
                          {entry.workoutFocus} · {entry.exercisesCompleted}/{entry.totalExercises} exercises
                        </p>
                      </div>
                      <Badge tone="neutral">{formatDisplayDate(entry.completedDate)}</Badge>
                    </div>

                    {editingId === entry.id ? (
                      <div className="space-y-2 border-t border-[#1f2420] pt-3">
                        <textarea
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          maxLength={500}
                          placeholder="Add an optional note about this session..."
                          className="w-full rounded-xl border border-[#2a312b] bg-[#191d1a] px-3 py-2 text-xs text-[#f3f5f2] outline-none focus:border-[#a3e635]"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => saveNote(entry.id)} loading={savingNote}>
                            <Save className="h-3.5 w-3.5" /> Save Note
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                            <X className="h-3.5 w-3.5" /> Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3 border-t border-[#1f2420] pt-3">
                        <p className="text-xs text-[#a3aca5] leading-relaxed">
                          {entry.notes ? entry.notes : 'No notes added for this session.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => startEditNote(entry)}
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#a3e635] hover:text-[#bef264] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" /> {entry.notes ? 'Edit' : 'Add note'}
                        </button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title="No workout records found"
                description={
                  fromDate || toDate
                    ? 'Try widening or resetting your date filter to see past workouts.'
                    : 'Complete a workout from My Plan to build your training history.'
                }
              />
            )}
          </div>

          {/* Exercise Completion History */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-semibold text-[#f3f5f2]">Recent Completed Exercises</h2>
            {data?.exerciseCompletions?.length ? (
              <Card className="p-0 overflow-hidden">
                <ul className="divide-y divide-[#1f2420]">
                  {data.exerciseCompletions.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#f3f5f2]">
                          {item.exerciseName}
                        </p>
                        <p className="text-xs text-[#8d968f]">
                          {item.muscleGroup} · {item.sets} × {item.reps}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#7c857e]">
                        {formatDisplayDate(item.completedDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="No exercises logged yet"
                description="Exercises you check off during workouts will show up here."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
