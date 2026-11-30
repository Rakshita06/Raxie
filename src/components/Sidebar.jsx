import logo from "../assets/logo.png";
import {
  AdminIcon, CrownIcon, HomeIcon, LogoutIcon, MenuIcon, MonthIcon, MySpaceIcon, PlanningIcon, ReflectionIcon, TodoIcon,
  YearCalendarIcon,
} from "./icons";

const NAV_ITEMS = [
  { id: "home", label: "Home", Icon: HomeIcon },
  { id: "todos", label: "To-Do List", Icon: TodoIcon },
  { id: "monthly", label: "Month at a Glance", Icon: MonthIcon },
  { id: "yearly-cal", label: "Yearly Calendar", Icon: YearCalendarIcon },
  { id: "yearly-plan", label: "Yearly Planning", Icon: PlanningIcon },
  { id: "yearly-reflect", label: "Yearly Reflection", Icon: ReflectionIcon },
  { id: "myspace", label: "My Space", Icon: MySpaceIcon },
];

const ICON = { size: 18, strokeWidth: 1.9, "aria-hidden": true };

export default function Sidebar({ view, onNavigate, onAdmin, onLogout, username, isAdmin, navOpen, onOpen, onClose }) {
  return (
    <>
      <button className="hamburger-btn" onClick={onOpen} aria-label="Open menu">
        <MenuIcon size={20} strokeWidth={2} aria-hidden="true" />
      </button>
      <div className={`sidebar-backdrop ${navOpen ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <button className="brand" onClick={() => onNavigate("home")} aria-label="Go to home">
          <img className="brand-logo" src={logo} alt="" />
          <span>Raxie</span>
        </button>
        <div className="user-chip with-icon">
          Hi, {username}
          {isAdmin && <CrownIcon size={14} strokeWidth={2} aria-label="Admin" />}
        </div>
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <button key={id} className={`nav-item ${view === id ? "active" : ""}`} onClick={() => onNavigate(id)}>
            <span className="ic"><Icon {...ICON} /></span> {label}
          </button>
        ))}
        {isAdmin && (
          <button className={`nav-item ${view === "admin" ? "active" : ""}`} onClick={onAdmin}>
            <span className="ic"><AdminIcon {...ICON} /></span> Admin
          </button>
        )}
        <button className="logout-btn with-icon" onClick={onLogout}>
          <LogoutIcon size={16} strokeWidth={2} aria-hidden="true" /> Log out
        </button>
      </aside>
    </>
  );
}
