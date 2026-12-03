import { describe, it, expect } from 'vitest';
import {
  ageOn, eligibleGroup, findGroundConflict, findCoachConflict, totalPayable, gstSplit, effStatus, lateFeeFor,
  stockStatus, payrollRow, financeMonth, dayStatus, attendancePct, kpiScore, kpiValue, addMonths, nextId,
} from '@/lib/academy';
import { generateInitialState } from '@/lib/store';
import type { Batch } from '@/lib/types';

const NOW = new Date(2026, 10, 26, 12); // Thu 26 Nov 2026
const TODAY = '2026-11-26';
const seed = () => generateInitialState(NOW);

describe('age groups', () => {
  it('computes age on a date', () => {
    expect(ageOn('2013-11-27', TODAY)).toBe(12);
    expect(ageOn('2013-11-26', TODAY)).toBe(13);
  });
  it('picks the tightest eligible group, falling back to Open', () => {
    const groups = ['U-10', 'U-14', 'U-19', 'Open'];
    expect(eligibleGroup(9, groups)).toBe('U-10');
    expect(eligibleGroup(10, groups)).toBe('U-14');
    expect(eligibleGroup(13, ['U-14', 'Open'])).toBe('U-14');
    expect(eligibleGroup(25, groups)).toBe('Open');
  });
});

describe('scheduling conflicts', () => {
  const b = (o: Partial<Batch>): Batch => ({ id: 'x', name: 'x', sport: 'Cricket', time: '', coachId: 'c', capacity: 1, current: 0, groundId: 'g', days: ['Mon'], start: '06:00', end: '07:00', ...o });
  const existing = [b({ id: 'a', name: 'A' })];
  it('flags same ground, shared day, overlapping time', () => {
    expect(findGroundConflict(existing, { groundId: 'g', days: ['Mon', 'Tue'], start: '06:30', end: '08:00' })?.id).toBe('a');
  });
  it('allows back-to-back, other days, other grounds, and editing itself', () => {
    expect(findGroundConflict(existing, { groundId: 'g', days: ['Mon'], start: '07:00', end: '08:00' })).toBeUndefined();
    expect(findGroundConflict(existing, { groundId: 'g', days: ['Tue'], start: '06:00', end: '07:00' })).toBeUndefined();
    expect(findGroundConflict(existing, { groundId: 'h', days: ['Mon'], start: '06:00', end: '07:00' })).toBeUndefined();
    expect(findGroundConflict(existing, { id: 'a', groundId: 'g', days: ['Mon'], start: '06:00', end: '07:00' })).toBeUndefined();
  });
  it('flags a coach double-booking', () => {
    expect(findCoachConflict(existing, { coachId: 'c', days: ['Mon'], start: '06:30', end: '07:30' })?.id).toBe('a');
  });
  it('the seeded timetable has no ground or coach clashes', () => {
    const { batches } = seed();
    for (const x of batches) {
      expect(findGroundConflict(batches, x)).toBeUndefined();
      expect(findCoachConflict(batches, x)).toBeUndefined();
    }
  });
});

describe('fees', () => {
  it('applies discount to tuition only and multiplies by cycle', () => {
    expect(totalPayable({ base: 2000, cycle: 'Quarterly', admission: 1500, discountPct: 10 })).toEqual({ tuition: 6000, discount: 600, admission: 1500, total: 6900 });
  });
  it('splits GST-inclusive amounts', () => {
    const g = gstSplit(1180, 18);
    expect(g.taxable).toBe(1000);
    expect(g.cgst + g.sgst).toBe(180);
  });
  it('treats unpaid invoices past due as overdue and charges late fee after grace', () => {
    const s = seed();
    const fees = { ...s.settings.fees, lateFeeEnabled: true, lateFeeType: 'flat' as const, lateFeeAmount: 100, graceDays: 5 };
    const inv = { ...s.invoices[0], status: 'pending' as const, dueDate: '2026-11-20', amount: 1000 };
    expect(effStatus(inv, TODAY)).toBe('overdue');
    expect(lateFeeFor(inv, fees, TODAY)).toBe(100);
    expect(lateFeeFor(inv, fees, '2026-11-24')).toBe(0); // inside grace
    expect(lateFeeFor({ ...inv, status: 'paid' }, fees, TODAY)).toBe(0);
  });
});

