'use client';

import Link from 'next/link';
import { useTracker } from '@/lib/store';
import { pend } from '@/lib/utils';
import Hero from '@/components/Hero';
import ActivityCard from '@/components/ActivityCard';
import Loading from '@/components/Loading';

export default function Home() {
  const t = useTracker();
  if (!t) return <Loading />;
  const { S, cloud } = t;
  const baqi = S.ids.filter((a) => !a.skip && !a.offDate && pend(S, a).length).length;

  return (
    <div className="wrap">
      <Hero />
      <div className={'cloud' + (cloud ? ' on' : '')}>
        <i />
        {cloud ? 'Cloud sync on (Firebase)' : 'Offline mode — data is device pe save hota hai'}
      </div>

      <div className="navgrid">
        <Link className="navcard" href="/tracker">
          <b>Mission Tracker</b>
          <span>Aj ka plan, sab IDs, missions tick karo — {baqi} IDs baqi</span>
          <em>→</em>
        </Link>
        <Link className="navcard" href="/stats">
          <b>ID Stats</b>
          <span>Popularity, level, diamonds, cards, heli, vote — sab IDs ka</span>
          <em>→</em>
        </Link>
      </div>

      <ActivityCard />
    </div>
  );
}
