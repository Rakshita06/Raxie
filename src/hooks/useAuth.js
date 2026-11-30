import { useCallback, useEffect, useState } from "react";
import * as api from "../data/api";

/** Supabase session + profile. `user` is { id, username, isAdmin } or null. */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);

  const hydrate = useCallback(async (authUser, fallbackName) => {
    const profile = await api.fetchProfile(authUser.id);
    setUser({
      id: authUser.id,
      username: (profile && profile.username) || fallbackName || (authUser.email || "").split("@")[0],
      isAdmin: !!(profile && profile.is_admin),
    });
  }, []);

  useEffect(() => {
    let active = true;
    api.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) hydrate(data.session.user).finally(() => setInitializing(false));
      else setInitializing(false);
    });
    const { data } = api.onAuthChange((_event, session) => {
      if (!session) setUser(null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [hydrate]);

  const signUp = useCallback(
    async (username, password) => {
      setAuthError(null);
      setAuthBusy(true);
      try {
        const { data, error } = await api.signUp(username, password);
        if (error) {
          setAuthError(api.friendlyAuthError(error));
          return { ok: false };
        }
        if (data.session) {
          await hydrate(data.session.user, username);
          return { ok: true };
        }
        setAuthError(
          "Account created! But email confirmation is still turned on in Supabase — open your Supabase dashboard → Authentication → Providers → Email, turn off 'Confirm email', then log in.",
        );
        return { ok: false, needsConfirmToggle: true };
      } catch {
        setAuthError("Couldn't reach the database. Check your connection and try again.");
        return { ok: false };
      } finally {
        setAuthBusy(false);
      }
    },
    [hydrate],
  );

  const signIn = useCallback(
    async (username, password) => {
      setAuthError(null);
      setAuthBusy(true);
      try {
        const { data, error } = await api.signIn(username, password);
        if (error) {
          setAuthError(api.friendlyAuthError(error));
          return { ok: false };
        }
        await hydrate(data.session.user);
        return { ok: true };
      } catch {
        setAuthError("Couldn't reach the database. Check your connection and try again.");
        return { ok: false };
      } finally {
        setAuthBusy(false);
      }
    },
    [hydrate],
  );

  const signOut = useCallback(async () => {
    await api.signOut();
    setUser(null);
  }, []);

  return { user, initializing, authError, setAuthError, authBusy, signUp, signIn, signOut };
}