describe('equipment status', () => {
  it('derives In / Low / Out of Stock', () => {
    const e = { id: 'e', name: 'n', sport: 'All', total: 10, issued: 0, minStock: 3 };
    expect(stockStatus(e)).toBe('In Stock');
    expect(stockStatus({ ...e, issued: 7 })).toBe('Low Stock');
    expect(stockStatus({ ...e, issued: 10 })).toBe('Out of Stock');
  });
});

describe('attendance', () => {
  it('has no session off the batch days and honours overrides', () => {
    const s = seed();
    const st = s.students.find(x => x.batchId === 'b_1' && x.status === 'active' && Number(x.id.slice(2)) > 4)!; // Mon/Wed/Fri; first 4 have seeded history
    expect(dayStatus(s, st, '2026-11-24', TODAY)).toBeNull(); // Tuesday
    expect(dayStatus(s, st, '2026-11-27', TODAY)).toBeNull(); // future
    s.attendance.push({ id: 'o', studentId: st.id, batchId: 'b_1', date: '2026-11-25', status: 'injured', checkInTime: null, checkOutTime: null });
    expect(dayStatus(s, st, '2026-11-25', TODAY)).toMatchObject({ mark: 'I', overridden: true });
  });
  it('percent is within 0-100', () => {
    const s = seed();
    for (const st of s.students.slice(0, 20)) { const p = attendancePct(s, st, TODAY); expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(100); }
  });
});

describe('payroll and finance', () => {
  it('deducts absent days and adds bonus', () => {
    const s = seed();
    const c = s.coaches[0];
    const base = payrollRow(s, c, '2026-11', TODAY);
    expect(base.net).toBe(base.base - base.deductions);
    s.coachAttendance.push({ id: 'z', coachId: c.id, date: '2026-11-25', status: 'leave' });
    const after = payrollRow(s, c, '2026-11', TODAY);
    expect(after.deductions).toBeGreaterThan(0);
    s.payroll.push({ id: 'p', coachId: c.id, month: '2026-11', bonus: 500, extraDeduction: 0, status: 'pending' });
    expect(payrollRow(s, c, '2026-11', TODAY).net).toBe(after.net + 500);
  });
  it('a paid slip freezes the net amount', () => {
    const s = seed();
    const c = s.coaches[1];
    s.payroll.push({ id: 'p', coachId: c.id, month: '2026-11', bonus: 0, extraDeduction: 0, status: 'paid', netPaid: 12345 });
    expect(payrollRow(s, c, '2026-11', TODAY).net).toBe(12345);
  });
  it('finance totals reconcile: net = income - expenses, salaries come from payroll', () => {
    const s = seed();
    const f = financeMonth(s, '2026-11', TODAY);
    expect(f.net).toBe(f.income - f.expenses);
    expect(f.actual['Coach Salaries']).toBeGreaterThan(0);
    expect(f.income).toBeGreaterThan(0);
    const before = f.actual.Equipment;
    s.expenses.push({ id: 'e', category: 'Equipment', amount: 1000, date: '2026-11-10', vendor: 'v', receipt: 'Received' });
    expect(financeMonth(s, '2026-11', TODAY).actual.Equipment).toBe(before + 1000);
  });
});

describe('misc', () => {
  it('scores KPIs so higher is always better', () => {
    expect(kpiScore(11.5, { name: '100m', unit: 's', min: 11.5, max: 17, lowerIsBetter: true })).toBe(100);
    expect(kpiScore(17, { name: '100m', unit: 's', min: 11.5, max: 17, lowerIsBetter: true })).toBe(0);
    const k = { name: 'k', unit: '', min: 0, max: 100 };
    expect(kpiValue('s_1', k)).toBe(kpiValue('s_1', k)); // deterministic
  });
  it('month and id helpers', () => {
    expect(addMonths('2026-11', 2)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(nextId('s', ['s_1', 's_12', 's_3'])).toBe('s_13');
  });
});
