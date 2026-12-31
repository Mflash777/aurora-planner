// Training rules. No screen code in this file.

export const EQUIPMENT = {
  barbell: 'Barbell + rack', dumbbell: 'Dumbbells', machine: 'Weight machines',
  cable: 'Cables', pullup: 'Pull-up bar', cardio: 'Cardio machines', turf: 'HIIT turf area', pool: 'Pool',
};

// [name, muscles, equipment ('' = bodyweight), body part it can aggravate]
const EX = {
  push: [['Barbell bench press', ['chest', 'arms'], 'barbell', 'shoulder'], ['Dumbbell bench press', ['chest', 'arms'], 'dumbbell', 'shoulder'],
    ['Chest press machine', ['chest'], 'machine', ''], ['Overhead press', ['shoulders', 'arms'], 'dumbbell', 'shoulder'],
    ['Cable triceps pushdown', ['arms'], 'cable', ''], ['Lateral raise', ['shoulders'], 'dumbbell', 'shoulder'], ['Push-up', ['chest', 'arms', 'core'], '', '']],
  pull: [['Barbell row', ['back', 'arms'], 'barbell', 'back'], ['Pull-up', ['back', 'arms'], 'pullup', 'shoulder'],
    ['Lat pulldown', ['back'], 'cable', ''], ['Seated row machine', ['back'], 'machine', ''], ['One-arm dumbbell row', ['back', 'arms'], 'dumbbell', ''],
    ['Dumbbell curl', ['arms'], 'dumbbell', ''], ['Face pull', ['shoulders', 'back'], 'cable', ''], ['Prone Y-T raise', ['back', 'shoulders'], '', '']],
  legs: [['Barbell squat', ['legs', 'core'], 'barbell', 'knee'], ['Romanian deadlift', ['legs', 'back'], 'barbell', 'back'], ['Leg press', ['legs'], 'machine', 'knee'],
    ['Leg curl machine', ['legs'], 'machine', ''], ['Goblet squat', ['legs', 'core'], 'dumbbell', 'knee'], ['Dumbbell lunge', ['legs'], 'dumbbell', 'knee'],
    ['Glute bridge', ['legs'], '', ''], ['Standing calf raise', ['legs'], '', ''], ['Plank', ['core'], '', '']],
  cardio: [['Treadmill intervals', ['legs'], 'cardio', 'knee'], ['Bike steady ride', ['legs'], 'cardio', ''], ['Lap swim', ['back', 'shoulders', 'core'], 'pool', ''],
    ['Brisk walk or easy run', ['legs'], '', '']],
  finisher: [['Sled push', ['legs', 'core'], 'turf', 'knee'], ['Kettlebell swing', ['legs', 'back'], 'turf', 'back'], ['Farmer carry', ['arms', 'core'], 'turf', '']],
  mobility: [['Hip flexor stretch', ['legs'], '', ''], ['Cat-cow', ['back', 'core'], '', ''], ['Dead bug', ['core'], '', ''], ['Easy 20 min walk', ['legs'], '', '']],
};

export const SESSIONS = {
  push: 'Push day', pull: 'Pull day', legs: 'Leg day', upper: 'Upper body', full: 'Full body',
  cardio: 'Cardio', mobility: 'Walk + stretch',
};

export const GOALS = {
  general: { name: 'General fitness', sets: 3, reps: '8–12', cardioMin: 25 },
  muscle: { name: 'Build muscle', sets: 4, reps: '6–12', cardioMin: 15 },
  lean: { name: 'Lose fat', sets: 3, reps: '10–15', cardioMin: 35 },
  run: { name: 'Run a 5K', sets: 2, reps: '10–12', cardioMin: 35 },
  strength: { name: 'Get stronger', sets: 5, reps: '3–6', cardioMin: 15 },
};

/**
 * Picks the order of training sessions for one week.
 * @param {string} goal  a key of GOALS
 * @param {number} days  training days per week, 2 to 6
 * @returns {string[]|null} `days` keys of SESSIONS, or null to use the default
 */
function chooseSplit(goal, days) {
  // TODO(human): return your own list of sessions for this goal and day count.
  return null;
}

