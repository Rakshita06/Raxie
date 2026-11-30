import { useCallback, useEffect, useState } from "react";
import { cloneDefaults, loadAllDocs, saveDoc } from "../data/api";

/**
 * Loads all feature documents for `userId` and exposes `mutate(key, updater)`.
 * mutate updates local state immediately, then upserts the whole document.
 */
export function useUserData(userId, toast) {
  const [data, setData] = useState(cloneDefaults);
  const [loading, setLoading] = useState(true);
  const [loadedFor, setLoadedFor] = useState(null);

  const reload = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setData(await loadAllDocs(userId));
    setLoadedFor(userId);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const save = useCallback(
    async (key, doc) => {
      const { error } = await saveDoc(key, userId, doc);
      if (!error) return true;
      console.error("save error", key, error);
      if (toast) toast("⚠️ Could not save — " + (error.message || "please try again."), true);
      return false;
    },
    [userId, toast],
  );

  const mutate = useCallback(
    (key, updater) => {
      setData((prev) => {
        const next = typeof updater === "function" ? updater(prev[key]) : updater;
        save(key, next);
        return { ...prev, [key]: next };
      });
    },
    [save],
  );

  return { data, loading, loadedFor, mutate, reload };
}
