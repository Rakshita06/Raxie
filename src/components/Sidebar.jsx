import logo from "../assets/logo.png";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: "🏡" },
  { id: "todos", label: "To-Do List", icon: "✅" },
  { id: "monthly", label: "Month at a Glance", icon: "🗓️" },
  { id: "yearly-cal", label: "Yearly Calendar", icon: "📅" },
  { id: "yearly-plan", label: "Yearly Planning", icon: "🎯" },
  { id: "yearly-reflect", label: "Yearly Reflection", icon: "✨" },
  { id: "myspace", label: "My Space", icon: "🪞" },
];

export default function Sidebar({ view, onNavigate, onAdmin, onLogout, username, isAdmin, navOpen, onOpen, onClose }) {
  return (
    <>
      <button className="hamburger-btn" onClick={onOpen} aria-label="Open menu">☰</button>
      <div className={`sidebar-backdrop ${navOpen ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <button className="brand" onClick={() => onNavigate("home")} aria-label="Go to home">
          <img className="brand-logo" src={logo} alt="" />
          <span>Raxie</span>
        </button>
        <div className="user-chip">Hi, {username}! {isAdmin ? "👑" : ""}</div>
        {NAV_ITEMS.map((n) => (
          <button
            key={n.id}
            className={`nav-item ${view === n.id ? "active" : ""}`}
            onClick={() => onNavigate(n.id)}
          >
            <span className="ic">{n.icon}</span> {n.label}
          </button>
        ))}
        {isAdmin && (
          <button className={`nav-item ${view === "admin" ? "active" : ""}`} onClick={onAdmin}>
            <span className="ic">🛡️</span> Admin
          </button>
        )}
        <button className="logout-btn" onClick={onLogout}>Log out 🚪</button>
      </aside>
    </>
  );
}
