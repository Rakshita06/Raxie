// Global to-do list lives inside the `journal` document under the `_todos` key.
// Unfinished per-day todos from past days are rolled into it automatically.
export const TODOS_KEY = "_todos";
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function getGlobalTodos(journal) {
  const t = journal && journal[TODOS_KEY];
  return (t && Array.isArray(t.items) ? t.items : [])
    .filter((x) => x && typeof x.text === "string")
    .map((x) => ({ text: x.text, done: !!x.done, from: x.from || null }));
}

export function withGlobalTodos(journal, items) {
  return { ...(journal || {}), [TODOS_KEY]: { items } };
}

/**
 * Moves unfinished todos from days before `todayStr` into the global list.
 * Source todos are flagged `moved: true` so they are not moved twice.
 */
export function rolloverTodos(journal, todayStr) {
  const src = journal && typeof journal === "object" ? journal : {};
  const moved = [];
  const next = {};

  Object.keys(src).forEach((key) => {
    const day = src[key];
    if (!DATE_KEY.test(key) || key >= todayStr || !day || !Array.isArray(day.todos)) {
      next[key] = day;
      return;
    }
    let changed = false;
    const todos = day.todos.map((t) => {
      if (t && !t.done && !t.moved && typeof t.text === "string" && t.text.trim()) {
        moved.push({ text: t.text, done: false, from: key });
        changed = true;
        return { ...t, moved: true };
      }
      return t;
    });
    next[key] = changed ? { ...day, todos } : day;
  });

  if (!moved.length) return { journal: src, count: 0 };
  moved.sort((a, b) => (a.from < b.from ? -1 : +(a.from > b.from)));
  next[TODOS_KEY] = { items: [...getGlobalTodos(src), ...moved] };
  return { journal: next, count: moved.length };
}
