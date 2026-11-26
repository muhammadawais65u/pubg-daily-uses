'use client';

import { useTracker } from '@/lib/store';
import { pend, today } from '@/lib/utils';

export default function ActivityCard() {
  const t = useTracker();
  if (!t) return null;
  const { S } = t;
  const td = today();
  const L = (S.log || []).filter((e) => e.d === td).sort((a, b) => b.ts - a.ts);
  const lg = S.ids.filter(
    (a) => a.last && new Date(a.last - 5 * 36e5).toDateString() === new Date(Date.now() - 5 * 36e5).toDateString()
  ).length;
  const ac = S.ids.filter((a) => !a.skip && !a.offDate);
  const pn = ac.filter((a) => pend(S, a).length).length;

  return (
    <div className="card act">
      <div className="nm">Aj ki activity</div>
      <div className="stat">
        <div>
          <b>{lg}</b>ID login
        </div>
        <div>
          <b>{L.length}</b>missions hue
        </div>
        <div>
          <b>{pn}</b>IDs baqi
        </div>
      </div>
      <div className="lg">
        {L.length ? (
          L.slice(0, 40).map((e, i) => {
            const a = S.ids.find((x) => x.id === e.id);
            const m = S.missions.find((x) => x.id === e.m);
            if (!a || !m) return null;
            return (
              <div key={i}>
                <b>{a.name}</b> · {m.name}{' '}
                <span className="sub">
                  {new Date(e.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        ) : (
          <div className="sub">Aj abhi koi mission tick nahi hua.</div>
        )}
      </div>
    </div>
  );
}
