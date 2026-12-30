const SEAT_ID = /([A-Z]-\d+-\d+)/;

/** Seat ids stay left to right, also inside an Arabic sentence. */
export function BidiText({ children }: { children: string }) {
  return children.split(SEAT_ID).map((part, i) => (SEAT_ID.test(part) ? <bdi key={i} dir="ltr">{part}</bdi> : part));
}
