// 2027년 관공서 공휴일. 출처: 우주항공청 「2027년 월력요항」(2026-06-29 발표).
// 일요일 포함 관공서 공휴일 72일, 주 5일 기준 쉬는 날 119일과 맞는지 빌드 때 holidayStats()로 확인할 수 있다.
export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  substitute?: boolean; // 대체공휴일
}

export const HOLIDAY_YEAR = 2027;

export const holidays2027: Holiday[] = [
  { date: '2027-01-01', name: '신정' },
  { date: '2027-02-06', name: '설날 연휴' },
  { date: '2027-02-07', name: '설날' },
  { date: '2027-02-08', name: '설날 연휴' },
  { date: '2027-02-09', name: '대체공휴일(설날)', substitute: true },
  { date: '2027-03-01', name: '삼일절' },
  { date: '2027-05-01', name: '노동절' },
  { date: '2027-05-03', name: '대체공휴일(노동절)', substitute: true },
  { date: '2027-05-05', name: '어린이날' },
  { date: '2027-05-13', name: '부처님오신날' },
  { date: '2027-06-06', name: '현충일' },
  { date: '2027-07-17', name: '제헌절' },
  { date: '2027-07-19', name: '대체공휴일(제헌절)', substitute: true },
  { date: '2027-08-15', name: '광복절' },
  { date: '2027-08-16', name: '대체공휴일(광복절)', substitute: true },
  { date: '2027-09-14', name: '추석 연휴' },
  { date: '2027-09-15', name: '추석' },
  { date: '2027-09-16', name: '추석 연휴' },
  { date: '2027-10-03', name: '개천절' },
  { date: '2027-10-04', name: '대체공휴일(개천절)', substitute: true },
  { date: '2027-10-09', name: '한글날' },
  { date: '2027-10-11', name: '대체공휴일(한글날)', substitute: true },
  { date: '2027-12-25', name: '성탄절' },
  { date: '2027-12-27', name: '대체공휴일(성탄절)', substitute: true },
];

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const DAY = 86400000;
const toUtc = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const toIso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const weekdayOf = (iso: string) => new Date(toUtc(iso)).getUTCDay();
export const formatMd = (iso: string) => `${+iso.slice(5, 7)}월 ${+iso.slice(8, 10)}일(${WEEKDAYS[weekdayOf(iso)]})`;

const holidaySet = new Set(holidays2027.map((h) => h.date));
const isOff = (t: number) => {
  const w = new Date(t).getUTCDay();
  return w === 0 || w === 6 || holidaySet.has(toIso(t));
};
const isHolidayWeekday = (t: number) => {
  const w = new Date(t).getUTCDay();
  return w !== 0 && w !== 6 && holidaySet.has(toIso(t));
};

export function holidayStats() {
  const start = toUtc(`${HOLIDAY_YEAR}-01-01`);
  const end = toUtc(`${HOLIDAY_YEAR}-12-31`);
  let sundays = 0;
  let offDays = 0;
  for (let t = start; t <= end; t += DAY) {
    if (new Date(t).getUTCDay() === 0) sundays++;
    if (isOff(t)) offDays++;
  }
  const notSunday = holidays2027.filter((h) => weekdayOf(h.date) !== 0).length;
  return { publicHolidays: sundays + notSunday, offDays, substitutes: holidays2027.filter((h) => h.substitute).length };
}

export interface Stretch {
  start: string;
  end: string;
  days: number;
  leave: string[]; // 연차를 쓸 평일
  names: string[];
}

// 연차를 0~maxLeave일 써서 공휴일이 낀 연휴를 가장 길게 만드는 조합을 찾는다.
// 같은 연차 개수에서는 가장 긴 것 하나만, 같은 공휴일 묶음에서는 연차 개수별로 하나씩 남긴다.
export function findStretches(maxLeave = 3): Stretch[] {
  const yearStart = toUtc(`${HOLIDAY_YEAR}-01-01`);
  const yearEnd = toUtc(`${HOLIDAY_YEAR}-12-31`);
  const best = new Map<string, Stretch>();
  for (let s = yearStart; s <= yearEnd; s += DAY) {
    if (s > yearStart && isOff(s - DAY)) continue; // 쉬는 날 바로 다음에서 시작하지 않는다
    const leave: string[] = [];
    let hasHoliday = false;
    for (let e = s; e <= yearEnd && e - s < 20 * DAY; e += DAY) {
      if (!isOff(e)) {
        leave.push(toIso(e));
        if (leave.length > maxLeave) break;
      }
      if (isHolidayWeekday(e)) hasHoliday = true;
      // 끝이 쉬는 날이고 다음 날이 출근일일 때만 하나의 연휴로 본다
      if (!isOff(e) || (e < yearEnd && isOff(e + DAY))) continue;
      if (!hasHoliday) continue; // 평일 공휴일이 없으면 그냥 주말 + 연차
      const days = Math.round((e - s) / DAY) + 1;
      if (days < 3) continue;
      const names = [
        ...new Set(
          holidays2027
            .filter((h) => toUtc(h.date) >= s && toUtc(h.date) <= e)
            .map((h) => h.name.replace(/^대체공휴일\((.+)\)$/, '$1').replace(' 연휴', ''))
        ),
      ];
      const key = `${names.join('+')}|${leave.length}`;
      const cand: Stretch = { start: toIso(s), end: toIso(e), days, leave: [...leave], names };
      const prev = best.get(key);
      if (!prev || cand.days > prev.days) best.set(key, cand);
    }
  }
  // 연차 1일이 하루 이상을 더 벌어 주는 조합만 남긴다.
  // 기준: (연휴 일수 - 연차 일수)가 같은 공휴일 묶음에서 연차를 덜 쓴 조합보다 커야 한다.
  // 연차 0일 조합이 없으면 주말 이틀을 기준으로 본다.
  const list = [...best.values()].sort((a, b) => a.start.localeCompare(b.start) || a.leave.length - b.leave.length);
  const gain = (c: Stretch) => c.days - c.leave.length;
  return list.filter((c) => {
    if (c.leave.length === 0) return true;
    const fewer = list.filter((o) => o.names.join() === c.names.join() && o.leave.length < c.leave.length);
    const baseline = Math.max(2, ...fewer.map(gain));
    return gain(c) > baseline;
  });
}
