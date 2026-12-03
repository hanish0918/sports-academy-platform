// Pure domain helpers shared by every admin page. No React, no store imports —
// everything takes state/"today" as arguments so it is deterministic and testable.

import type {
  AcademySettings, AttendanceStatus, BillingCycle, Batch, BudgetCategory, Coach,
  CoachDayStatus, EquipmentItem, FeeInvoice, Kpi, Student,
} from './types';
import type { AcademyState } from './store';

// ---------- dates ----------
// Fixed date used for the server/hydration render so SSR HTML and first client render match.
export const ANCHOR_ISO = '2026-11-26';
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const pad = (n: number) => String(n).padStart(2, '0');

export function localISO(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return localISO(d);
}
export const monthKey = (iso: string) => iso.slice(0, 7);
export function addMonths(key: string, n: number): string {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1, 12);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
export function monthLabel(key: string, short = false): string {
  const [y, m] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('en-IN', { month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }) }).format(new Date(y, m - 1, 1, 12));
}
export const daysInMonth = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};
export const weekdayOf = (iso: string) => WEEKDAYS[parseISO(iso).getDay()];
export function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(parseISO(iso));
}
export function ageOn(dob: string, onISO: string): number {
  const b = parseISO(dob);
  const t = parseISO(onISO);
  let age = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
  return age;
}

// ---------- ids / hashing ----------
export const studentCode = (id: string) => `ASA-${id.replace(/\D/g, '').padStart(4, '0')}`;
export const nextId = (prefix: string, ids: string[]) =>
  `${prefix}_${Math.max(0, ...ids.map(i => Number(i.replace(/\D/g, '')) || 0)) + 1}`;

