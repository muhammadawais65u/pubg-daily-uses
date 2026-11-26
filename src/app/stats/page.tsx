'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTracker } from '@/lib/store';
import { num } from '@/lib/utils';
import type { Player, Stats } from '@/lib/types';
import Loading from '@/components/Loading';

const FIELDS: [keyof Stats, string][] = [
  ['lvl', 'Level'],
  ['pop', 'Popularity'],
  ['dia', 'Diamonds'],
  ['crd', 'Cards'],
  ['hel', 'Heli'],
  ['ext', 'Vote'],
  ['tp', 'Total Pop'],
];

const SORTS: [string, string][] = FIELDS.map(([k, l]) => [k, l] as [string, string]).concat([
  ['name', 'Naam (A-Z)'],
]);

function CountUp({ v }: { v: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (v < 10 || !isFinite(v)) {
      setN(v || 0);
      return;
    }
    const st = performance.now();
    const dur = 550;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - st) / dur);
      setN(Math.round(v * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <b>{n.toLocaleString()}</b>;
}

export default function StatsPage() {
  const t = useTracker();
  const [sort, setSort] = useState('lvl');
  const [q, setQ] = useState('');
  if (!t) return <Loading />;
  const { S, setSt } = t;

  const smk = (k: keyof Stats) => S.ids.reduce((x, a) => x + (num((a.st || {})[k]) || 0), 0);
  const best = [...S.ids].sort(
    (a, b) => (num((b.st || {}).pop) || 0) - (num((a.st || {}).pop) || 0)
  )[0];
  const bp = best ? num((best.st || {}).pop) || 0 : 0;
  const mx = Math.max(0, ...S.ids.map((a) => num((a.st || {}).lvl) || 0));

  const tiles: [string, React.ReactNode][] = [
    ['IDs', <CountUp key="1" v={S.ids.length} />],
    ['Popularity (sum)', <CountUp key="2" v={smk('pop')} />],
    ['Total Pop (sum)', <CountUp key="3" v={smk('tp')} />],
    ['Diamonds', <CountUp key="4" v={smk('dia')} />],
    ['Cards', <CountUp key="5" v={smk('crd')} />],
    ['Helicopters', <CountUp key="6" v={smk('hel')} />],
    ['Highest level', <CountUp key="7" v={mx} />],
    ['Top ID', <b key="8">{bp > 0 ? best!.name : '—'}</b>],
  ];

  const rows = S.ids.filter(
    (a) => !q || (a.name + ' ' + a.pid).toLowerCase().includes(q.toLowerCase())
  );
  const val = (a: Player): string | number =>
    sort === 'name' ? a.name.toLowerCase() : num((a.st || {})[sort as keyof Stats]) || 0;
  rows.sort((a, b) => {
    const x = val(a), y = val(b);
    return (x > y ? 1 : x < y ? -1 : 0) * (sort === 'name' ? 1 : -1);
  });

  const F = (k: keyof Stats) => smk(k).toLocaleString();

  return (
    <div className="wrap">
      <Link className="sm" href="/">
        ← Home
      </Link>
      <h1 className="logo" style={{ fontSize: 38, marginTop: 16 }}>
        <i className="crest" />
        ID<span> STATS</span>
      </h1>
      <div className="sub">
        Kisi bhi box mai seedha likho, apne aap save hota hai.
      </div>

      <div className="kpi">
        {tiles.map(([label, node], i) => (
          <div key={i}>
            <span>{label}</span>
            {node}
          </div>
        ))}
      </div>

      <input
        type="text"
        placeholder="ID search karo (naam ya number)"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      <div className="add" style={{ marginTop: 10 }}>
        <span className="sub" style={{ whiteSpace: 'nowrap' }}>
          Sort:
        </span>
        <select className="sm" value={sort} onChange={(e) => setSort(e.target.value)} style={{ marginTop: 0 }}>
          {SORTS.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div id="main">
        {rows.length ? (
          rows.map((a) => (
            <div className="card" key={a.id}>
              <div className="top">
                <div>
                  <div className="nm">{a.name}</div>
                  <div className="pid">{a.pid || 'ID nahi dali'}</div>
                </div>
              </div>
              <div className="sgrid">
                {FIELDS.map(([k, label]) => (
                  <label className="sf" key={k}>
                    <span>{label}</span>
                    <input
                      type="text"
                      inputMode={k === 'ext' ? undefined : 'numeric'}
                      value={(a.st || {})[k] || ''}
                      onChange={(e) => setSt(a.id, k, e.target.value)}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="empty">Koi ID nahi mili</div>
        )}

        <h2>Sab ka total</h2>
        <div className="card">
          <div className="sgrid">
            {FIELDS.map(([k, label]) => (
              <label className="sf" key={k}>
                <span>{label}</span>
                <input type="text" value={F(k)} readOnly style={{ opacity: 0.85 }} />
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
