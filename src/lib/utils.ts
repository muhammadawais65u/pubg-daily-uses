import { Mission, Player, TrackerState } from './types';

const P = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => d.getFullYear() + '-' + P(d.getMonth() + 1) + '-' + P(d.getDate());
const shifted = () => new Date(Date.now() - 5 * 36e5);
export const today = () => ymd(shifted());
const wk = () => {
  const d = shifted();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return 'w' + ymd(d);
};
export const keyOf = (m: Mission) => (m.type === 'once' ? 'once' : m.type === 'weekly' ? wk() : today());

export const isDone = (S: TrackerState, a: Player, mid: string) => {
  const m = S.missions.find((x) => x.id === mid);
  return !!m && a.done[mid] === keyOf(m);
};
export const pend = (S: TrackerState, a: Player) => S.missions.filter((m) => !isDone(S, a, m.id));

export function ago(ts: number) {
  if (!ts) return 'kabhi login nahi kiya';
  const t = new Date(), d = new Date(ts);
  const n = Math.round(
    (new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime() -
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 864e5
  );
  return n === 0 ? 'aj login kiya' : n === 1 ? 'kal login kiya' : n + ' din pehle login kiya';
}

export const num = (v: unknown) => parseFloat(String(v == null ? '' : v).replace(/,/g, ''));
export const fx = (v: unknown) => {
  const n = num(v);
  return isNaN(n) ? '—' : n.toLocaleString();
};

export const dsince = (a: Player) =>
  Math.round(
    (new Date(today() + 'T00:00:00').getTime() - new Date(a.offDate + 'T00:00:00').getTime()) / 864e5
  );
export const isDue = (a: Player) => !!a.offDate && dsince(a) >= 9;

export const todayDateLine = () =>
  new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) +
  ' · roz aur hafte wale missions 5 AM (PKT) pe reset hote hain';
