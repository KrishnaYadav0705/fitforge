import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Flame,
  LineChart,
  ShieldCheck,
  Timer,
  Dumbbell,
  CheckCircle2,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: CalendarCheck,
    title: 'Tailored Weekly Plans',
    description:
      'Generate balanced home or gym workout schedules based on your experience level, equipment, and weekly availability.',
  },
  {
    icon: Timer,
    title: 'Built-In Rest Timer',
    description:
      'Stay focused between sets with an integrated countdown timer right inside your workout view.',
  },
  {
    icon: LineChart,
    title: 'Progress & History',
    description:
      'Review completed sessions, exercise logs, and weekly activity charts powered by your real training history.',
  },
  {
    icon: Flame,
    title: 'Streak Tracking',
    description:
      'Build lasting consistency with automatic workout streak tracking and clear weekly completion targets.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your account',
    description: 'Sign up securely and save your profile in seconds.',
  },
  {
    step: '02',
    title: 'Set your preferences',
    description: 'Choose home or gym training, equipment, experience level, and days per week.',
  },
  {
    step: '03',
    title: 'Train & track consistency',
    description: 'Check off exercises, time your rests, complete workouts, and review your progress.',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#0a0c0b] text-[#f3f5f2] overflow-x-hidden">
      {/* Subtle top ambient glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[480px] opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% -10%, rgba(163, 230, 53, 0.18), transparent 70%)',
        }}
      />

      {/* Header */}
      <header className="relative z-10 border-b border-[#1d221e]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">
                  Go to Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#a3e635]/25 bg-[#a3e635]/10 px-3.5 py-1 text-xs font-medium text-[#bef264]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Structured fitness tracking — simple & distraction-free
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Build Consistency.{' '}
              <span className="text-[#a3e635]">Track Progress.</span> Stay Strong.
            </h1>
            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#9ca59e]">
              FitForge turns your weekly schedule and available equipment into a clear, actionable
              workout plan—then tracks every exercise, rest period, and streak in one clean workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                <Button size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    I already have an account
                  </Button>
                </Link>
              )}
            </div>
            <p className="mt-4 text-xs text-[#6e7770]">
              General fitness templates with balanced rest days. No clutter, no calorie guilt.
            </p>
          </div>

          {/* Preview Showcase Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#242a25] bg-[#121513] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between border-b border-[#1f2420] pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#a3e635]">
                    Sample Week View
                  </p>
                  <p className="text-base font-bold text-[#f3f5f2] mt-0.5">
                    Home 3-Day Foundation
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#a3e635]/12 text-[#a3e635]">
                  <Dumbbell className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { day: 'Mon', title: 'Full Body Foundation', meta: '5 exercises · 30 min', done: true },
                  { day: 'Tue', title: 'Rest & Recovery', meta: 'Light walk & mobility', done: false, rest: true },
                  { day: 'Wed', title: 'Upper & Core', meta: '5 exercises · 30 min', done: true },
                  { day: 'Fri', title: 'Lower & Mobility', meta: '5 exercises · 25 min', done: false },
                ].map((item) => (
                  <div
                    key={item.day}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
                      item.rest
                        ? 'border-[#1d221e] bg-[#0f1210]'
                        : item.done
                          ? 'border-[#a3e635]/25 bg-[#a3e635]/8'
                          : 'border-[#242a25] bg-[#171b18]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-9 text-xs font-semibold uppercase text-[#8d968f]">
                        {item.day}
                      </span>
                      <div>
                        <p className={`text-sm font-medium ${item.rest ? 'text-[#8d968f]' : 'text-[#f3f5f2]'}`}>
                          {item.title}
                        </p>
                        <p className="text-xs text-[#707972]">{item.meta}</p>
                      </div>
                    </div>
                    {item.done && <CheckCircle2 className="h-4 w-4 text-[#a3e635] shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 border-t border-[#1b201c] bg-[#0d100e] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#a3e635]">
              Everything You Need
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              Designed for real weekly habits
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#242a25] bg-[#121513] p-5 transition-colors hover:border-[#343e35]"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#a3e635]/12 text-[#a3e635]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-[#f3f5f2]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8d968f]">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 border-t border-[#1b201c] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#a3e635]">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              From signup to first workout in minutes
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description }) => (
              <div
                key={step}
                className="rounded-2xl border border-[#242a25] bg-[#121513] p-6"
              >
                <span className="font-display text-3xl font-extrabold text-[#a3e635]/80">
                  {step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#f3f5f2]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8d968f]">{description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#a3e635]/20 bg-[#121810] p-6 sm:p-8">
            <div>
              <h3 className="text-xl font-bold text-[#f3f5f2]">Ready to start your week strong?</h3>
              <p className="mt-1 text-sm text-[#9ea7a0]">
                Build your personalized plan and track every session privately.
              </p>
            </div>
            <Link to={isAuthenticated ? '/dashboard' : '/register'}>
              <Button size="lg">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1b201c] py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-[#6e7770]">
          <BrandLogo size="sm" />
          <p>FitForge · Build Consistency. Track Progress. Stay Strong.</p>
          <p>General wellness planning only — not medical advice.</p>
        </div>
      </footer>
    </div>
  );
}
