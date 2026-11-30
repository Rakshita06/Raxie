import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { listProfiles } from "../data/api";

export default function Admin({ onEnterAdminView, toast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listProfiles().then(({ data, error }) => {
      if (!active) return;
      if (error) toast("⚠️ Could not load users.", true);
      setUsers(data || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [toast]);

  return (
    <>
      <PageHeader title="🛡️ Admin">View or manage any user's data.</PageHeader>
      <div className="card">
        {loading ? (
          <p className="section-sub">Loading users…</p>
        ) : users.length ? (
          users.map((u) => (
            <div key={u.id} className="list-item">
              <span className="txt">{u.username} {u.is_admin ? "👑" : ""}</span>
              <button className="btn btn-primary btn-sm" onClick={() => onEnterAdminView(u.id, u.username)}>View data</button>
            </div>
          ))
        ) : (
          <p className="section-sub">No users found yet.</p>
        )}
      </div>
    </>
  );
}
