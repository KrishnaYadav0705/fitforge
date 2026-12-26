import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Trophy,
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Sparkles,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../api/client';
import { formatDisplayDate } from '../constants/options';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ActivityChart } from '../components/ActivityChart';
import { RestTimer } from '../components/RestTimer';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/dashboard');
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Unable to load dashboard.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading your dashboard..." />;

  if (error) {
    return (
      <EmptyState
        icon={Dumbbell}
        title="Could not load dashboard"
        description={error}
        action={<Button onClick={() => window.location.reload()}>Retry</Button>}
      />
    );
  }

  const firstName = (data?.userName || 'Athlete').split(' ')[0];
  const stats = data?.stats || {};
  const today = data?.todayWorkout;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a3e635]">
            {formatDisplayDate(data?.todayDate)}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-[#8d968f]">
            {data?.planName ? `Active plan: ${data.planName}` : 'Let’s get your first plan set up.'}
          </p>
        </div>
        <Link to="/plan">
          <Button>
            Open Workout Plan
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-[#8d968f]">
              Weekly Completion
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a3e635]/12 text-[#a3e635]">
              <CalendarCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#f3f5f2]">
            {stats.workoutsThisWeek ?? 0}
            <span className="text-lg font-medium text-[#707972]">
              /{stats.weeklyTarget ?? 0}
            </span>
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1e231f]">
            <div
              className="h-full rounded-full bg-[#a3e635] transition-all duration-300"
              style={{ width: `${stats.weeklyCompletionPct || 0}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[#8d968f]">
            {stats.weeklyCompletionPct || 0}% of this week’s goal
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-[#8d968f]">
              Total Workouts
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a3e635]/12 text-[#a3e635]">
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#f3f5f2]">
            {stats.totalCompletedWorkouts ?? 0}
          </p>
          <p className="mt-2 text-xs text-[#8d968f]">
            {stats.totalCompletedWorkouts > 0
              ? 'Logged sessions saved to your history'
              : 'Complete your first workout to start tracking'}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-[#8d968f]">
              Current Streak
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/12 text-amber-300">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#f3f5f2]">
            {stats.currentStreak ?? 0}{' '}
            <span className="text-base font-medium text-[#707972]">
              {stats.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-2 text-xs text-[#8d968f]">
            {stats.currentStreak > 0
              ? 'Consecutive active days logged'
              : 'Log a workout today to ignite your streak'}
          </p>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Today's Workout + Weekly Chart */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={today?.isRestDay ? 'sky' : today?.completedToday ? 'lime' : 'neutral'}>
                    {today?.dayLabel || 'Today'}
                  </Badge>
                  {today?.completedToday && (
                    <Badge tone="lime">
                      <CheckCircle2 className="h-3 w-3" /> Completed
                    </Badge>
                  )}
                </div>
                <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold text-[#f3f5f2]">
                  {today ? today.title : 'No active workout plan'}
                </h2>
                <p className="mt-1 text-sm text-[#8d968f]">
                  {today
                    ? today.focus
                    : 'Generate a personalized plan based on your equipment and schedule.'}
                </p>
              </div>
              {today && !today.isRestDay && (
                <div className="flex items-center gap-1.5 text-xs text-[#a3aca5] shrink-0">
                  <Clock className="h-4 w-4 text-[#a3e635]" />
                  <span>~{today.estimatedMinutes} min</span>
                </div>
              )}
            </div>

            {today && !today.isRestDay ? (
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#1f2420] pt-4">
                <div className="text-sm text-[#b8c1ba]">
                  <span className="font-semibold text-[#f3f5f2]">
                    {today.completedExercises}/{today.totalExercises}
                  </span>{' '}
                  exercises checked off today
                </div>
                <Link to="/plan">
                  <Button size="sm" variant={today.completedToday ? 'secondary' : 'primary'}>
                    {today.completedToday ? 'Review Workout' : 'Start Workout'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ) : !today ? (
              <div className="mt-5 border-t border-[#1f2420] pt-4">
                <Link to="/plan">
                  <Button size="sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate My Plan
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#1f2420] pt-4">
                <p className="text-xs text-[#8d968f]">
                  Recovery days help you stay consistent all week long.
                </p>
                <Link to="/plan">
                  <Button variant="secondary" size="sm">
                    View Full Week
                  </Button>
                </Link>
              </div>
            )}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#f3f5f2]">Weekly Activity</h2>
                <p className="text-xs text-[#8d968f]">Exercises completed each day this week</p>
              </div>
              <Link to="/progress" className="text-xs font-medium text-[#a3e635] hover:text-[#bef264]">
                View History
              </Link>
            </div>
            <ActivityChart data={data?.weeklyActivity || []} metric="exercises" height={210} />
          </Card>
        </div>

        {/* Right Column: Recent Activity + Rest Timer */}
        <div className="lg:col-span-4 space-y-6">
          <RestTimer initialSeconds={60} />

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#f3f5f2]">Recent Activity</h2>
              <Link to="/progress" className="text-xs text-[#a3e635] hover:text-[#bef264]">
                All
              </Link>
            </div>

            {data?.recentActivity?.length ? (
              <ul className="space-y-3">
                {data.recentActivity.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#1f2520] bg-[#161a17] p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#f3f5f2]">
                        {item.workoutTitle}
                      </p>
                      <p className="text-xs text-[#8d968f]">
                        {formatDisplayDate(item.completedDate)} · {item.exercisesCompleted}/
                        {item.totalExercises} exercises
                      </p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-[#a3e635] shrink-0 mt-0.5" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-[#272f28] px-4 py-6 text-center">
                <p className="text-sm font-medium text-[#c5cdc6]">No workouts logged yet</p>
                <p className="mt-1 text-xs text-[#7c857e]">
                  Your completed sessions will appear here automatically.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
