import { useState } from "react";
import { today } from "../lib/dates";
import {
  ABS_GOAL, GYM_GOAL, lastAbsDay, lastTrained, monthAbsCount, monthGymCounts, normalizeGym,
} from "../lib/gym";
import GymOverview from "./gym/GymOverview";
import RestDay from "./gym/RestDay";
import Workout from "./gym/Workout";

export default function Gym({ selectedDate, gymData, mutateGym, toast }) {
  const [category, setCategory] = useState(null);
  const gym = normalizeGym(gymData);
  const [year, month] = selectedDate.split("-").map(Number);
  const counts = monthGymCounts(gym.log, year, month);
  const absCount = monthAbsCount(gym.absDays, year, month);
  const absLogged = !!gym.absDays[selectedDate];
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
          ? `Abs counted ✓ ${monthAbsCount({ ...gym.absDays, [selectedDate]: true }, year, month)} / ${ABS_GOAL} this month 💪`
          : "Removed from your abs count",
      );
      return;
    }
    edit((g) => {
      if (on) g.log[selectedDate] = category;
      else if (g.log[selectedDate] === category) delete g.log[selectedDate];
    });
    if (category === "Rest Day") toast(on ? "Rest day logged 😴" : "Rest day removed");
    else
      toast(
        on
          ? `Counted ✓ ${monthGymCounts({ ...gym.log, [selectedDate]: category }, year, month).total} / ${GYM_GOAL} this month 💪`
          : "Removed from your count",
      );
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
    const hasMinutes =
      category === "Abs" && rawMinutes !== undefined && String(rawMinutes).trim() !== "" && !Number.isNaN(Number(rawMinutes));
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
    toast("Weight updated 💪");
  }

  function setMinutes(index, value) {
    edit((g) => {
      const ex = g.exercises[category][index];
      if (ex) ex.minutes = value;
    });
    toast("Minutes updated ⏱️");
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
