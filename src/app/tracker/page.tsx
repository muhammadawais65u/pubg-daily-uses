'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useTracker } from '@/lib/store';
import { dsince, isDue, pend } from '@/lib/utils';
import type { MissionType, Player } from '@/lib/types';
import Hero from '@/components/Hero';
import IdCard from '@/components/IdCard';
import Loading from '@/components/Loading';

type View = 'plan' | 'all' | 'set';

export default function TrackerPage() {
  const t = useTracker();
  const [view, setView] = useState<View>('plan');
  const [armM, setArmM] = useState<string | null>(null);
  const planRef = useRef<string[] | null>(null);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const f = useRef<{ nm?: HTMLInputElement; mg?: HTMLInputElement; mt?: HTMLSelectElement; nn?: HTMLInputElement; np?: HTMLInputElement }>({});

  if (!t) return <Loading />;
  const { S, addId, addM, delM, onId } = t;

  const planRotate = (id: string) => {
    if (planRef.current) {
      planRef.current = planRef.current.filter((x) => x !== id);
      planRef.current.push(id);
    }
  };
  const planAdd = (id: string) => {
    if (planRef.current && !planRef.current.includes(id)) planRef.current.push(id);
  };

  const tryDelM = (id: string) => {
    if (armM === id) {
      delM(id);
      setArmM(null);
    } else {
      setArmM(id);
      if (armTimer.current) clearTimeout(armTimer.current);
      armTimer.current = setTimeout(() => setArmM(null), 4000);
    }
  };

  let main: React.ReactNode = null;
  let due: React.ReactNode = S.ids.filter(isDue).map((a) => (
    <div className="card due" key={a.id}>
      <b>⏰ {a.name}</b> ko off kiye {dsince(a)} din ho gaye. Aj ye ID ON karni hai.{' '}
      <button className="sm" onClick={() => { onId(a.id); planAdd(a.id); }}>
        ID on karo
      </button>
    </div>
  ));

  if (view === 'plan') {
    const act = S.ids.filter((a) => !a.skip && !a.offDate);
    const base = act.filter((a) => pend(S, a).length).sort((a, b) => a.last - b.last);
    if (planRef.current === null) planRef.current = base.map((a) => a.id);
    base.forEach((a) => {
      if (!planRef.current!.includes(a.id)) planRef.current!.push(a.id);
    });
    const on = planRef.current
      .map((id) => S.ids.find((x) => x.id === id))
      .filter((a): a is Player => !!a && !a.skip && !a.offDate);
    const off = S.ids.filter((a) => !on.includes(a) && !a.offDate);
    const offs = S.ids.filter((a) => a.offDate);

    main = (
      <>
        <h2>On karo ({on.length})</h2>
        {on.length ? (
          on.map((a) => <IdCard key={a.id} a={a} onLogin={planRotate} onOn={planAdd} />)
        ) : (
          <div className="empty">Aj ke sab kaam ho gaye. Shabash!</div>
        )}
        <h2>Skip karo ({off.length})</h2>
        <div className="card">
          {off.length ? (
            off.map((a) => (
              <div className="skl" key={a.id}>
                <b>{a.name}</b> — {a.skip ? 'aj mat chalao' + (a.note ? ': ' + a.note : '') : 'sab kaam ho chuka'}
              </div>
            ))
          ) : (
            <div className="empty">Koi nahi</div>
          )}
        </div>
        {offs.length > 0 && (
          <>
            <h2>Off IDs ({offs.length})</h2>
            <div className="card">
              {offs.map((a) => (
                <div className="skl" key={a.id}>
                  <b>{a.name}</b> —{' '}
                  {isDue(a) ? 'ON karne ka time!' : 9 - dsince(a) + ' din baad reminder'}{' '}
                  <button className="sm" onClick={() => { onId(a.id); planAdd(a.id); }}>
                    ID on karo
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </>
    );
  } else if (view === 'all') {
    main = (
      <>
        <h2>Sab IDs ({S.ids.length})</h2>
        {S.ids.map((a) => (
          <IdCard key={a.id} a={a} full onLogin={planRotate} onOn={planAdd} />
        ))}
      </>
    );
  } else {
    main = (
      <>
        <h2>Missions</h2>
        <div className="card">
          {S.missions.map((m) => (
            <span className="tag" key={m.id}>
              {m.group}: {m.name}{' '}
              <button
                className="sm w"
                style={{ padding: '0 6px' }}
                onClick={() => tryDelM(m.id)}
                aria-label="hata do"
              >
                {armM === m.id ? 'Pakka?' : '×'}
              </button>
            </span>
          ))}
          <input type="text" placeholder="Mission ka naam" ref={(el) => { f.current.nm = el ?? undefined; }} />
          <input type="text" placeholder="Group, jaise Event ya Prize Path" ref={(el) => { f.current.mg = el ?? undefined; }} />
          <div className="add">
            <select id="mt" className="sm" ref={(el) => { f.current.mt = el ?? undefined; }} defaultValue="daily">
              <option value="daily">Roz reset</option>
              <option value="weekly">Hafte mai reset</option>
              <option value="once">Ek baar</option>
            </select>
            <button
              onClick={() => {
                const n = f.current.nm?.value.trim();
                if (!n) return;
                addM(n, f.current.mg?.value.trim() || '', (f.current.mt?.value || 'daily') as MissionType);
                if (f.current.nm) f.current.nm.value = '';
                if (f.current.mg) f.current.mg.value = '';
              }}
            >
              Add mission
            </button>
          </div>
          <div className="sub">Naya mission sab IDs mai aa jayega. Event khatam ho to × se hata do.</div>
        </div>
        <h2>Nayi ID add karo</h2>
        <div className="card">
          <input type="text" placeholder="ID ka naam" ref={(el) => { f.current.nn = el ?? undefined; }} />
          <input type="text" placeholder="Player ID (optional)" ref={(el) => { f.current.np = el ?? undefined; }} />
          <div className="add">
            <button
              onClick={() => {
                const n = f.current.nn?.value.trim();
                if (!n) return;
                addId(n, f.current.np?.value.trim() || '');
                if (f.current.nn) f.current.nn.value = '';
                if (f.current.np) f.current.np.value = '';
              }}
            >
              Add ID
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="wrap">
      <Link className="sm" href="/">
        ← Home
      </Link>
      <Hero />
      <nav className="tabs">
        <button className={view === 'plan' ? 'on' : ''} onClick={() => setView('plan')}>
          Aj ka plan
        </button>
        <button className={view === 'all' ? 'on' : ''} onClick={() => setView('all')}>
          Sab IDs
        </button>
        <button className={view === 'set' ? 'on' : ''} onClick={() => setView('set')}>
          Missions / Add ID
        </button>
      </nav>
      <div id="main">
        {due}
        {main}
      </div>
    </div>
  );
}
