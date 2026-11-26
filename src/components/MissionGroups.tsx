'use client';

import { useState } from 'react';
import { useTracker } from '@/lib/store';
import { isDone } from '@/lib/utils';
import type { Mission, Player } from '@/lib/types';

const TYPE_LABEL: Record<string, string> = { once: 'ek baar', weekly: 'hafta', daily: 'roz' };

export default function MissionGroups({ a }: { a: Player }) {
  const t = useTracker();
  const [op, setOp] = useState<Record<string, boolean>>({});
  if (!t) return null;
  const { S, tog } = t;

  const g: Record<string, Mission[]> = {};
  S.missions.forEach((m) => (g[m.group] = g[m.group] || []).push(m));

  return (
    <>
      {Object.keys(g).map((k) => {
        const l = g[k];
        const d = l.filter((m) => isDone(S, a, m.id)).length;
        const key = a.id + '|' + k;
        const open = op[key] !== undefined ? op[key] : d < l.length && l[0].type !== 'once';
        const ord = [
          ...l.filter((m) => !isDone(S, a, m.id)),
          ...l.filter((m) => isDone(S, a, m.id)),
        ];
        return (
          <details
            key={key}
            className="g"
            open={open}
            onToggle={(e) => setOp((o) => ({ ...o, [key]: (e.target as HTMLDetailsElement).open }))}
          >
            <summary>
              {k}{' '}
              <span className="sub">
                {TYPE_LABEL[l[0].type]} · {d}/{l.length}
              </span>
            </summary>
            <div className="ms">
              {ord.map((m) => {
                const done = isDone(S, a, m.id);
                return (
                  <label key={m.id} className={'m' + (done ? ' on' : '')}>
                    <input type="checkbox" checked={done} onChange={() => tog(a.id, m.id)} />
                    <span>{m.name}</span>
                  </label>
                );
              })}
            </div>
          </details>
        );
      })}
    </>
  );
}
