'use client';

import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type ReactNode,
} from 'react';
import { KEY, MIS, freshState } from './defaults';
import { getDb } from './firebase';
import { isDone, keyOf, today } from './utils';
import type { MissionType, Player, TrackerState } from './types';

const TS_KEY = KEY + ':ts';
const CLOUD_DOC = ['pubg-tracker', 'state'] as const;

function loadLocal(): TrackerState {
  let S: TrackerState | null = null;
  try {
    S = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    S = null;
  }
  if (!S || !S.ids) S = freshState();
  if (S.v !== 3) {
    S.v = 3;
    S.missions = MIS.map((r, i) => ({ id: 'd' + i, group: r[0], type: r[1], name: r[2] }));
    S.ids.forEach((a) => (a.done = {}));
  }
  if (!S.log) S.log = [];
  return S;
}

export interface TrackerStore {
  S: TrackerState;
  cloud: boolean;
  update: (fn: (s: TrackerState) => void) => void;
  tog: (id: string, m: string) => void;
  allDone: (id: string) => void;
  login: (id: string) => void;
  skp: (id: string) => void;
  note: (id: string, v: string) => void;
  saveEd: (id: string, name: string, pid: string) => void;
  del: (id: string) => void;
  addId: (name: string, pid: string) => void;
  addM: (name: string, group: string, type: MissionType) => void;
  delM: (id: string) => void;
  off8: (id: string) => void;
  onId: (id: string) => void;
  setSt: (id: string, k: string, v: string) => void;
}

const Ctx = createContext<TrackerStore | null>(null);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [S, setS] = useState<TrackerState | null>(null);
  const [cloud, setCloud] = useState(false);
  const pushRef = useRef<((json: string, ts: number) => void) | null>(null);
  const pendingRemote = useRef<{ json: string; ts: number } | null>(null);
  const remoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback((next: TrackerState) => {
    const json = JSON.stringify(next);
    const ts = Date.now();
    try {
      localStorage.setItem(KEY, json);
      localStorage.setItem(TS_KEY, String(ts));
    } catch {}
    pushRef.current?.(json, ts);
  }, []);

  const update = useCallback(
    (fn: (s: TrackerState) => void) => {
      setS((prev) => {
        if (!prev) return prev;
        const next = structuredClone(prev);
        fn(next);
        queueMicrotask(() => persist(next));
        return next;
      });
    },
    [persist]
  );

  useEffect(() => {
    const local = loadLocal();
    setS(local);
    let alive = true;
    let unsub: (() => void) | undefined;

    getDb().then(async (db) => {
      if (!db || !alive) return;
      const { doc, onSnapshot, setDoc } = await import('firebase/firestore');
      const ref = doc(db, CLOUD_DOC[0], CLOUD_DOC[1]);

      pushRef.current = (json, ts) => {
        pendingRemote.current = { json, ts };
        if (remoteTimer.current) clearTimeout(remoteTimer.current);
        remoteTimer.current = setTimeout(() => {
          const p = pendingRemote.current;
          if (!p) return;
          setDoc(ref, { json: p.json, updatedAt: p.ts }).catch(() => {});
        }, 700);
      };

      unsub = onSnapshot(ref, (snap) => {
        if (!alive) return;
        const d = snap.data() as { json?: string; updatedAt?: number } | undefined;
        const localTs = +(localStorage.getItem(TS_KEY) || 0);
        if (!d || !d.json) {
          // Pehli dafa — local data cloud pe daal do
          const json = localStorage.getItem(KEY);
          if (json) setDoc(ref, { json, updatedAt: localTs || Date.now() }).catch(() => {});
          return;
        }
        if ((d.updatedAt || 0) > localTs) {
          try {
            const remote = JSON.parse(d.json) as TrackerState;
            if (remote && remote.ids) {
              localStorage.setItem(KEY, d.json);
              localStorage.setItem(TS_KEY, String(d.updatedAt));
              setS(remote);
            }
          } catch {}
        }
      });
      if (alive) setCloud(true);
    });

    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  const ixa = useCallback(
    (s: TrackerState, id: string) => s.ids.find((x) => x.id === id)!,
    []
  );

  const dolog = useCallback((s: TrackerState, id: string, m: string) => {
    s.log = (s.log || []).filter((e) => Date.now() - e.ts < 7 * 864e5);
    s.log.push({ d: today(), ts: Date.now(), id, m });
  }, []);

  const unlog = useCallback((s: TrackerState, id: string, m: string) => {
    const L = s.log || [];
    for (let i = L.length - 1; i >= 0; i--)
      if (L[i].id === id && L[i].m === m && L[i].d === today()) {
        L.splice(i, 1);
        break;
      }
  }, []);

  const store: TrackerStore | null = S
    ? {
        S,
        cloud,
        update,
        tog: (id, m) =>
          update((s) => {
            const a = ixa(s, id);
            const mm = s.missions.find((x) => x.id === m)!;
            if (isDone(s, a, m)) {
              delete a.done[m];
              unlog(s, id, m);
            } else {
              a.done[m] = keyOf(mm);
              dolog(s, id, m);
              if (!a.last || new Date(a.last).toDateString() !== new Date().toDateString())
                a.last = Date.now();
            }
          }),
        allDone: (id) =>
          update((s) => {
            const a = ixa(s, id);
            s.missions
              .filter((m) => m.type !== 'once')
              .forEach((m) => {
                if (!isDone(s, a, m.id)) dolog(s, id, m.id);
                a.done[m.id] = keyOf(m);
              });
            a.last = Date.now();
          }),
        login: (id) =>
          update((s) => {
            ixa(s, id).last = Date.now();
          }),
        skp: (id) =>
          update((s) => {
            const a = ixa(s, id);
            a.skip = !a.skip;
          }),
        note: (id, v) =>
          update((s) => {
            ixa(s, id).note = v;
          }),
        saveEd: (id, name, pid) =>
          update((s) => {
            const a = ixa(s, id);
            if (name) a.name = name;
            a.pid = pid;
          }),
        del: (id) =>
          update((s) => {
            s.ids = s.ids.filter((x) => x.id !== id);
          }),
        addId: (name, pid) =>
          update((s) => {
            s.ids.push({
              id: 'i' + Date.now(),
              name,
              pid,
              note: '',
              skip: false,
              last: 0,
              done: {},
            });
          }),
        addM: (name, group, type) =>
          update((s) => {
            s.missions.push({ id: 'm' + Date.now(), name, group: group || 'Event', type });
          }),
        delM: (id) =>
          update((s) => {
            s.missions = s.missions.filter((x) => x.id !== id);
          }),
        off8: (id) =>
          update((s) => {
            ixa(s, id).offDate = today();
          }),
        onId: (id) =>
          update((s) => {
            delete ixa(s, id).offDate;
          }),
        setSt: (id, k, v) =>
          update((s) => {
            const a = ixa(s, id);
            a.st = a.st || {};
            (a.st as Record<string, string>)[k] = v.trim();
          }),
      }
    : null;

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useTracker() {
  return useContext(Ctx);
}

export type { Player };
