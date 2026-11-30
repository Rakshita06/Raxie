// Minimal in-browser stand-in for the parts of supabase-js this app uses (auth + select/eq/upsert/order).
// Enabled with VITE_USE_MOCK=true so features can be tested without touching a real Supabase project.
// State lives in localStorage under "raxie-mock-db".
import { MOCK_USERS } from "./mockSeed";

const KEY = "raxie-mock-db";
const emailFor = (u) => `${String(u).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "user"}@raxieapp.com`;
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2));

function load() {
  try {
    const db = JSON.parse(localStorage.getItem(KEY));
    if (db && db.users) return db;
  } catch {
    /* fall through to a fresh db */
  }
  const db = { users: [], session: null, tables: {} };
  MOCK_USERS.forEach((u) =>
    db.users.push({ id: uid(), email: emailFor(u.username), password: u.password, username: u.username, is_admin: !!u.is_admin }),
  );
  return db;
}

let db = load();
const persist = () => localStorage.setItem(KEY, JSON.stringify(db));
const listeners = new Set();
const sessionFor = () => {
  const u = db.users.find((x) => x.id === db.session);
  return u ? { user: { id: u.id, email: u.email } } : null;
};
const notify = (event) => listeners.forEach((cb) => cb(event, sessionFor()));

const auth = {
  async getSession() {
    return { data: { session: sessionFor() }, error: null };
  },
  onAuthStateChange(cb) {
    listeners.add(cb);
    return { data: { subscription: { unsubscribe: () => listeners.delete(cb) } } };
  },
  async signUp({ email, password, options }) {
    if (db.users.some((u) => u.email === email)) return { data: {}, error: { message: "User already registered" } };
    if (password.length < 6) return { data: {}, error: { message: "Password should be at least 6 characters." } };
    const username = (options && options.data && options.data.username) || email.split("@")[0];
    const user = { id: uid(), email, password, username, is_admin: false };
    db.users.push(user);
    db.session = user.id;
    persist();
    notify("SIGNED_IN");
    return { data: { session: sessionFor() }, error: null };
  },
  async signInWithPassword({ email, password }) {
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) return { data: {}, error: { message: "Invalid login credentials" } };
    db.session = user.id;
    persist();
    notify("SIGNED_IN");
    return { data: { session: sessionFor() }, error: null };
  },
  async signOut() {
    db.session = null;
    persist();
    notify("SIGNED_OUT");
    return { error: null };
  },
};

function from(table) {
  const q = { filters: [], orderBy: null };
  const rows = () => {
    let list =
      table === "profiles"
        ? db.users.map((u) => ({ id: u.id, username: u.username, is_admin: u.is_admin }))
        : Object.entries(db.tables[table] || {}).map(([user_id, r]) => ({ user_id, ...r }));
    q.filters.forEach(([col, val]) => (list = list.filter((r) => r[col] === val)));
    if (q.orderBy) list = [...list].sort((a, b) => String(a[q.orderBy]).localeCompare(String(b[q.orderBy])));
    return list;
  };
  const builder = {
    select() { return builder; },
    eq(col, val) { q.filters.push([col, val]); return builder; },
    order(col) { q.orderBy = col; return builder; },
    async maybeSingle() { return { data: rows()[0] || null, error: null }; },
    then(resolve, reject) { return Promise.resolve({ data: rows(), error: null }).then(resolve, reject); },
    async upsert(row) {
      db.tables[table] = db.tables[table] || {};
      db.tables[table][row.user_id] = { data: row.data, updated_at: row.updated_at };
      persist();
      return { error: null };
    },
  };
  return builder;
}

export const mockClient = { auth, from };
