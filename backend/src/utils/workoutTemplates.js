/**
 * Rule-based workout plan generator.
 * Produces safe, general-purpose weekly templates based on experience level,
 * workout location (home/gym), available equipment, and days per week.
 */

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Each exercise specifies which equipment can perform it (`any` / `bodyweight` = always available).
const EXERCISE_LIBRARY = {
  push: [
    {
      name: 'Incline Push-Ups',
      muscleGroup: 'Chest',
      equipment: ['bodyweight'],
      levels: ['beginner'],
      locations: ['home', 'gym'],
      reps: '8-12',
      instructions: 'Place hands on a sturdy elevated surface, keep your body straight, lower your chest with control, and press back up.',
    },
    {
      name: 'Push-Ups',
      muscleGroup: 'Chest',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '10-15',
      instructions: 'Keep your core braced and elbows about 45 degrees from your torso. Lower until chest nears the floor, then press up steadily.',
    },
    {
      name: 'Dumbbell Floor Press',
      muscleGroup: 'Chest',
      equipment: ['dumbbells'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Lie on your back with knees bent. Lower dumbbells until upper arms lightly touch the floor, then press upward without locking elbows.',
    },
    {
      name: 'Dumbbell Bench Press',
      muscleGroup: 'Chest',
      equipment: ['dumbbells', 'bench'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['gym', 'home'],
      reps: '8-12',
      instructions: 'Set shoulders flat against the bench with feet planted. Lower dumbbells under control to chest level and press smoothly back up.',
    },
    {
      name: 'Barbell Bench Press',
      muscleGroup: 'Chest',
      equipment: ['barbell', 'bench'],
      levels: ['intermediate', 'advanced'],
      locations: ['gym'],
      reps: '6-10',
      instructions: 'Grip the bar slightly wider than shoulder width. Lower smoothly to mid-chest and drive straight up while keeping shoulders pinned.',
    },
    {
      name: 'Band Chest Press',
      muscleGroup: 'Chest',
      equipment: ['resistance_bands'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Anchor the band at chest height behind you. Step forward for light tension, press straight ahead, and return slowly.',
    },
    {
      name: 'Overhead Shoulder Press',
      muscleGroup: 'Shoulders',
      equipment: ['dumbbells'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8-12',
      instructions: 'Stand tall with core engaged. Press dumbbells overhead in a slight arc until arms are extended, then lower slowly to ear level.',
    },
    {
      name: 'Pike Push-Ups',
      muscleGroup: 'Shoulders',
      equipment: ['bodyweight'],
      levels: ['intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8-12',
      instructions: 'Form an inverted V with hips lifted. Bend elbows to lower the top of your head toward the mat, then press back up.',
    },
    {
      name: 'Band Overhead Press',
      muscleGroup: 'Shoulders',
      equipment: ['resistance_bands'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Stand on the band with feet shoulder-width apart. Hold handles at shoulder height and press smoothly overhead.',
    },
    {
      name: 'Lateral Raises',
      muscleGroup: 'Shoulders',
      equipment: ['dumbbells', 'resistance_bands'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Raise arms out to your sides to shoulder height with a soft bend in the elbows. Lower slowly to maintain control.',
    },
    {
      name: 'Tricep Bench Dips',
      muscleGroup: 'Triceps',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Hands on a sturdy chair or bench behind you. Lower hips gently by bending elbows, keep shoulders relaxed, and press up.',
    },
    {
      name: 'Cable Tricep Pushdowns',
      muscleGroup: 'Triceps',
      equipment: ['cable_machine'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['gym'],
      reps: '10-12',
      instructions: 'Pin elbows gently beside your ribs. Press the attachment down until arms extend, then control the return.',
    },
  ],
  pull: [
    {
      name: 'Doorway or Towel Rows',
      muscleGroup: 'Back',
      equipment: ['bodyweight'],
      levels: ['beginner'],
      locations: ['home'],
      reps: '10-12',
      instructions: 'Hold a secure anchor, lean back with a straight spine, and pull your chest forward by squeezing shoulder blades together.',
    },
    {
      name: 'One-Arm Dumbbell Row',
      muscleGroup: 'Back',
      equipment: ['dumbbells'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '10-12 / side',
      instructions: 'Brace one hand on a stable surface with a flat back. Pull the dumbbell toward your hip, pause briefly, and lower smoothly.',
    },
    {
      name: 'Band Seated Row',
      muscleGroup: 'Back',
      equipment: ['resistance_bands'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Loop a resistance band around your feet seated upright. Pull elbows straight back and squeeze your upper back.',
    },
    {
      name: 'Seated Cable Row',
      muscleGroup: 'Back',
      equipment: ['cable_machine'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['gym'],
      reps: '10-12',
      instructions: 'Sit tall with knees slightly bent. Pull the handle toward your midsection, pause, and extend arms with control.',
    },
    {
      name: 'Lat Pulldown',
      muscleGroup: 'Back',
      equipment: ['cable_machine'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['gym'],
      reps: '10-12',
      instructions: 'Grip the bar wider than shoulder width. Draw the bar smoothly toward your upper chest while keeping your torso steady.',
    },
    {
      name: 'Pull-Ups',
      muscleGroup: 'Back',
      equipment: ['pull_up_bar'],
      levels: ['intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '5-10',
      instructions: 'Hang with straight arms, draw shoulders down, and pull chest toward the bar. Lower smoothly to full extension.',
    },
    {
      name: 'Barbell Bent-Over Row',
      muscleGroup: 'Back',
      equipment: ['barbell'],
      levels: ['intermediate', 'advanced'],
      locations: ['gym'],
      reps: '8-10',
      instructions: 'Hinge at the hips with a neutral spine. Pull the barbell toward your lower ribs and lower smoothly without swinging.',
    },
    {
      name: 'Dumbbell Bicep Curls',
      muscleGroup: 'Biceps',
      equipment: ['dumbbells'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Keep elbows close to your sides, curl weights smoothly upward without rocking, and lower slowly.',
    },
    {
      name: 'Band Bicep Curls',
      muscleGroup: 'Biceps',
      equipment: ['resistance_bands'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Stand on the center of the band, curl handles toward shoulders, and control the lowering phase.',
    },
    {
      name: 'Prone Y-T-W Raises',
      muscleGroup: 'Upper Back',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8 each shape',
      instructions: 'Lie face down on a mat. Lift arms gently into Y, T, and W shapes to activate upper-back posture muscles.',
    },
    {
      name: 'Reverse Snow Angels',
      muscleGroup: 'Upper Back',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Lie face down with hands hovering slightly off the floor. Sweep arms slowly overhead and back beside your hips.',
    },
  ],
  legs: [
    {
      name: 'Bodyweight Squats',
      muscleGroup: 'Quads & Glutes',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Stand feet shoulder-width apart. Sit hips back and down with knees tracking over toes, then drive back up.',
    },
    {
      name: 'Goblet Squats',
      muscleGroup: 'Quads & Glutes',
      equipment: ['dumbbells', 'kettlebell'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '10-12',
      instructions: 'Hold one dumbbell or kettlebell vertically at chest height. Lower smoothly into a squat while keeping chest tall.',
    },
    {
      name: 'Barbell Back Squat',
      muscleGroup: 'Quads & Glutes',
      equipment: ['barbell'],
      levels: ['intermediate', 'advanced'],
      locations: ['gym'],
      reps: '6-10',
      instructions: 'Rest bar comfortably across upper back. Brace your core, sit back smoothly into depth, and stand tall through mid-foot.',
    },
    {
      name: 'Reverse Lunges',
      muscleGroup: 'Legs',
      equipment: ['bodyweight', 'dumbbells'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8-10 / side',
      instructions: 'Step one foot smoothly behind you, lower back knee near the floor, and push through the front heel to stand.',
    },
    {
      name: 'Glute Bridges',
      muscleGroup: 'Glutes & Hamstrings',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '12-15',
      instructions: 'Lie on your back with knees bent and feet flat. Lift hips until shoulders to knees form a straight line, then lower slowly.',
    },
    {
      name: 'Romanian Deadlift',
      muscleGroup: 'Hamstrings & Glutes',
      equipment: ['dumbbells', 'kettlebell', 'barbell'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8-12',
      instructions: 'Keep a soft bend in your knees and flat back. Hinge hips backward until you feel a hamstring stretch, then return tall.',
    },
    {
      name: 'Single-Leg Balance Hinge',
      muscleGroup: 'Hamstrings & Balance',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '8 / side',
      instructions: 'Stand on one leg, hinge gently forward while extending the opposite leg behind you, and return with control.',
    },
    {
      name: 'Standing Calf Raises',
      muscleGroup: 'Calves',
      equipment: ['bodyweight', 'dumbbells'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '15',
      instructions: 'Rise smoothly onto the balls of your feet, pause briefly at the top, and lower heels with control.',
    },
    {
      name: 'Wall Sit Hold',
      muscleGroup: 'Quads',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '30-45 sec',
      instructions: 'Slide down a wall until knees are comfortably bent (aim near 90°). Breathe steadily and hold.',
    },
  ],
  core: [
    {
      name: 'Dead Bug',
      muscleGroup: 'Core',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '8 / side',
      instructions: 'Lie on your back with lower back lightly pressed into the mat. Extend opposite arm and leg slowly while keeping core steady.',
    },
    {
      name: 'Forearm Plank',
      muscleGroup: 'Core',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '30-45 sec',
      instructions: 'Elbows under shoulders, body in a straight line from head to heels. Breathe calmly and avoid sagging hips.',
    },
    {
      name: 'Bird-Dog',
      muscleGroup: 'Core & Lower Back',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate'],
      locations: ['home', 'gym'],
      reps: '10 / side',
      instructions: 'Start on hands and knees. Reach opposite arm and leg forward and back without arching your spine.',
    },
    {
      name: 'Side Plank',
      muscleGroup: 'Obliques',
      equipment: ['bodyweight'],
      levels: ['intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '25-40 sec / side',
      instructions: 'Support yourself on one forearm with hips lifted so your body forms a straight line. Switch sides after the hold.',
    },
    {
      name: 'Mountain Climbers',
      muscleGroup: 'Core & Cardio',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '20-30 sec',
      instructions: 'From a sturdy plank position, alternate driving knees toward your chest at a controlled, steady pace.',
    },
  ],
  mobility: [
    {
      name: 'Cat-Cow Flow',
      muscleGroup: 'Spine Mobility',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '8-10 cycles',
      instructions: 'On hands and knees, alternate gently arching and rounding your spine while matching movement to slow breaths.',
    },
    {
      name: 'World’s Greatest Stretch',
      muscleGroup: 'Hips & Thoracic Spine',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '5 / side',
      instructions: 'From a deep lunge, place one hand down and gently rotate the opposite arm upward toward the ceiling.',
    },
    {
      name: 'Jumping Jacks (Low-Impact Option)',
      muscleGroup: 'Full Body Warm-Up',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '30-45 sec',
      instructions: 'Step or lightly hop feet out while raising arms overhead at a comfortable pace to elevate heart rate.',
    },
    {
      name: 'Child’s Pose Breathing',
      muscleGroup: 'Back & Shoulders',
      equipment: ['bodyweight'],
      levels: ['beginner', 'intermediate', 'advanced'],
      locations: ['home', 'gym'],
      reps: '45 sec',
      instructions: 'Sit hips toward heels with arms extended comfortably forward. Take slow, deep breaths into your rib cage.',
    },
  ],
};

// Day schedules mapped to Monday (1) .. Sunday (7)
const SCHEDULES_BY_DAYS = {
  2: [
    { dayNumber: 1, title: 'Full Body A', focus: 'Strength & Movement', categories: ['legs', 'push', 'pull', 'core'] },
    { dayNumber: 4, title: 'Full Body B', focus: 'Balanced Conditioning', categories: ['push', 'legs', 'pull', 'mobility'] },
  ],
  3: [
    { dayNumber: 1, title: 'Full Body Foundation', focus: 'Compound Strength', categories: ['legs', 'push', 'pull', 'core'] },
    { dayNumber: 3, title: 'Upper & Core', focus: 'Posture & Stability', categories: ['push', 'pull', 'core'] },
    { dayNumber: 5, title: 'Lower & Mobility', focus: 'Legs, Glutes & Flow', categories: ['legs', 'core', 'mobility'] },
  ],
  4: [
    { dayNumber: 1, title: 'Upper Body Push & Pull', focus: 'Chest, Back & Shoulders', categories: ['push', 'pull'] },
    { dayNumber: 2, title: 'Lower Body & Core', focus: 'Legs, Glutes & Stability', categories: ['legs', 'core'] },
    { dayNumber: 4, title: 'Upper Body Strength', focus: 'Back, Shoulders & Arms', categories: ['pull', 'push', 'core'] },
    { dayNumber: 5, title: 'Lower & Conditioning', focus: 'Legs & Mobility', categories: ['legs', 'mobility', 'core'] },
  ],
  5: [
    { dayNumber: 1, title: 'Push Day', focus: 'Chest, Shoulders & Triceps', categories: ['push', 'core'] },
    { dayNumber: 2, title: 'Pull Day', focus: 'Back, Posture & Biceps', categories: ['pull', 'mobility'] },
    { dayNumber: 3, title: 'Lower Body', focus: 'Quads, Glutes & Hamstrings', categories: ['legs', 'core'] },
    { dayNumber: 5, title: 'Upper Body Mix', focus: 'Balanced Upper Strength', categories: ['push', 'pull'] },
    { dayNumber: 6, title: 'Core & Active Mobility', focus: 'Endurance & Recovery Flow', categories: ['core', 'mobility', 'legs'] },
  ],
  6: [
    { dayNumber: 1, title: 'Push Focus', focus: 'Chest & Shoulders', categories: ['push'] },
    { dayNumber: 2, title: 'Pull Focus', focus: 'Back & Biceps', categories: ['pull'] },
    { dayNumber: 3, title: 'Lower Body A', focus: 'Strength & Balance', categories: ['legs', 'core'] },
    { dayNumber: 4, title: 'Active Mobility & Core', focus: 'Stability & Flow', categories: ['mobility', 'core'] },
    { dayNumber: 5, title: 'Upper Body Mix', focus: 'Push & Pull Volume', categories: ['push', 'pull'] },
    { dayNumber: 6, title: 'Lower Body B', focus: 'Glutes, Posterior & Core', categories: ['legs', 'mobility'] },
  ],
};

function getExperienceParams(level) {
  if (level === 'advanced') {
    return { sets: 4, restSeconds: 60, targetCount: 6, label: 'Advanced' };
  }
  if (level === 'intermediate') {
    return { sets: 3, restSeconds: 75, targetCount: 5, label: 'Intermediate' };
  }
  return { sets: 2, restSeconds: 90, targetCount: 5, label: 'Beginner' };
}

function canDoExercise(exercise, availableSet, location, level) {
  const matchesLocation = exercise.locations.includes(location);
  const matchesLevel = exercise.levels.includes(level);
  const matchesEquipment =
    exercise.equipment.includes('bodyweight') ||
    exercise.equipment.some((eq) => availableSet.has(eq));
  return matchesLocation && matchesLevel && matchesEquipment;
}

function pickExercisesForDay({ categories, availableSet, location, level, targetCount, seedOffset }) {
  const chosen = [];
  const usedNames = new Set();

  // Prioritize exercises that use user's non-bodyweight equipment when available
  const score = (ex) => {
    const usesSpecialEq = ex.equipment.some((e) => e !== 'bodyweight' && availableSet.has(e));
    return usesSpecialEq ? 2 : 1;
  };

  // First pass: pick up to 2 exercises per category round-robin so every focus is covered
  let round = 0;
  while (chosen.length < targetCount && round < 4) {
    let addedInRound = false;
    for (const cat of categories) {
      if (chosen.length >= targetCount) break;
      const pool = (EXERCISE_LIBRARY[cat] || [])
        .filter((ex) => !usedNames.has(ex.name) && canDoExercise(ex, availableSet, location, level))
        .sort((a, b) => score(b) - score(a));

      if (pool.length > 0) {
        const idx = (seedOffset + round) % pool.length;
        const pick = pool[idx];
        usedNames.add(pick.name);
        chosen.push(pick);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  // Fallback if location filter left too few options
  if (chosen.length < Math.min(4, targetCount)) {
    for (const cat of categories) {
      for (const ex of EXERCISE_LIBRARY[cat] || []) {
        if (chosen.length >= targetCount) break;
        if (!usedNames.has(ex.name) && (ex.equipment.includes('bodyweight') || ex.equipment.some((e) => availableSet.has(e)))) {
          usedNames.add(ex.name);
          chosen.push(ex);
        }
      }
    }
  }

  return chosen;
}

export function generateWorkoutPlanTemplate(profile) {
  const {
    experienceLevel = 'beginner',
    workoutLocation = 'home',
    equipment = ['bodyweight'],
    daysPerWeek = 3,
    interests = [],
  } = profile;

  const clampedDays = Math.min(6, Math.max(2, Number(daysPerWeek) || 3));
  const availableSet = new Set(['bodyweight', ...equipment]);
  const params = getExperienceParams(experienceLevel);

  const schedule = SCHEDULES_BY_DAYS[clampedDays] || SCHEDULES_BY_DAYS[3];
  const scheduleMap = new Map(schedule.map((s) => [s.dayNumber, s]));

  // Slight deterministic variation when interests include mobility/core
  const prefersMobility = interests.includes('mobility') || interests.includes('flexibility');
  const prefersCore = interests.includes('core');

  const days = DAY_LABELS.map((dayLabel, idx) => {
    const dayNumber = idx + 1;
    const slot = scheduleMap.get(dayNumber);

    if (!slot) {
      return {
        dayNumber,
        dayLabel,
        title: 'Rest & Recovery',
        focus: 'Light walking, hydration & stretching',
        isRestDay: true,
        estimatedMinutes: 0,
        exercises: [],
      };
    }

    const cats = [...slot.categories];
    if (prefersMobility && !cats.includes('mobility')) cats.push('mobility');
    if (prefersCore && !cats.includes('core')) cats.push('core');

    const picked = pickExercisesForDay({
      categories: cats,
      availableSet,
      location: workoutLocation,
      level: experienceLevel,
      targetCount: params.targetCount,
      seedOffset: dayNumber,
    });

    const exercises = picked.map((ex, exIdx) => {
      const primaryEq =
        ex.equipment.find((e) => e !== 'bodyweight' && availableSet.has(e)) ||
        ex.equipment[0] ||
        'bodyweight';
      return {
        orderIndex: exIdx,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: params.sets,
        reps: ex.reps,
        restSeconds: params.restSeconds,
        instructions: ex.instructions,
        equipment: primaryEq,
      };
    });

    const estimatedMinutes = Math.max(20, Math.round(exercises.length * params.sets * 2.5));

    return {
      dayNumber,
      dayLabel,
      title: slot.title,
      focus: slot.focus,
      isRestDay: false,
      estimatedMinutes,
      exercises,
    };
  });

  const locationLabel = workoutLocation === 'gym' ? 'Gym' : 'Home';
  const planName = `${params.label} ${locationLabel} ${clampedDays}-Day Plan`;
  const description = `A balanced ${clampedDays}-day weekly routine built for ${experienceLevel} lifters training at ${workoutLocation}, with structured rest days for steady recovery.`;

  return {
    name: planName,
    description,
    experienceLevel,
    workoutLocation,
    daysPerWeek: clampedDays,
    days,
  };
}
