import { Mission, MissionType, TrackerState } from './types';

export const KEY = 'pubg-tracker-v1';

export const DEF: [string, string][] = [
  ['・ＢｅｒｌｉＮ', '51858203056'], ['Ｕ乙・TＯXＩC', '51323831453'], ['NextAura', '52374995605'],
  ['MrNobDy', '51858195801'], ['Àwâis¿A', '52116045705'], ['awaisnew006', '52419626556'],
  ['Awaisnew004', '52375311384'], ['awaisnew002', '52372511401'], ['Ｘ1・Killer', '52371181297'],
  ['Âwàiš', '52209873892'], ['FAKExPE0PLE', '51856274041'], ['乂ÁWAIS乂', '51868490807'],
  ['Awaisnew007', '52519380326'], ['AWi', ''], ['Awaisnew003', ''], ['uz awais', ''],
  ['slayer', ''], ['uz stark', ''], ['awi saab', ''], ['Awaisnew008', ''],
];

export const PP = 'Prize Path';
export const HV = 'Home Vote';

const L = (g: string, t: MissionType, a: string[]): [string, MissionType, string][] =>
  a.map((x) => [g, t, x]);
const s = (n: number) => (n > 1 ? 's' : '');

export const MIS: [string, MissionType, string][] = [
  ...L(PP, 'once', [
    ...[1, 3, 5, 7, 10, 15, 20, 25, 30, 35].map(
      (n) => `Log into the game on a total of ${n} day${s(n)}`
    ),
    'Spend 60 minutes in the game',
    'Spend 120 minutes in the game',
    ...[100, 300, 500].map((n) => `Restore ${n} Health in Classic Mode`),
    ...[2, 5, 10, 15].map(
      (n) => `Eliminate an enemy player from 100 meters away ${n} times in Metro Royale or Classic Mode`
    ),
    'Eliminate 5 players while running in Metro Royale or Classic Mode',
    ...[2, 5, 10, 15].map((n) => `Hit players ${n} times with any weapons in Classic Mode`),
    ...[2, 5, 10, 15].map((n) => `Complete ${n} matches in any mode from Friday to Sunday`),
    ...[600, 1200, 1800, 2400].map((n) => `Deal ${n} damage in Arena Mode`),
    ...[2, 5, 10, 15].map((n) => `Rescue teammates ${n} times in Classic Mode`),
    ...[1, 5, 10].map((n) => `Evacuate with teammates ${n} time${s(n)} in Metro Royale`),
    'Loot 100000 worth of items in Metro Royale',
    'Loot 500000 worth of items in Metro Royale',
    'Obtain 100000 in total wealth from selling',
    'Obtain 500000 in total wealth from selling',
    ...[2, 5].map(
      (n) => `Eliminate ${n} enemies in total while driving a vehicle in Classic Mode`
    ),
    ...[1, 3, 6].map(
      (n) => `Eliminate ${n} enemy player${s(n)} with Groza in Metro Royale or Classic Mode`
    ),
    ...[1500, 3000, 6000, 10000].map((n) => `Gain another ${n} Popularity`),
  ]),
  ...L(PP + ' Collab', 'once', [
    'Complete 1 match in Classic Mode while wearing the Burning Godzilla Costume',
    'Complete 1 match in Classic Mode while wearing the Godzilla Costume',
    'Complete 5 matches in Classic Mode while wearing the Burning Godzilla Costume',
    'Complete 5 matches in Classic Mode while wearing the Godzilla Costume',
    'Win 1 match in Classic Mode while wearing the Burning Godzilla Costume',
    'Win 1 match in Classic Mode while wearing the Godzilla Costume',
    'Gift Burning Godzilla Space Gift to 1 friend',
    'Gift Godzilla Space Gift to 1 friend',
    'Gift Burning Godzilla Space Gift to 3 friends',
    'Gift Godzilla Space Gift to 3 friends',
  ]),
  ...L(HV, 'weekly', [
    'Enter a Home 1 time',
    'Spend a total of 600 or more in Home this week',
    'Complete 5 matches in Classic Mode',
    'Use 1000 Home Coins this week',
    'Gift a total of 10 Popularity Gifts in Home this week',
    'Gift a total of 30 Popularity Gifts in Home this week',
    'Spend a total of 1800 or more in Home this week',
  ]),
];

export function freshState(): TrackerState {
  return {
    v: 3,
    ids: DEF.map((a, i) => ({
      id: 'i' + i,
      name: a[0],
      pid: a[1],
      note: '',
      skip: false,
      last: 0,
      done: {},
    })),
    missions: MIS.map((r, i) => ({ id: 'd' + i, group: r[0], type: r[1], name: r[2] })),
    log: [],
  };
}
