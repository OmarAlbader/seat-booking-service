import { useState } from 'react';
import type { Me } from '../lib/api';
import type { Texts } from '../lib/i18n';

interface Props {
  entry: Me['waitlist'][number] | undefined;
  busy: boolean;
  t: Texts;
  onJoin: (count: number) => void;
  onLeave: (entryId: string) => void;
}

export function WaitlistControls({ entry, busy, t, onJoin, onLeave }: Props) {
  const [count, setCount] = useState(1);
  if (entry) {
    return (
      <div className="waitlist">
        <strong>{t.waiting(entry.position ?? 1, entry.count)}</strong>
        <button type="button" disabled={busy} onClick={() => onLeave(entry.entryId)}>{t.leaveWaitlist}</button>
      </div>
    );
  }
  return (
    <div className="waitlist">
      <label>
        {t.seatsWanted}{' '}
        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <button type="button" disabled={busy} onClick={() => onJoin(count)}>{t.joinWaitlist}</button>
    </div>
  );
}
