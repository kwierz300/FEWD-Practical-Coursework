import { useEffect, useState } from "react";

// Current time that updates every second while `active` is true (for live timers).
export const useNow = (active = true, interval = 1000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [active, interval]);

  return now;
};
