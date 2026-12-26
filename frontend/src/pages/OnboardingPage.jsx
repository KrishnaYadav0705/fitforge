import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Dumbbell, Home, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api, getApiErrorMessage } from '../api/client';
import {
  DAYS_OPTIONS,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_LEVELS,
  INTEREST_OPTIONS,
  WORKOUT_LOCATIONS,
} from '../constants/options';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function OnboardingPage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.profile?.age || '',
    experienceLevel: user?.profile?.experienceLevel || 'beginner',
    workoutLocation: user?.profile?.workoutLocation || 'home',
    equipment: user?.profile?.equipment?.length ? user.profile.equipment : ['bodyweight'],
    daysPerWeek: user?.profile?.daysPerWeek || 3,
    interests: user?.profile?.interests || ['general_fitness'],
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleMulti = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      const next = exists ? prev[field].filter((v) => v !== value) : [...prev[field], value];
      return { ...prev, [field]: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    const ageNum = Number(form.age);
    if (!ageNum || ageNum < 13 || ageNum > 100) {
      setError('Please enter a valid age between 13 and 100.');
      return;
    }
    if (form.equipment.length === 0) {
      setError('Please select at least one available equipment option.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/profile/onboarding', {
        ...form,
        name: form.name.trim(),
        age: ageNum,
      });
      updateUser(data.user);
      toast.success('Your personalized workout plan is ready!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0c0b] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo />
          <h1 className="mt-6 font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
            Let’s build your FitForge plan
          </h1>
          <p className="mt-2 max-w-lg text-sm text-[#8d968f]">
            Tell us a few quick preferences so we can generate a safe, balanced weekly schedule.
            You can update these anytime.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#242a25] bg-[#121513] p-5 sm:p-8 shadow-2xl"
        >
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Basic Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Your Name"
              name="name"
              placeholder="Alex Morgan"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input
              label="Age"
              name="age"
              type="number"
              min="13"
              max="100"
              placeholder="26"
              value={form.age}
              onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              required
            />
          </div>

          {/* Experience Level */}
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Fitness Experience Level
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {EXPERIENCE_LEVELS.map((opt) => {
                const selected = form.experienceLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, experienceLevel: opt.value }))}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/10'
                        : 'border-[#252c26] bg-[#181c19] hover:border-[#374038]'
                    }`}
                  >
                    <p className={`text-sm font-semibold ${selected ? 'text-[#bef264]' : 'text-[#f3f5f2]'}`}>
                      {opt.label}
                    </p>
                    <p className="mt-1 text-xs text-[#8d968f] leading-snug">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Workout Preference */}
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Workout Preference
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {WORKOUT_LOCATIONS.map((opt) => {
                const selected = form.workoutLocation === opt.value;
                const Icon = opt.value === 'home' ? Home : Dumbbell;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, workoutLocation: opt.value }))}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/10'
                        : 'border-[#252c26] bg-[#181c19] hover:border-[#374038]'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 mt-0.5 ${selected ? 'text-[#a3e635]' : 'text-[#8d968f]'}`}
                    />
                    <div>
                      <p className={`text-sm font-semibold ${selected ? 'text-[#bef264]' : 'text-[#f3f5f2]'}`}>
                        {opt.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[#8d968f]">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Available Equipment */}
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Available Equipment (select all that apply)
            </p>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const selected = form.equipment.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti('equipment', opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/15 text-[#bef264]'
                        : 'border-[#272f28] bg-[#181c19] text-[#a3aca5] hover:text-[#f3f5f2]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Days per week */}
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Preferred Workout Days Per Week
            </p>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {DAYS_OPTIONS.map((d) => {
                const selected = form.daysPerWeek === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, daysPerWeek: d }))}
                    className={`rounded-xl border py-2.5 px-1 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635] bg-[#a3e635] text-[#0b0e08]'
                        : 'border-[#272f28] bg-[#181c19] text-[#c5cdc6] hover:border-[#374038]'
                    }`}
                  >
                    <span className="sm:hidden">{d}d</span>
                    <span className="hidden sm:inline">{d} days</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interests */}
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              General Fitness Interests (optional)
            </p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const selected = form.interests.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti('interests', opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/15 text-[#bef264]'
                        : 'border-[#272f28] bg-[#181c19] text-[#a3aca5] hover:text-[#f3f5f2]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="submit" loading={submitting} size="lg" className="w-full">
            Save Preferences & Generate Plan
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
