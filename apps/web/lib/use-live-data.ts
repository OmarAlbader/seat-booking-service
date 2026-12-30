import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, type EventInfo, getEvent, getMe, getSeats, type Me, type Seat } from './api';

const POLL_INTERVAL_MS = 1_000;

export interface LiveData {
  event: EventInfo;
  seats: Seat[];
  me: Me;
  /** Server clock minus this computer's clock, so countdowns do not depend on the local clock. */
  clockOffset: number;
}

/** Loads everything for this user every second. Stops while the tab is hidden. */
export function useLiveData(user: string) {
  const [data, setData] = useState<LiveData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const latest = useRef(0);
  const event = useRef<EventInfo | null>(null);

  const refresh = useCallback(async () => {
    // Only the newest request may update the page. An older, slower answer is out of date.
    const id = ++latest.current;
    try {
      event.current ??= await getEvent(user);
      const [seats, me] = await Promise.all([getSeats(user), getMe(user)]);
      if (id !== latest.current) return;
      setData({ event: event.current, seats, me, clockOffset: Date.parse(me.serverTime) - Date.now() });
      setError(null);
    } catch (e) {
      if (id === latest.current) setError(e instanceof ApiError ? e : new ApiError('INTERNAL_ERROR'));
    }
  }, [user]);

  useEffect(() => {
    setData(null);
    setError(null);
    if (!user) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const loop = async () => {
      if (!document.hidden) await refresh();
      if (!stopped) timer = setTimeout(loop, POLL_INTERVAL_MS);
    };
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    void loop();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      latest.current++; // ignore answers for the previous user
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user, refresh]);

  return { data, error, refresh };
}
