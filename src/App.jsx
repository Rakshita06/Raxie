import { useCallback, useEffect, useState } from "react";
import AuthScreen from "./components/AuthScreen";
import BackButton from "./components/BackButton";
import OfflineBanner from "./components/OfflineBanner";
import Sidebar from "./components/Sidebar";
import { useToast } from "./components/Toast";
import { useAuth } from "./hooks/useAuth";
import { useUserData } from "./hooks/useUserData";
import { addDays, today, weekStart } from "./lib/dates";
import { monthAbsCount, monthGymCounts, monthRunKm, normalizeGym } from "./lib/gym";
import { rolloverTodos } from "./lib/todos";
import Admin from "./pages/Admin";
import Gym from "./pages/Gym";
import Habits from "./pages/Habits";
import Home from "./pages/Home";
import Journal from "./pages/Journal";
import MonthGlance from "./pages/MonthGlance";
import MonthlyReflection from "./pages/MonthlyReflection";
import Money from "./pages/Money";
import MySpace from "./pages/MySpace";
import Todos from "./pages/Todos";
import WeeklyPlanner from "./pages/WeeklyPlanner";
import YearlyCalendar from "./pages/YearlyCalendar";
import YearlyPlanning from "./pages/YearlyPlanning";
import YearlyReflection from "./pages/YearlyReflection";
import { AdminIcon } from "./components/icons";

const NOW = today();

