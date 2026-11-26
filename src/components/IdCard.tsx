'use client';

import { useEffect, useRef, useState } from 'react';
import { useTracker } from '@/lib/store';
import { ago, pend } from '@/lib/utils';
import type { Player } from '@/lib/types';
import MissionGroups from './MissionGroups';

export default function IdCard({
  a,
  full,
  onLogin,
  onOn,
}: {
  a: Player;
  full?: boolean;
  onLogin?: (id: string) => void;
  onOn?: (id: string) => void;
}) {
  const t = useTracker();
  const [editing, setEditing] = useState(false);
  const [arm, setArm] = useState(false);
  const [nm, setNm] = useState(a.name);
  const [pd, setPd] = useState(a.pid);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (armTimer.current) clearTimeout(armTimer.current); }, []);
  if (!t) return null;
  const { S, allDone, login, skp, note, saveEd, del, off8, onId } = t;
  const p = pend(S, a);

  const tryDel = () => {
    if (arm) {
      del(a.id);
    } else {
      setArm(true);
      armTimer.current = setTimeout(() => setArm(false), 4000);
    }
  };

  return (
    <div className={'card' + (a.skip ? ' skip' : '')}>
      <div className="top">
        <div>
          {editing ? (
            <>
              <input type="text" value={nm} onChange={(e) => setNm(e.target.value)} />
              <input
                type="text"
                placeholder="Player ID"
                value={pd}
                onChange={(e) => setPd(e.target.value)}
              />
              <button
                className="sm"
                style={{ marginTop: 6 }}
                onClick={() => {
                  saveEd(a.id, nm.trim(), pd.trim());
                  setEditing(false);
                }}
              >
                Save
              </button>
            </>
          ) : (
            <>
              <div className="nm">{a.name}</div>
              <div className="pid">
                {a.pid || 'ID nahi dali'} · {ago(a.last)}
              </div>
            </>
          )}
        </div>
        <span className={'badge ' + (p.length ? 'p' : 'd')}>
          {a.offDate ? 'off' : a.skip ? 'skip' : p.length ? p.length + ' baqi' : 'done'}
        </span>
      </div>
      <MissionGroups a={a} />
      <div className="row">
        <button
          className="sm"
          onClick={() => {
            login(a.id);
            onLogin?.(a.id);
          }}
        >
          Login kiya
        </button>
        <button className="sm" onClick={() => allDone(a.id)}>
          Roz+hafta done
        </button>
        <button className={'sm' + (a.skip ? ' w' : '')} onClick={() => skp(a.id)}>
          {a.skip ? 'Skip hata do' : 'Aj mat chalao'}
        </button>
        {a.offDate ? (
          <button
            className="sm"
            onClick={() => {
              onId(a.id);
              onOn?.(a.id);
            }}
          >
            ID on karo
          </button>
        ) : (
          <button className="sm w" onClick={() => off8(a.id)}>
            8 din off
          </button>
        )}
        {full && (
          <>
            <button
              className="sm"
              onClick={() => {
                setNm(a.name);
                setPd(a.pid);
                setEditing(true);
              }}
            >
              Edit
            </button>
            <button className="sm w" onClick={tryDel}>
              {arm ? 'Pakka? Dobara dabao' : 'Delete'}
            </button>
          </>
        )}
      </div>
      <input
        type="text"
        placeholder="Note likho..."
        value={a.note}
        onChange={(e) => note(a.id, e.target.value)}
      />
    </div>
  );
}
