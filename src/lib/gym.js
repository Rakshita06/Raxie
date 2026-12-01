export const MUSCLE_GROUPS = ["Back & Biceps", "Chest & Triceps", "Shoulders", "Quads & Calves", "Glutes & Hamstrings"];
export const EXERCISE_CATEGORIES = [...MUSCLE_GROUPS, "Abs"];
export const RUNNING = "Running";
export const RUN_GOAL_KM = 15;
/** Pace is typed as minutes:seconds per km, e.g. 6:30 */
export const PACE_RE = /^\d{1,2}:[0-5]\d$/;
/** Cards shown on the gym screen, in order. Running has its own km counter; Rest Day is never counted. */
export const GRID_CATEGORIES = [...EXERCISE_CATEGORIES, RUNNING, "Rest Day"];
export const ALL_CATEGORIES = GRID_CATEGORIES;
export const GYM_GOAL = 15;
export const GROUP_GOAL = 3;
export const ABS_GOAL = 20;

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const LEGACY_PR = /^(.+?)\s*[—–-]\s*(\d+(?:\.\d+)?)\s*kgs?$/i;

/**
 * Normalises the stored gym document into { exercises, log, absDays, runs }.
 * `runs` maps YYYY-MM-DD -> kilometres run that day.
 * Also migrates the legacy shape ({ "2026-01-01": { category, prs: ["Curl — 12 kg"] } }).
 */
export function normalizeGym(raw) {
  const exercises = {};
  EXERCISE_CATEGORIES.forEach((c) => (exercises[c] = []));
  const log = {};
  const absDays = {};
  const runs = {};
  const paces = {};
  const src = raw && typeof raw === "object" ? raw : {};
  if (src.runs && typeof src.runs === "object") {
    Object.keys(src.runs).forEach((d) => {
      const km = Number(src.runs[d]);
      if (DATE_KEY.test(d) && km > 0) runs[d] = km;
    });
  }
  if (src.paces && typeof src.paces === "object") {
    Object.keys(src.paces).forEach((d) => {
      const pace = String(src.paces[d]);
      if (DATE_KEY.test(d) && PACE_RE.test(pace)) paces[d] = pace;
    });
  }

  if (src.exercises && typeof src.exercises === "object") {
    EXERCISE_CATEGORIES.forEach((c) => {
      const list = Array.isArray(src.exercises[c]) ? src.exercises[c] : [];
      exercises[c] = list
        .filter((e) => e && typeof e.name === "string" && e.name.trim())
        .map((e) => ({
          name: e.name,
          weight: e.weight === undefined || e.weight === null ? "" : e.weight,
          ...(e.minutes === undefined || e.minutes === null || e.minutes === "" ? {} : { minutes: e.minutes }),
        }));
    });
    if (src.log && typeof src.log === "object") Object.assign(log, src.log);
    if (src.absDays && typeof src.absDays === "object") {
      Object.keys(src.absDays).forEach((d) => {
        if (src.absDays[d]) absDays[d] = true;
      });
    }
    return { exercises, log, absDays, runs, paces };
  }

  // Legacy per-date format.
  Object.keys(src)
    .filter((k) => DATE_KEY.test(k))
    .sort()
    .forEach((date) => {
      const entry = src[date];
      if (!entry || typeof entry.category !== "string") return;
      log[date] = entry.category;
      if (!exercises[entry.category]) return;
      (Array.isArray(entry.prs) ? entry.prs : []).forEach((pr) => {
        if (typeof pr !== "string" || !pr.trim()) return;
        const m = pr.trim().match(LEGACY_PR);
        const name = m ? m[1].trim() : pr.trim();
        const weight = m ? Number(m[2]) : "";
        const existing = exercises[entry.category].find((e) => e.name.toLowerCase() === name.toLowerCase());
        if (existing) {
          if (weight !== "") existing.weight = weight;
        } else {
          exercises[entry.category].push({ name, weight });
        }
      });
    });
  return { exercises, log, absDays, runs, paces };
}

/** Most recent logged date before `beforeDate` for a given category. */
export function lastTrained(log, category, beforeDate) {
  const dates = Object.keys(log)
    .filter((d) => d < beforeDate && log[d] === category)
    .sort();
  return dates.length ? dates[dates.length - 1] : null;
}

export function lastAbsDay(absDays, beforeDate) {
  const dates = Object.keys(absDays || {})
    .filter((d) => d < beforeDate && absDays[d])
    .sort();
  return dates.length ? dates[dates.length - 1] : null;
}

/** Gym-day counts for a month: total and per muscle group (rest days / abs excluded). */
export function monthGymCounts(log, year, month) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  const byGroup = {};
  MUSCLE_GROUPS.forEach((g) => (byGroup[g] = 0));
  let total = 0;
  Object.keys(log || {}).forEach((d) => {
    if (d.startsWith(prefix) && MUSCLE_GROUPS.includes(log[d])) {
      byGroup[log[d]] += 1;
      total += 1;
    }
  });
  return { total, byGroup };
}

export function monthAbsCount(absDays, year, month) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  return Object.keys(absDays || {}).filter((d) => d.startsWith(prefix) && absDays[d]).length;
}

/** Human status line for a goal progress bar. */
export function goalStatus(count, year, month, now, goal = GYM_GOAL) {
  if (count >= goal) return "Goal reached";
  if (year < now.y || (year === now.y && month < now.m)) return `Ended at ${count}`;
  const remaining = goal - count;
  if (year === now.y && month === now.m) {
    const daysLeft = new Date(year, month, 0).getDate() - now.d + 1;
    return `${remaining} to go · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;
  }
  return `${remaining} to go`;
}

// ---- Running (separate km counter) -------------------------------------
const round1 = (n) => Math.round(n * 100) / 100; // keep up to 2 decimals (e.g. 7.25 km)

/** Total km run in a month. */
export function monthRunKm(runs, year, month) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  return round1(
    Object.keys(runs || {})
      .filter((d) => d.startsWith(prefix))
      .reduce((sum, d) => sum + (Number(runs[d]) || 0), 0),
  );
}

/** Runs in a month as [{date, km}], newest first. */
export function monthRuns(runs, year, month) {
  const prefix = `${year}-${String(month).padStart(2, "0")}-`;
  return Object.keys(runs || {})
    .filter((d) => d.startsWith(prefix))
    .sort()
    .reverse()
    .map((date) => ({ date, km: runs[date] }));
}

export function lastRunDay(runs, beforeDate) {
  const dates = Object.keys(runs || {})
    .filter((d) => d < beforeDate)
    .sort();
  return dates.length ? dates[dates.length - 1] : null;
}

export function runGoalStatus(km, year, month, now, goal = RUN_GOAL_KM) {
  if (km >= goal) return "Goal reached";
  if (year < now.y || (year === now.y && month < now.m)) return `Ended at ${km} km`;
  const remaining = round1(goal - km);
  if (year === now.y && month === now.m) {
    const daysLeft = new Date(year, month, 0).getDate() - now.d + 1;
    return `${remaining} km to go · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;
  }
  return `${remaining} km to go`;
}