const DEFAULT_SPLIT = {
  2: ['full', 'full'], 3: ['full', 'cardio', 'full'], 4: ['upper', 'legs', 'push', 'pull'],
  5: ['push', 'pull', 'legs', 'upper', 'cardio'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
};

// Which weekdays (0 = Monday) are training days, spread to leave rest between.
const DAY_SPREAD = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };

export function sessionFor(date, profile) {
  const days = profile.days;
  const i = DAY_SPREAD[days].indexOf((date.getDay() + 6) % 7);
  if (i < 0) return 'mobility';
  return (chooseSplit(profile.goal, days) ?? DEFAULT_SPLIT[days])[i] ?? 'full';
}

export function exercisesFor(type, equipment, profile) {
  const ok = ([, , need, hurts]) => (!need || equipment.includes(need)) && !profile.injuries.includes(hurts);
  const from = (key, n) => EX[key].filter(ok).slice(0, n);
  const limit = profile.level === 'beginner' ? 4 : 6;
  let list;
  if (type === 'full') list = [...from('legs', 2), ...from('push', 2), ...from('pull', 2)];
  else if (type === 'upper') list = [...from('push', 3), ...from('pull', 3)];
  else list = from(type, type === 'cardio' ? 1 : limit);
  const goal = GOALS[profile.goal];
  const finisher = type === 'cardio' ? from('finisher', 1) : [];
  return [...list, ...finisher].map(([name, muscles, need]) => ({
    name, muscles,
    dose: need === 'turf' ? '4 short rounds' : type === 'cardio' ? `${goal.cardioMin} min` : type === 'mobility' ? '' : `${goal.sets} × ${goal.reps}`,
  }));
}

export const durationFor = (type, profile) =>
  type === 'mobility' ? 30 : type === 'cardio' ? GOALS[profile.goal].cardioMin + 15 : profile.level === 'beginner' ? 45 : 60;

/** First free start time (minutes after midnight) closest to the preferred time. */
export function findSlot(busy, preferred, duration) {
  const TRAVEL = 15;
  const free = (start) => busy.every(([s, e]) => start + duration + TRAVEL <= s || start - TRAVEL >= e);
  for (let off = 0; off <= 16 * 60; off += 15) {
    for (const start of [preferred + off, preferred - off]) {
      if (start >= 360 && start + duration <= 22 * 60 && free(start)) return start;
    }
  }
  return null;
}

const MILESTONES = {
  general: ['Train on schedule 3 weeks out of 4', 'Learn every exercise with good form', 'Add weight or reps to half your lifts', 'Walk 30 min without stopping', 'Hold a 60 s plank', 'Try one new activity', 'Retest your lifts', 'Add one set per exercise', 'Keep the streak through a busy month', 'Retest lifts and walk time', 'Plan around holidays', 'Review the year'],
  muscle: ['Log a starting weight for every lift', 'Add reps each week', 'Add 5% to bench and squat', 'Easy week, then photos', 'Add one set per muscle', 'Add 10% to main lifts', 'Easy week, then photos', 'New exercise variations', 'Add 15% to main lifts', 'Push weak muscle groups', 'Easy week', 'Compare with January'],
  lean: ['Hit your sessions and daily walk', 'Add 5 min to cardio', 'Keep lifting weights steady', 'Retest how you feel and move', 'Try intervals', 'Add one active weekend day', 'Retest lifts', 'Longer bike or swim', 'Hold routine when busy', 'Retest cardio', 'Plan for holidays', 'Compare with January'],
  run: ['Run/walk 20 min', 'Run 10 min without stopping', 'Run 2 km', 'Run 3 km', 'Run 4 km', 'Run a full 5K', 'Easy month, rebuild', 'Add one interval day', 'Take 1 min off your 5K', 'Enter a local 5K', 'Keep easy runs going', 'Retest your 5K'],
  strength: ['Find your starting 5-rep weights', 'Add small weight weekly', 'Squat form check', 'Easy week', 'Add 10% to main lifts', 'Retest 5-rep bests', 'Easy week', 'Heavier triples', 'Add 20% to main lifts', 'Technique month', 'Peak and retest', 'Set 2028 targets'],
};

export const milestones = (goal) => MILESTONES[goal];
