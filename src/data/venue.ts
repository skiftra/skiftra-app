export type Role = 'barista' | 'chef' | 'waiter' | 'manager' | 'kitchen';

export interface Person {
  id: string;
  name: string;
  role: Role;
  contractHours: number;
  hourlyWage: number;
  onLeave?: boolean;
}

export interface Shift {
  id: string;
  /** 0 = Monday … 6 = Sunday */
  day: number;
  start: string;
  end: string;
  role: Role;
  personId: string | null;
}

export interface TimeOffRequest {
  id: string;
  personId: string;
  reason: 'vacation' | 'sick' | 'parental';
  from: string;
  to: string;
}

export const people: Person[] = [
  { id: 'sara', name: 'Sara Lindqvist', role: 'manager', contractHours: 40, hourlyWage: 215 },
  { id: 'elin', name: 'Elin Berg', role: 'barista', contractHours: 32, hourlyWage: 168 },
  { id: 'omar', name: 'Omar Haddad', role: 'chef', contractHours: 40, hourlyWage: 205 },
  { id: 'aiko', name: 'Aiko Tanaka', role: 'barista', contractHours: 24, hourlyWage: 168 },
  { id: 'jonas', name: 'Jonas Ek', role: 'waiter', contractHours: 30, hourlyWage: 172 },
  { id: 'maja', name: 'Maja Nilsson', role: 'waiter', contractHours: 20, hourlyWage: 172, onLeave: true },
  { id: 'lucas', name: 'Lucas Moreau', role: 'kitchen', contractHours: 28, hourlyWage: 160 },
];

export const shifts: Shift[] = [
  { id: 's1', day: 0, start: '06:30', end: '14:30', role: 'barista', personId: 'elin' },
  { id: 's2', day: 0, start: '09:00', end: '17:00', role: 'chef', personId: 'omar' },
  { id: 's3', day: 0, start: '11:00', end: '19:00', role: 'manager', personId: 'sara' },
  { id: 's4', day: 1, start: '06:30', end: '14:30', role: 'barista', personId: 'aiko' },
  { id: 's5', day: 1, start: '10:00', end: '18:00', role: 'waiter', personId: 'jonas' },
  { id: 's6', day: 1, start: '09:00', end: '17:00', role: 'chef', personId: 'omar' },
  { id: 's7', day: 2, start: '06:30', end: '14:30', role: 'barista', personId: 'elin' },
  { id: 's8', day: 2, start: '12:00', end: '20:00', role: 'waiter', personId: null },
  { id: 's9', day: 2, start: '08:00', end: '16:00', role: 'kitchen', personId: 'lucas' },
  { id: 's10', day: 3, start: '06:30', end: '14:30', role: 'barista', personId: 'aiko' },
  { id: 's11', day: 3, start: '09:00', end: '17:00', role: 'chef', personId: 'omar' },
  { id: 's12', day: 3, start: '11:00', end: '19:00', role: 'manager', personId: 'sara' },
  { id: 's13', day: 4, start: '06:30', end: '14:30', role: 'barista', personId: 'elin' },
  { id: 's14', day: 4, start: '16:00', end: '23:00', role: 'waiter', personId: 'jonas' },
  { id: 's15', day: 4, start: '15:00', end: '23:00', role: 'chef', personId: null },
  { id: 's16', day: 5, start: '08:00', end: '16:00', role: 'barista', personId: 'aiko' },
  { id: 's17', day: 5, start: '10:00', end: '18:00', role: 'waiter', personId: null },
  { id: 's18', day: 5, start: '09:00', end: '17:00', role: 'kitchen', personId: 'lucas' },
  { id: 's19', day: 6, start: '09:00', end: '15:00', role: 'barista', personId: 'elin' },
  { id: 's20', day: 6, start: '09:00', end: '15:00', role: 'manager', personId: 'sara' },
];

export const timeOffRequests: TimeOffRequest[] = [
  { id: 't1', personId: 'jonas', reason: 'vacation', from: '2026-12-21', to: '2026-12-27' },
  { id: 't2', personId: 'aiko', reason: 'sick', from: '2026-12-09', to: '2026-12-09' },
  { id: 't3', personId: 'maja', reason: 'parental', from: '2026-11-02', to: '2027-04-30' },
];

export const personById = (id: string | null) =>
  people.find(person => person.id === id);

export function hoursOf(shift: Shift): number {
  const [startHour, startMinute] = shift.start.split(':').map(Number);
  const [endHour, endMinute] = shift.end.split(':').map(Number);
  return endHour + endMinute / 60 - (startHour + startMinute / 60);
}

/** The Monday of the week that holds `date`. */
export function mondayOf(date: Date): Date {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

/** ISO 8601 week number. */
export function isoWeek(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNumber + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((target.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
}
