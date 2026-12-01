import { useState } from "react";
import { today } from "../lib/dates";
import {
  ABS_GOAL, GYM_GOAL, RUNNING, RUN_GOAL_KM, lastAbsDay, lastRunDay, lastTrained, monthAbsCount, monthGymCounts,
  PACE_RE,monthRunKm, monthRuns, normalizeGym,
} from "../lib/gym";
import GymOverview from "./gym/GymOverview";
import RestDay from "./gym/RestDay";
import Running from "./gym/Running";
import Workout from "./gym/Workout";

export default function Gym({ selectedDate, gymData, mutateGym, toast }) {
  const [category, setCategory] = useState(null);
  const gym = normalizeGym(gymData);
  const [year, month] = selectedDate.split("-").map(Number);
  const counts = monthGymCounts(gym.log, year, month);
  const absCount = monthAbsCount(gym.absDays, year, month);
  const absLogged = !!gym.absDays[selectedDate];
  const runKm = monthRunKm(gym.runs, year, month);
  const runLogged = gym.runs[selectedDate] !== undefined;
  const loggedCategory = gym.log[selectedDate];
  const isToday = selectedDate === today().str;

  /** Applies `fn` to a normalised copy of the gym document and saves the result. */
  function edit(fn) {
    mutateGym((raw) => {
      const next = normalizeGym(raw);
      fn(next);
      return next;
    });
  }

  function setLogged(on) {
    if (category === "Abs") {
      edit((g) => {
        if (on) g.absDays[selectedDate] = true;
        else delete g.absDays[selectedDate];
      });
      toast(
        on
          ? `Abs counted: ${monthAbsCount({ ...gym.absDays, [selectedDate]: true }, year, month)} / ${ABS_GOAL} this month`
          : "Removed from your abs count",
      );
      return;
    }
    edit((g) => {
      if (on) g.log[selectedDate] = category;
      else if (g.log[selectedDate] === category) delete g.log[selectedDate];
    });
    if (category === "Rest Day") toast(on ? "Rest day logged" : "Rest day removed");
    else
      toast(
        on
          ? `Counted: ${monthGymCounts({ ...gym.log, [selectedDate]: category }, year, month).total} / ${GYM_GOAL} this month`
          : "Removed from your count",
      );
  }

  function saveRun(rawKm, rawPace = "") {
    const text = String(rawKm).trim();
    const km = Number(text);
    if (text === "" || Number.isNaN(km) || km <= 0) {
      toast("Enter the distance in km (more than 0)");
      return;
    }
    const pace = String(rawPace).trim();
    if (pace && !PACE_RE.test(pace)) {
      toast("Pace should look like 6:30 (minutes:seconds per km)");
      return;
    }
    edit((g) => {
      g.runs[selectedDate] = km;
      if (pace) g.paces[selectedDate] = pace;
      else delete g.paces[selectedDate];
    });
    toast(`Run saved: ${monthRunKm({ ...gym.runs, [selectedDate]: km }, year, month)} / ${RUN_GOAL_KM} km this month`);
  }

  function deleteRun(date) {
    edit((g) => {
      delete g.runs[date];
      delete g.paces[date];
    });
    toast("Run removed");
  }

  function addExercise(rawName, rawWeight, rawMinutes) {
    const name = rawName.trim();
    if (!name) return false;
    const w = String(rawWeight).trim();
    const weight = w === "" ? "" : Number(w);
    if (w !== "" && Number.isNaN(weight)) {
      toast("Weight should be a number");
      return false;
    }
    if (gym.exercises[category].some((e) => e.name.toLowerCase() === name.toLowerCase())) {
      toast(`${name} is already in your list — edit its weight instead`);
      return false;
    }
    const hasMinutes = rawMinutes !== undefined && String(rawMinutes).trim() !== "" && !Number.isNaN(Number(rawMinutes));
    edit((g) => {
      g.exercises[category].push({ name, weight, ...(hasMinutes ? { minutes: Number(rawMinutes) } : {}) });
    });
    return true;
  }

  function setWeight(index, value) {
    edit((g) => {
      const ex = g.exercises[category][index];
      if (ex) ex.weight = value;
    });
    toast("Weight updated");
  }

  function setMinutes(index, value) {
    edit((g) => {
      const ex = g.exercises[category][index];
      if (ex) ex.minutes = value;
    });
    toast("Minutes updated");
  }

  function deleteExercise(index) {
    const ex = gym.exercises[category][index];
    if (!ex || !window.confirm(`Delete "${ex.name}" from ${category}?`)) return;
    edit((g) => {
      g.exercises[category].splice(index, 1);
    });
  }

  if (!category) {
    return (
      <GymOverview
        dateStr={selectedDate}
        loggedCategory={loggedCategory}
        absLogged={absLogged}
        counts={counts}
        absCount={absCount}
        runKm={runKm}
        runLogged={runLogged}
        onChoose={setCategory}
      />
    );
  }
  if (category === "Rest Day") {
    return (
      <RestDay
        dateStr={selectedDate}
        loggedCategory={loggedCategory}
        isToday={isToday}
        onBack={() => setCategory(null)}
        onSet={setLogged}
      />
    );
  }
  if (category === RUNNING) {
    return (
      <Running
        dateStr={selectedDate}
        runs={gym.runs}
        paces={gym.paces}
        monthKm={runKm}
        monthRuns={monthRuns(gym.runs, year, month)}
        lastRun={lastRunDay(gym.runs, selectedDate)}
        onBack={() => setCategory(null)}
        onSave={saveRun}
        onDelete={deleteRun}
      />
    );
  }
  const isAbs = category === "Abs";
  return (
    <Workout
      category={category}
      dateStr={selectedDate}
      loggedCategory={loggedCategory}
      absLogged={absLogged}
      exercises={gym.exercises[category]}
      lastTrained={isAbs ? lastAbsDay(gym.absDays, selectedDate) : lastTrained(gym.log, category, selectedDate)}
      monthCount={isAbs ? absCount : counts.byGroup[category]}
      onBack={() => setCategory(null)}
      onSet={setLogged}
      onAdd={addExercise}
      onSetWeight={setWeight}
      onSetMinutes={setMinutes}
      onDelete={deleteExercise}
    />
  );
}
