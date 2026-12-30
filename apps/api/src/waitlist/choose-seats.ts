export interface AvailableSeat {
  seatId: string;
  row: number;
  number: number;
  status: 'free' | 'releasing';
}

/**
 * Picks seats for an offer: next to each other in one row when possible,
 * otherwise any. Released seats are preferred over seats already on sale.
 * Expects at least `count` seats.
 */
export function chooseSeats(available: AvailableSeat[], count: number): string[] {
  const seats = [...available].sort((a, b) => a.row - b.row || a.number - b.number);
  const released = (group: AvailableSeat[]) => group.filter((seat) => seat.status === 'releasing').length;

  let best: AvailableSeat[] | undefined;
  for (let i = 0; i + count <= seats.length; i++) {
    const group = seats.slice(i, i + count);
    const first = group[0]!;
    const adjacent = group.every((seat, k) => seat.row === first.row && seat.number === first.number + k);
    if (adjacent && (!best || released(group) > released(best))) best = group;
  }

  const anySeats = () => [...seats].sort((a, b) => released([b]) - released([a])).slice(0, count);
  return (best ?? anySeats()).map((seat) => seat.seatId);
}
