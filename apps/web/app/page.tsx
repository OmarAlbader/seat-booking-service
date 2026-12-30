'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, cancelHold, confirmHold, holdSeats, joinWaitlist, leaveWaitlist } from '../lib/api';
import { formatCountdown, formatStart, type Language, type Texts, texts } from '../lib/i18n';
import { useLiveData } from '../lib/use-live-data';
import { BidiText } from './bidi-text';
import { SeatMap } from './seat-map';

const MAX_SEATS = 6;

type Notice =
  | { kind: 'error'; error: ApiError; retryAt: number }
  | { kind: 'ended' }
  | { kind: 'booked'; seatIds: string[] };

export default function Page() {
  const [ready, setReady] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [user, setUser] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selection, setSelection] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const { data, error, refresh } = useLiveData(user);
  const t = texts[language];

  // Local storage exists only in the browser, so it is read after the first render.
  useEffect(() => {
    const name = localStorage.getItem('name') ?? '';
    setUser(name);
    setNameInput(name);
    setLanguage(localStorage.getItem('language') === 'ar' ? 'ar' : 'en');
    setReady(true);
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;
  }, [language, t]);

  const activeHold = data?.me.activeHold ?? null;
  const timeLeft = activeHold && data ? Date.parse(activeHold.expiresAt) - (now + data.clockOffset) : 0;

  // Tell the user when a hold disappears without them confirming or cancelling it.
  const watchedHold = useRef<string | null>(null);
  useEffect(() => {
    if (!data) return;
    if (watchedHold.current && !activeHold) setNotice({ kind: 'ended' });
    watchedHold.current = activeHold?.holdId ?? null;
  }, [data, activeHold]);

  // Seats that someone else took meanwhile drop out of the selection.
  const isFree = new Set(data?.seats.filter((seat) => seat.status === 'free').map((seat) => seat.seatId));
  const selected = activeHold ? [] : selection.filter((id) => isFree.has(id));

  function toggle(seatId: string) {
    if (selected.includes(seatId)) setSelection(selected.filter((id) => id !== seatId));
    else if (selected.length < MAX_SEATS) setSelection([...selected, seatId]);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
    } catch (e) {
      const apiError = e instanceof ApiError ? e : new ApiError('INTERNAL_ERROR');
      setNotice({ kind: 'error', error: apiError, retryAt: Date.now() + apiError.retryAfterSeconds * 1000 });
    }
    await refresh();
    setBusy(false);
  }

  const hold = () => run(async () => {
    await holdSeats(user, selected);
    setSelection([]);
  });
  const confirm = () => run(async () => {
    if (!activeHold) return;
    await confirmHold(user, activeHold.holdId);
    watchedHold.current = null;
    setNotice({ kind: 'booked', seatIds: activeHold.seatIds });
  });
  const cancel = () => run(async () => {
    if (!activeHold) return;
    await cancelHold(user, activeHold.holdId);
    watchedHold.current = null;
  });

  function saveName(e: FormEvent) {
    e.preventDefault();
    const name = nameInput.trim();
    localStorage.setItem('name', name);
    watchedHold.current = null;
    setSelection([]);
    setNotice(null);
    setUser(name);
  }

  function switchLanguage() {
    const next = language === 'en' ? 'ar' : 'en';
    localStorage.setItem('language', next);
    setLanguage(next);
  }

  if (!ready) return null;
  const start = data && formatStart(data.event.startsAt, data.event.timezone, language);

  return (
    <main>
      <header>
        <form onSubmit={saveName}>
          <label>
            {t.yourName}{' '}
            <input value={nameInput} maxLength={50} dir="auto" onChange={(e) => setNameInput(e.target.value)} />
          </label>
          <button type="submit" disabled={nameInput.trim() === user}>{t.useName}</button>
        </form>
        <button type="button" lang={language === 'en' ? 'ar' : 'en'} onClick={switchLanguage}>
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </header>

      {!user && <p>{t.enterName}</p>}
      {user && !data && !error && <p>{t.loading}</p>}
      {error && <p className="notice error" role="alert">{error.code === 'NETWORK' ? t.offline : errorText(error, 0, t)}</p>}

      {data && start && (
        <>
          <h1><bdi>{data.event.name}</bdi></h1>
          <p>
            <bdi>{start.viewer}</bdi> (<bdi dir="ltr">{data.event.timezone}</bdi> <bdi>{start.event}</bdi>)
          </p>

          <div className="panel">
            {notice && (
              <p className={`notice ${notice.kind}`} role="alert">
                <span>
                  <BidiText>
                    {notice.kind === 'error' ? errorText(notice.error, Math.ceil((notice.retryAt - now) / 1000), t)
                      : notice.kind === 'ended' ? t.holdEnded
                      : t.bookedNow(notice.seatIds.join(', '))}
                  </BidiText>
                </span>
                <button type="button" onClick={() => setNotice(null)}>{t.dismiss}</button>
              </p>
            )}

            {activeHold ? (
              <div className={activeHold.fromWaitlist ? 'hold offer' : 'hold'} role={activeHold.fromWaitlist ? 'alert' : undefined}>
                <h2>{activeHold.fromWaitlist ? t.offerTitle : t.yourHold}</h2>
                {activeHold.fromWaitlist && <p>{t.offerText}</p>}
                <p><BidiText>{activeHold.seatIds.join(', ')}</BidiText></p>
                {/* aria-live off: a screen reader should not read out every second. */}
                <p aria-live="off">{t.timeLeft}: <strong className="countdown" dir="ltr">{formatCountdown(timeLeft)}</strong></p>
                <button type="button" className="primary" disabled={busy || timeLeft <= 0} onClick={confirm}>{t.confirm}</button>{' '}
                <button type="button" disabled={busy || timeLeft <= 0} onClick={cancel}>{t.cancel}</button>
              </div>
            ) : (
              <div className="hold">
                <p><BidiText>{selected.length ? t.selectedSeats(selected.join(', ')) : t.chooseSeats}</BidiText></p>
                <button type="button" className="primary" disabled={busy || !selected.length} onClick={hold}>{t.hold}</button>
              </div>
            )}
          </div>

          <ul className="legend">
            {(['free', 'selected', 'mine', 'held', 'booked'] as const).map((status) => (
              <li key={status}><span className={`seat ${status}`} /> {t[status]}</li>
            ))}
          </ul>

          <SeatMap
            sections={data.event.sections}
            seats={data.seats}
            selected={selected}
            canSelect={!activeHold && !busy}
            waitlist={data.me.waitlist}
            busy={busy}
            t={t}
            onToggle={toggle}
            onJoin={(section, count) => run(() => joinWaitlist(user, section, count))}
            onLeave={(entryId) => run(() => leaveWaitlist(user, entryId))}
          />

          <section className="card">
            <h2>{t.yourBookings}</h2>
            {data.me.bookings.length === 0 && <p>{t.noBookings}</p>}
            <ul>
              {data.me.bookings.map((booking) => (
                <li key={booking.bookingId}><BidiText>{booking.seatIds.join(', ')}</BidiText></li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}

function errorText(error: ApiError, secondsLeft: number, t: Texts): string {
  if (error.code === 'SEAT_UNAVAILABLE') return t.errors.SEAT_UNAVAILABLE(error.unavailable.join(', '));
  if (error.code === 'RATE_LIMITED') return t.errors.RATE_LIMITED(secondsLeft);
  const text = t.errors[error.code as keyof Texts['errors']];
  return typeof text === 'string' ? text : t.errors.INTERNAL_ERROR;
}
