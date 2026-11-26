export type MissionType = 'daily' | 'weekly' | 'once';

export interface Mission {
  id: string;
  group: string;
  type: MissionType;
  name: string;
}

export interface Stats {
  pop?: string;
  lvl?: string;
  dia?: string;
  crd?: string;
  hel?: string;
  tp?: string;
  ext?: string;
}

export interface Player {
  id: string;
  name: string;
  pid: string;
  note: string;
  skip: boolean;
  last: number;
  offDate?: string;
  done: Record<string, string>;
  st?: Stats;
}

export interface LogEntry {
  d: string;
  ts: number;
  id: string;
  m: string;
}

export interface TrackerState {
  v: number;
  ids: Player[];
  missions: Mission[];
  log?: LogEntry[];
}