export default function App() {
  const { user, initializing, authError, setAuthError, authBusy, signUp, signIn, signOut } = useAuth();
  const toast = useToast();

  const [view, setViewRaw] = useState("home");
  const [history, setHistory] = useState([]); // previously visited views, most recent last
  const [navOpen, setNavOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(NOW.str);
  const [month, setMonth] = useState(NOW.m);
  const [year, setYear] = useState(NOW.y);
  const [calYear, setCalYear] = useState(NOW.y);
  const [planYear, setPlanYear] = useState(NOW.y);
  const [reflectYear, setReflectYear] = useState(NOW.y);
  const [selectedWeek, setSelectedWeek] = useState(weekStart(NOW.str));

  // Admin "view as" mode: load/save another user's documents.
  const [viewingId, setViewingId] = useState(null);
  const [viewingName, setViewingName] = useState(null);

  const { data, mutate, loadedFor } = useUserData(viewingId || (user && user.id), toast);

  // Roll unfinished past to-dos into the global To-Do List once data is loaded.
  useEffect(() => {
    if (!user || viewingId || loadedFor !== user.id) return;
    const { count } = rolloverTodos(data.journal, today().str);
    if (count > 0) {
      mutate("journal", (j) => rolloverTodos(j, today().str).journal);
      toast(`${count} unfinished to-do${count > 1 ? "s" : ""} moved to your To-Do List`);
    }
  }, [user, viewingId, loadedFor, data.journal, mutate, toast]);

  const syncMonthYear = useCallback((dateStr) => {
    const [y, m] = dateStr.split("-").map(Number);
    setYear(y);
    setMonth(m);
  }, []);

  /** Go to a view, remembering the current one so "Back" can return to it. */
  const setView = (id) => {
    if (id === view) return;
    setHistory((h) => [...h, view]);
    setViewRaw(id);
  };
  const goBack = () => {
    const prev = history[history.length - 1] || "home";
    setHistory((h) => h.slice(0, -1));
    setViewRaw(prev);
    setNavOpen(false);
  };
  const navigate = (id) => {
    setView(id);
    setNavOpen(false);
  };
  const goDate = (dateStr) => {
    setSelectedDate(dateStr);
    syncMonthYear(dateStr);
  };
  const shiftDate = (n) => goDate(addDays(selectedDate, n));
  const setDate = (dateStr) => dateStr && goDate(dateStr);
  const pickDate = (dateStr) => {
    goDate(dateStr);
    setView("home");
  };
  const shiftMonth = (delta) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    setMonth(m);
    setYear(y);
  };

  function enterAdminView(id, name) {
    setViewingId(id);
    setViewingName(name);
    setView("home");
    setNavOpen(false);
  }
  function exitAdminView() {
    setViewingId(null);
    setViewingName(null);
    setView("admin");
    setNavOpen(false);
  }
  async function logout() {
    await signOut();
    setViewRaw("home");
    setHistory([]);
    setViewingId(null);
    setViewingName(null);
  }

  if (initializing) {
    return (
      <div className="auth-wrap">
        <p style={{ color: "var(--ink-soft)", fontWeight: 700 }}>Loading…</p>
      </div>
    );
  }
  if (!user) {
    return (
      <AuthScreen
        signUp={signUp}
        signIn={signIn}
        authError={authError}
        setAuthError={setAuthError}
        authBusy={authBusy}
      />
    );
  }

  const [selYear, selMonth] = selectedDate.split("-").map(Number);
  const gym = normalizeGym(data.gym);
  const gymTotal = monthGymCounts(gym.log, selYear, selMonth).total;
  const absTotal = monthAbsCount(gym.absDays, selYear, selMonth);
  const runKm = monthRunKm(gym.runs, selYear, selMonth);

  function renderView() {
    switch (view) {
      case "home":
        return (
          <Home
            username={user.username}
            gymTotal={gymTotal}
            absTotal={absTotal}
            runKm={runKm}
            selectedDate={selectedDate}
            onShiftDate={shiftDate}
            onSetDate={setDate}
            onToday={() => goDate(NOW.str)}
            onNavigate={navigate}
            onOpenJournal={() => setView("journal")}
            onOpenWeekly={() => {
              setSelectedWeek(weekStart(selectedDate));
              setView("weekly");
            }}
          />
        );
      case "monthly":
        return (
          <MonthGlance
            month={month} year={year} onMonth={setMonth} onYear={setYear} onShift={shiftMonth}
            journalData={data.journal} onPickDate={pickDate}
          />
        );
      case "yearly-cal":
        return <YearlyCalendar calYear={calYear} onYear={setCalYear} onPickDate={pickDate} />;
      case "yearly-plan":
        return (
          <YearlyPlanning
            planYear={planYear} onYear={setPlanYear} yplanData={data.yplan} bucketData={data.bucket}
            mutateYplan={(fn) => mutate("yplan", fn)} mutateBucket={(fn) => mutate("bucket", fn)}
          />
        );
      case "journal":
        return <Journal selectedDate={selectedDate} journalData={data.journal} mutateJournal={(fn) => mutate("journal", fn)} />;
      case "habits":
        return (
          <Habits
            month={month} year={year} onMonth={setMonth} onYear={setYear}
            habitsData={data.habits} mutateHabits={(fn) => mutate("habits", fn)}
          />
        );
      case "weekly":
        return (
          <WeeklyPlanner
            selectedWeek={selectedWeek}
            onShiftWeek={(n) => setSelectedWeek(addDays(selectedWeek, n * 7))}
            weeklyData={data.weekly} mutateWeekly={(fn) => mutate("weekly", fn)} toast={toast}
          />
        );
      case "reflection":
        return (
          <MonthlyReflection
            month={month} year={year} onMonth={setMonth} onYear={setYear}
            mreflectData={data.mreflect} mutateMreflect={(fn) => mutate("mreflect", fn)}
          />
        );
      case "yearly-reflect":
        return (
          <YearlyReflection
            reflectYear={reflectYear} onYear={setReflectYear}
            yreflectData={data.yreflect} mutateYreflect={(fn) => mutate("yreflect", fn)} toast={toast}
          />
        );
      case "gym":
        return <Gym selectedDate={selectedDate} gymData={data.gym} mutateGym={(fn) => mutate("gym", fn)} toast={toast} />;
      case "money":
        return (
          <Money
            month={month} year={year} onMonth={setMonth} onYear={setYear}
            moneyData={data.money} mutateMoney={(fn) => mutate("money", fn)} toast={toast}
          />
        );
      case "todos":
        return <Todos journalData={data.journal} mutateJournal={(fn) => mutate("journal", fn)} />;
      case "myspace":
        return <MySpace myspaceData={data.myspace} mutateMyspace={(fn) => mutate("myspace", fn)} />;
      case "admin":
        return <Admin onEnterAdminView={enterAdminView} toast={toast} />;
      default:
        return null;
    }
  }

  return (
    <div className="shell">
      <OfflineBanner />
      <Sidebar
        view={view}
        onNavigate={navigate}
        onAdmin={() => navigate("admin")}
        onLogout={logout}
        username={user.username}
        isAdmin={user.isAdmin}
        navOpen={navOpen}
        onOpen={() => setNavOpen(true)}
        onClose={() => setNavOpen(false)}
      />
      <main className="page">
        <div className="page-inner view-enter" key={view}>
          {viewingId && (
            <div
              className="card"
              style={{ background: "var(--blush)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
            >
              <span className="with-icon" style={{ fontWeight: 800, color: "var(--rose-deep)" }}>
                <AdminIcon size={18} strokeWidth={2} aria-hidden="true" /> Admin mode — viewing {viewingName}'s data
              </span>
              <button className="btn btn-primary btn-sm" onClick={exitAdminView}>Exit</button>
            </div>
          )}
          {view !== "home" && <BackButton onBack={goBack} />}
          {renderView()}
        </div>
      </main>
    </div>
  );
}
