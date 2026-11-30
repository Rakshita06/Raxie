// Single place that talks to Supabase. Components/hooks only import from here.
import { supabase } from "./supabase";

/** Feature key -> table name. Each table holds one JSON document per user. */
export const TABLES = {
  journal: "journal",
  habits: "habits",
  yplan: "yearly_planning",
  bucket: "bucket_list",
  mreflect: "monthly_reflection",
  weekly: "weekly_planner",
  yreflect: "yearly_reflection",
  myspace: "my_space",
  gym: "gym",
  money: "money_management",
};

/** Default (empty) document for every feature. */
export const DEFAULT_DOCS = {
  journal: {},
  habits: {},
  yplan: {},
  bucket: { items: [] },
  mreflect: {},
  weekly: {},
  yreflect: {},
  myspace: { sections: [] },
  gym: {},
  money: {},
};

export const cloneDefault = (key) => JSON.parse(JSON.stringify(DEFAULT_DOCS[key]));
export const cloneDefaults = () => JSON.parse(JSON.stringify(DEFAULT_DOCS));

// ---- Auth -------------------------------------------------------------
// The app uses usernames; Supabase email/password auth needs an email, so a
// username is mapped to a synthetic address.
export function usernameToEmail(username) {
  const safe = String(username).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "user";
  return `${safe}@raxieapp.com`;
}

export function friendlyAuthError(error) {
  const msg = (error && error.message) || "";
  if (/already registered|already exists/i.test(msg)) return "That username is already taken.";
  if (/password/i.test(msg) && /6|character/i.test(msg)) return "Password must be at least 6 characters.";
  if (/invalid login credentials/i.test(msg)) return "Incorrect username or password.";
  return msg || "Something went wrong — please try again.";
}

export const getSession = () => supabase.auth.getSession();
export const onAuthChange = (cb) => supabase.auth.onAuthStateChange(cb);
export const signOut = () => supabase.auth.signOut();

export const signUp = (username, password) =>
  supabase.auth.signUp({
    email: usernameToEmail(username),
    password,
    options: { data: { username } },
  });

export const signIn = (username, password) =>
  supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });

// ---- Profiles ---------------------------------------------------------
export async function fetchProfile(userId) {
  const { data } = await supabase.from("profiles").select("username,is_admin").eq("id", userId).maybeSingle();
  return data;
}

export async function listProfiles() {
  return supabase.from("profiles").select("id,username,is_admin").order("username");
}

// ---- Documents --------------------------------------------------------
/** Loads every feature document for a user in parallel; missing rows fall back to defaults. */
export async function loadAllDocs(userId) {
  const keys = Object.keys(TABLES);
  const results = await Promise.all(
    keys.map((k) => supabase.from(TABLES[k]).select("data").eq("user_id", userId).maybeSingle()),
  );
  const docs = {};
  keys.forEach((k, i) => {
    const { data, error } = results[i];
    if (error) console.error("load error", k, error);
    docs[k] = data && data.data ? data.data : cloneDefault(k);
  });
  return docs;
}

/** Upserts one feature document. Returns { error } like supabase-js. */
export function saveDoc(key, userId, data) {
  return supabase
    .from(TABLES[key])
    .upsert({ user_id: userId, data, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
}