/** Deterministic 0..1 value from a string (FNV-1a → xorshift). */
export function hash01(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

// ---------- age groups ----------
export const DEFAULT_AGE_GROUPS = ['U-10', 'U-14', 'U-19', 'Open'];
const groupLimit = (g: string) => (/^U-(\d+)$/i.test(g) ? Number(g.slice(2)) : null);

/** Tightest group whose limit is above the age ("U-14" = under 14); falls back to Open. */
export function eligibleGroup(age: number, groups: string[]): string {
  const limited = groups.map(g => ({ g, n: groupLimit(g) })).filter((x): x is { g: string; n: number } => x.n !== null).sort((a, b) => a.n - b.n);
  return limited.find(x => age < x.n)?.g ?? 'Open';
}

// ---------- seats / scheduling ----------
export function batchOfStudent(state: AcademyState, s: Student): Batch | undefined {
  return state.batches.find(b => b.id === s.batchId) ?? state.batches.find(b => b.name === s.batch);
}
export function seatsUsed(state: AcademyState, batch: Batch): number {
  return state.students.filter(s => s.status !== 'inactive' && (s.batchId ? s.batchId === batch.id : s.batch === batch.name)).length;
}
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const timeRange = (b: { start?: string; end?: string; time?: string }) => (b.start && b.end ? `${b.start} – ${b.end}` : b.time ?? '');

interface Slot { id?: string; days?: string[]; start?: string; end?: string }
export function clash(a: Slot, b: Slot): boolean {
  if (!a.start || !a.end || !b.start || !b.end) return false;
  const sharedDay = (a.days ?? []).some(d => (b.days ?? []).includes(d));
  return sharedDay && toMin(a.start) < toMin(b.end) && toMin(b.start) < toMin(a.end);
}
/** First batch that uses the same ground at an overlapping day/time. */
export function findGroundConflict(batches: Batch[], cand: Slot & { groundId?: string }): Batch | undefined {
  if (!cand.groundId) return undefined;
  return batches.find(b => b.id !== cand.id && b.groundId === cand.groundId && clash(cand, b));
}
/** First batch where the same coach is already scheduled at an overlapping day/time. */
export function findCoachConflict(batches: Batch[], cand: Slot & { coachId?: string }): Batch | undefined {
  if (!cand.coachId) return undefined;
  return batches.find(b => b.id !== cand.id && b.coachId === cand.coachId && clash(cand, b));
}

// ---------- student attendance ----------
export type Mark = 'P' | 'A' | 'L' | 'I';
export const MARK_TO_STATUS: Record<Mark, AttendanceStatus> = { P: 'present', A: 'absent', L: 'late', I: 'injured' };
export const STATUS_TO_MARK: Partial<Record<AttendanceStatus, Mark>> = { present: 'P', absent: 'A', late: 'L', injured: 'I', leave: 'A' };

export interface DayStatus { mark: Mark; overridden: boolean; note?: string }

/** Mark for a student on a date, or null when the batch has no session / date is in the future. */
export function dayStatus(state: AcademyState, s: Student, iso: string, today: string): DayStatus | null {
  const batch = batchOfStudent(state, s);
  if (!batch?.days?.includes(weekdayOf(iso)) || s.status === 'inactive') return null;
  const rec = state.attendance.find(a => a.studentId === s.id && a.date === iso);
  if (rec) return { mark: STATUS_TO_MARK[rec.status] ?? 'P', overridden: true, note: rec.note };
  if (iso > today) return null;
  if (s.status === 'injured') return { mark: 'I', overridden: false };
  const r = hash01(`${s.id}|${iso}`);
  const rate = s.attendanceRate / 100;
  return { mark: r < rate * 0.92 ? 'P' : r < rate ? 'L' : 'A', overridden: false };
}
/** % of sessions attended (present or late) in the last `window` days. */
export function attendancePct(state: AcademyState, s: Student, today: string, window = 30): number {
  let sessions = 0, attended = 0;
  for (let i = 0; i < window; i++) {
    const st = dayStatus(state, s, addDays(today, -i), today);
    if (!st) continue;
    sessions++;
    if (st.mark === 'P' || st.mark === 'L') attended++;
  }
  return sessions ? Math.round((attended / sessions) * 100) : s.attendanceRate;
}

// ---------- fees ----------
export const CYCLE_MONTHS: Record<BillingCycle, number> = { Monthly: 1, Quarterly: 3, Annual: 12 };

export function totalPayable(p: { base: number; cycle: BillingCycle; admission: number; discountPct: number }) {
  const tuition = p.base * CYCLE_MONTHS[p.cycle];
  const discount = Math.round((tuition * Math.min(100, Math.max(0, p.discountPct))) / 100); // discount applies to tuition only
  return { tuition, discount, admission: p.admission, total: tuition - discount + p.admission };
}
export const invoiceTotal = (i: FeeInvoice) => i.amount + (i.lateFee ?? 0);
export const isOpen = (i: FeeInvoice) => i.status === 'pending' || i.status === 'overdue';
/** Stored status, with unpaid invoices past their due date shown as overdue. */
export function effStatus(i: FeeInvoice, today: string): FeeInvoice['status'] {
  return i.status === 'pending' && i.dueDate < today ? 'overdue' : i.status;
}
export function lateFeeFor(i: FeeInvoice, fees: AcademySettings['fees'], today: string): number {
  if (!fees.lateFeeEnabled || i.status === 'paid' || i.status === 'cancelled') return 0;
  if (today <= addDays(i.dueDate, fees.graceDays)) return 0;
  return fees.lateFeeType === 'flat' ? fees.lateFeeAmount : Math.round((i.amount * fees.lateFeeAmount) / 100);
}
/** Amounts are GST-inclusive; split into taxable value + CGST/SGST. */
export function gstSplit(inclusive: number, ratePct: number) {
  const taxable = Math.round((inclusive / (1 + ratePct / 100)) * 100) / 100;
  const tax = Math.round((inclusive - taxable) * 100) / 100;
  return { taxable, cgst: Math.round((tax / 2) * 100) / 100, sgst: Math.round((tax / 2) * 100) / 100, total: inclusive };
}
export function studentFeeStatus(state: AcademyState, studentId: string, today: string): 'Paid' | 'Pending' | 'Overdue' {
  const open = state.invoices.filter(i => i.studentId === studentId && isOpen(i));
  if (open.some(i => effStatus(i, today) === 'overdue')) return 'Overdue';
  return open.length ? 'Pending' : 'Paid';
}

/** Paid fee totals for the last `months` months ending at today's month (cash basis, by paid date). */
export function feeSeries(state: AcademyState, months: number, today: string) {
  const end = monthKey(today);
  const keys = Array.from({ length: months }, (_, i) => addMonths(end, i - months + 1));
  const sportOf = new Map(state.students.map(s => [s.id, s.sport]));
  const bySport: Record<string, number> = {};
  const totals = keys.map(key => {
    let value = 0;
    for (const inv of state.invoices) {
      if (inv.status !== 'paid' || !inv.paidDate || monthKey(inv.paidDate) !== key) continue;
      const v = invoiceTotal(inv);
      value += v;
      const sp = sportOf.get(inv.studentId) ?? 'Other';
      bySport[sp] = (bySport[sp] ?? 0) + v;
    }
    return { key, label: monthLabel(key, true), value };
  });
  return { totals, bySport, total: totals.reduce((a, b) => a + b.value, 0) };
}

// ---------- equipment ----------
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
export const available = (e: EquipmentItem) => e.total - e.issued;
export function stockStatus(e: EquipmentItem): StockStatus {
  const a = available(e);
  return a <= 0 ? 'Out of Stock' : a <= e.minStock ? 'Low Stock' : 'In Stock';
}

// ---------- coach attendance & payroll ----------
/** Mon–Sat are working days. */
export const isWorkingDay = (iso: string) => parseISO(iso).getDay() !== 0;

export function coachDay(state: AcademyState, c: Coach, iso: string, today: string): { status: CoachDayStatus; substituteId?: string; overridden: boolean } | null {
  if (!isWorkingDay(iso) || iso > today) return null;
  const rec = state.coachAttendance.find(a => a.coachId === c.id && a.date === iso);
  if (rec) return { status: rec.status, substituteId: rec.substituteId, overridden: true };
  const r = hash01(`${c.id}|${iso}`);
  const rate = c.attendanceRate / 100;
  return { status: r < rate ? 'present' : r < rate + 0.03 ? 'half-day' : 'leave', overridden: false };
}

export function payrollRow(state: AcademyState, c: Coach, month: string, today: string) {
  const total = daysInMonth(month);
  let workingTotal = 0, elapsed = 0, presentDays = 0;
  for (let d = 1; d <= total; d++) {
    const iso = `${month}-${pad(d)}`;
    if (!isWorkingDay(iso)) continue;
    workingTotal++;
    const st = coachDay(state, c, iso, today);
    if (!st) continue;
    elapsed++;
    presentDays += st.status === 'present' ? 1 : st.status === 'half-day' ? 0.5 : 0;
  }
  const entry = state.payroll.find(p => p.coachId === c.id && p.month === month);
  const perDay = c.monthlySalary / workingTotal;
  const absentDeduction = Math.round((elapsed - presentDays) * perDay);
  const bonus = entry?.bonus ?? 0;
  const extraDeduction = entry?.extraDeduction ?? 0;
  const deductions = absentDeduction + extraDeduction;
  return { coach: c, entry, daysPresent: presentDays, elapsed, workingTotal, base: c.monthlySalary, bonus, extraDeduction, deductions, net: entry?.status === 'paid' && entry.netPaid != null ? entry.netPaid : c.monthlySalary + bonus - deductions };
}

// ---------- finance ----------
export const EXPENSE_CATEGORIES = ['Equipment', 'Ground Maintenance', 'Utilities', 'Tournaments & Travel', 'Other'] as const;
export const BUDGET_CATEGORIES: BudgetCategory[] = ['Coach Salaries', ...EXPENSE_CATEGORIES];

export function financeMonth(state: AcademyState, month: string, today: string) {
  let income = 0;
  for (const i of state.invoices) if (i.status === 'paid' && i.paidDate && monthKey(i.paidDate) === month) income += invoiceTotal(i);
  const actual = Object.fromEntries(BUDGET_CATEGORIES.map(c => [c, 0])) as Record<BudgetCategory, number>;
  actual['Coach Salaries'] = state.coaches.filter(c => c.status === 'active').reduce((sum, c) => sum + payrollRow(state, c, month, today).net, 0);
  for (const e of state.expenses) if (monthKey(e.date) === month) actual[e.category] += e.amount;
  const expenses = BUDGET_CATEGORIES.reduce((a, c) => a + actual[c], 0);
  const budget = BUDGET_CATEGORIES.reduce((a, c) => a + (state.settings.budgets[c] ?? 0), 0);
  return { income, actual, expenses, net: income - expenses, budget, utilization: budget ? Math.round((expenses / budget) * 100) : 0 };
}

// ---------- performance stats (deterministic demo data) ----------
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
function quality(studentId: string, kpi: Kpi): number {
  const skill = 0.35 + 0.6 * hash01(`${studentId}|skill`);
  return clamp(0.6 * skill + 0.4 * hash01(`${studentId}|${kpi.name}`));
}
const fromQuality = (q: number, k: Kpi) => Math.round((k.lowerIsBetter ? k.max - q * (k.max - k.min) : k.min + q * (k.max - k.min)) * 10) / 10;
export const kpiValue = (studentId: string, k: Kpi) => fromQuality(quality(studentId, k), k);
/** 0–100 score where higher is always better. */
export const kpiScore = (v: number, k: Kpi) => Math.round(clamp(k.lowerIsBetter ? (k.max - v) / (k.max - k.min) : (v - k.min) / (k.max - k.min)) * 100);
/** Oldest → newest values, improving gently towards the current value. */
export function kpiTrend(studentId: string, k: Kpi, points = 6): number[] {
  const q = quality(studentId, k);
  return Array.from({ length: points }, (_, t) => fromQuality(clamp(q * (0.82 + (0.18 * t) / (points - 1))), k));
}

/** % of working days (last `window`) a coach was present; half-days count 0.5. */
export function coachAttendancePct(state: AcademyState, c: Coach, today: string, window = 30): number {
  let days = 0, present = 0;
  for (let i = 0; i < window; i++) {
    const st = coachDay(state, c, addDays(today, -i), today);
    if (!st) continue;
    days++;
    present += st.status === 'present' ? 1 : st.status === 'half-day' ? 0.5 : 0;
  }
  return days ? Math.round((present / days) * 100) : c.attendanceRate;
}
