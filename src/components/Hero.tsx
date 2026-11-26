'use client';

import { useTracker } from '@/lib/store';
import { pend, todayDateLine } from '@/lib/utils';

export default function Hero({ title = 'ID TRACKER' }: { title?: string }) {
  const t = useTracker();
  if (!t) return null;
  const { S } = t;
  const act = S.ids.filter((a) => !a.skip && !a.offDate);
  const tot = act.length * S.missions.length;
  const dn = act.reduce((s, a) => s + S.missions.length - pend(S, a).length, 0);
  const pct = tot ? (dn / tot) * 100 : 0;

  return (
    <header className="hero">
      <h1 className="logo">
        <i className="crest" />
        PUBG<span> {title}</span>
      </h1>
      <div className="sub">{todayDateLine()}</div>
      <div className="prog">
        <div className="bar">
          <i style={{ width: pct + '%' }} />
        </div>
        <div className="sub">
          {dn} / {tot} missions ho gaye · {act.filter((a) => pend(S, a).length).length} IDs baqi
        </div>
      </div>
    </header>
  );
}
