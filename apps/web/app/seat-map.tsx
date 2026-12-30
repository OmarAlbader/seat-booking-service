import type { Me, Seat } from '../lib/api';
import type { Texts } from '../lib/i18n';
import { WaitlistControls } from './waitlist-controls';

interface Props {
  sections: string[];
  seats: Seat[];
  selected: string[];
  canSelect: boolean;
  waitlist: Me['waitlist'];
  busy: boolean;
  t: Texts;
  onToggle: (seatId: string) => void;
  onJoin: (section: string, count: number) => void;
  onLeave: (entryId: string) => void;
}

export function SeatMap(props: Props) {
  const { sections, seats, selected, canSelect, waitlist, busy, t } = props;
  return (
    <div className="sections">
      {sections.map((section) => {
        const rows = Map.groupBy(seats.filter((seat) => seat.section === section), (seat) => seat.row);
        return (
          <section key={section} className="card">
            <h2>{t.section(section)}</h2>
            {[...rows].map(([row, rowSeats]) => (
              <div key={row} className="row">
                <span className="row-label">{t.row(row)}</span>
                {rowSeats.map((seat) => {
                  const isSelected = selected.includes(seat.seatId);
                  return (
                    <button
                      key={seat.seatId}
                      type="button"
                      className={`seat ${isSelected ? 'selected' : seat.status}`}
                      disabled={seat.status !== 'free' || !canSelect}
                      aria-pressed={isSelected}
                      aria-label={`${seat.seatId} ${isSelected ? t.selected : t[seat.status]}`}
                      title={`\u2066${seat.seatId}\u2069 ${t[seat.status]}`}
                      onClick={() => props.onToggle(seat.seatId)}
                    >
                      {seat.number}
                    </button>
                  );
                })}
              </div>
            ))}
            <WaitlistControls
              entry={waitlist.find((entry) => entry.section === section && entry.status === 'waiting')}
              busy={busy}
              t={t}
              onJoin={(count) => props.onJoin(section, count)}
              onLeave={props.onLeave}
            />
          </section>
        );
      })}
    </div>
  );
}
