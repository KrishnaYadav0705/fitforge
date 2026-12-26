export const EXPERIENCE_LEVELS = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'New to structured workouts or returning after a break.',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'Comfortable with basic movements and training consistently.',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Experienced lifter ready for higher volume and challenge.',
  },
];

export const WORKOUT_LOCATIONS = [
  {
    value: 'home',
    label: 'Home',
    description: 'Flexible routines with minimal or compact gear.',
  },
  {
    value: 'gym',
    label: 'Gym',
    description: 'Full access to free weights, benches, and cable stations.',
  },
];

export const EQUIPMENT_OPTIONS = [
  { value: 'bodyweight', label: 'Bodyweight Only' },
  { value: 'dumbbells', label: 'Dumbbells' },
  { value: 'resistance_bands', label: 'Resistance Bands' },
  { value: 'pull_up_bar', label: 'Pull-Up Bar' },
  { value: 'kettlebell', label: 'Kettlebell' },
  { value: 'bench', label: 'Weight Bench' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'cable_machine', label: 'Cable Machine' },
];

export const INTEREST_OPTIONS = [
  { value: 'general_fitness', label: 'General Fitness' },
  { value: 'strength', label: 'Strength' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'core', label: 'Core Stability' },
];

export const DAYS_OPTIONS = [2, 3, 4, 5, 6];

export function formatLabel(value) {
  if (!value) return '';
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
