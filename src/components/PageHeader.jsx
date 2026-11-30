export default function PageHeader({ icon: Icon, title, children }) {
  return (
    <div className="page-header">
      {Icon && (
        <span className="page-icon" aria-hidden="true">
          <Icon size={22} strokeWidth={1.8} />
        </span>
      )}
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="section-sub">{children}</p>
      </div>
    </div>
  );
}
