export default function PageHeader({ title, children }) {
  return (
    <div>
      <h2 className="section-title">{title}</h2>
      <p className="section-sub">{children}</p>
    </div>
  );
}
