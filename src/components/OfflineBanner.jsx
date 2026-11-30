import { useEffect, useState } from "react";
import { OfflineIcon } from "./icons";

/** Small notice shown while the phone is offline (changes can't be saved until it reconnects). */
export default function OfflineBanner() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  if (online) return null;
  return (
    <div className="offline-banner with-icon" role="status">
      <OfflineIcon size={16} strokeWidth={2} aria-hidden="true" /> You're offline — changes can't be saved until you're back online.
    </div>
  );
}
