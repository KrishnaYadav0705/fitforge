import { useEffect, useState } from 'react';
import { Check, RefreshCw, Save, AlertCircle } from 'lucide-react';
import { api, getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DAYS_OPTIONS,
  EQUIPMENT_OPTIONS,
  EXPERIENCE_LEVELS,
  INTEREST_OPTIONS,
  WORKOUT_LOCATIONS,
} from '../constants/options';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    age: '',
    experienceLevel: 'beginner',
    workoutLocation: 'home',
    equipment: ['bodyweight'],
    daysPerWeek: 3,
    interests: [],
  });
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState('');
  const [dirtyPrefs, setDirtyPrefs] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      age: user.profile?.age || '',
      experienceLevel: user.profile?.experienceLevel || 'beginner',
      workoutLocation: user.profile?.workoutLocation || 'home',
      equipment: user.profile?.equipment?.length ? user.profile.equipment : ['bodyweight'],
      daysPerWeek: user.profile?.daysPerWeek || 3,
      interests: user.profile?.interests || [],
    });
  }, [user]);

  const toggleMulti = (field, value) => {
    setDirtyPrefs(true);
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    const ageNum = Number(form.age);
    if (!ageNum || ageNum < 13 || ageNum > 100) {
      setError('Please enter a valid age between 13 and 100.');
      return;
    }
    if (form.equipment.length === 0) {
      setError('Please select at least one equipment option.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/profile', {
        ...form,
        name: form.name.trim(),
        age: ageNum,
      });
      updateUser(data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRegeneratePlan = async () => {
    setRegenerating(true);
    try {
      await api.post('/plans/generate');
      setDirtyPrefs(false);
      toast.success('Workout plan regenerated from your updated preferences!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not regenerate workout plan.'));
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f3f5f2]">
          Profile & Preferences
        </h1>
        <p className="mt-1 text-sm text-[#8d968f]">
          Manage your account details and training setup. Regenerate your plan anytime after
          making changes.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <Card className="space-y-4">
          <h2 className="text-base font-semibold text-[#f3f5f2]">Account Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              label="Age"
              type="number"
              min="13"
              max="100"
              value={form.age}
              onChange={(e) => {
                setDirtyPrefs(true);
                setForm((p) => ({ ...p, age: e.target.value }));
              }}
            />
          </div>
          <Input label="Email Address" value={user?.email || ''} disabled className="opacity-65" />
        </Card>

        <Card className="space-y-5">
          <h2 className="text-base font-semibold text-[#f3f5f2]">Workout Preferences</h2>

          {/* Experience */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Experience Level
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {EXPERIENCE_LEVELS.map((opt) => {
                const selected = form.experienceLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setDirtyPrefs(true);
                      setForm((p) => ({ ...p, experienceLevel: opt.value }));
                    }}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/12 text-[#bef264]'
                        : 'border-[#262d27] bg-[#181c19] text-[#a3aca5] hover:text-[#f3f5f2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Workout Location
            </p>
            <div className="grid grid-cols-2 gap-2">
              {WORKOUT_LOCATIONS.map((opt) => {
                const selected = form.workoutLocation === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setDirtyPrefs(true);
                      setForm((p) => ({ ...p, workoutLocation: opt.value }));
                    }}
                    className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635]/60 bg-[#a3e635]/12 text-[#bef264]'
                        : 'border-[#262d27] bg-[#181c19] text-[#a3aca5] hover:text-[#f3f5f2]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Days per week */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Preferred Workout Days Per Week
            </p>
            <div className="grid grid-cols-5 gap-2">
              {DAYS_OPTIONS.map((d) => {
                const selected = form.daysPerWeek === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDirtyPrefs(true);
                      setForm((p) => ({ ...p, daysPerWeek: d }));
                    }}
                    className={`rounded-xl border py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#a3e635] bg-[#a3e635] text-[#0b0e08]'
                        : 'border-[#262d27] bg-[#181c19] text-[#b8c1ba] hover:border-[#374038]'
                    }`}
                  >
                    {d}d
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              Available Equipment
            </p>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const selected = form.equipment.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti('equipment', opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

          {/* Interests */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#a3aca5]">
              General Fitness Interests
            </p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const selected = form.interests.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleMulti('interests', opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

          <div className="flex flex-col sm:flex-row gap-3 border-t border-[#1f2420] pt-4">
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleRegeneratePlan}
              loading={regenerating}
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate Workout Plan
            </Button>
          </div>
          {dirtyPrefs && (
            <p className="text-xs text-amber-300/90">
              Tip: Save your changes first, then regenerate your workout plan to apply them.
            </p>
          )}
        </Card>
      </form>
    </div>
  );
}
