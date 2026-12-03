// SINGLE DATA SEAM: src/lib/api.ts (Constraint 7)
// All UI components query and mutate through these typed async functions.
// Swapping to a real backend in the future only requires editing this file.

import { store, AcademyState, TaskItem, AnnouncementItem, ActivityItem, IntegrationStatus } from '@/lib/store';
import { Student, Coach, Parent, Batch, FeeInvoice, AttendanceRecord, Sport, Ground, EquipmentItem, Expense, ExpenseCategory, ReceiptStatus, BudgetCategory, AcademySettings, BillingCycle, CoachDayStatus, PaymentMethod } from '@/lib/types';
import { addDays, batchOfStudent, clash, findCoachConflict, findGroundConflict, lateFeeFor, localISO, monthKey, nextId, seatsUsed, timeRange, toMin, totalPayable, weekdayOf, available, MARK_TO_STATUS, type Mark } from '@/lib/academy';

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
const act = (action: string, details: string, type: ActivityItem['type']): ActivityItem => ({
  id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  timestamp: 'Just now',
  userName: 'Rajesh Kumar',
  userRole: 'admin',
  action,
  details,
  type,
});
/** Coach.batches mirrors Batch.coachId; recompute after any batch/coach assignment change. */
const syncCoachBatches = (s: AcademyState): AcademyState => ({
  ...s,
  coaches: s.coaches.map(c => ({ ...c, batches: s.batches.filter(b => b.coachId === c.id).map(b => b.id) })),
});
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export const api = {
  // Query Methods
  async getStudents(): Promise<Student[]> {
    return store.getSnapshot().students;
  },

  async getStudent(id: string): Promise<Student | undefined> {
    return store.getSnapshot().students.find(s => s.id === id);
  },

  async getCoaches(): Promise<Coach[]> {
    return store.getSnapshot().coaches;
  },

  async getParents(): Promise<Parent[]> {
    return store.getSnapshot().parents;
  },

  async getBatches(): Promise<Batch[]> {
    return store.getSnapshot().batches;
  },

  async getInvoices(): Promise<FeeInvoice[]> {
    return store.getSnapshot().invoices;
  },

  async getAttendance(): Promise<AttendanceRecord[]> {
    return store.getSnapshot().attendance;
  },

  async getTasks(): Promise<TaskItem[]> {
    return store.getSnapshot().tasks;
  },

  async getAnnouncements(): Promise<AnnouncementItem[]> {
    return store.getSnapshot().announcements;
  },

  async getActivityLog(): Promise<ActivityItem[]> {
    return store.getSnapshot().activities;
  },

  async getIntegrations(): Promise<IntegrationStatus[]> {
    return store.getSnapshot().integrations;
  },

  async getDashboardMetrics() {
    const s = store.getSnapshot();
    const activeStudents = s.students.filter(st => st.status === 'active').length;
    const openInvoices = s.invoices.filter(i => i.status === 'pending' || i.status === 'overdue');
    const overdueInvoices = s.invoices.filter(i => i.status === 'overdue');
    const waitingReview = s.tasks.filter(t => t.status === 'pending').length;

    return {
      activeStudents, // 95
      openInvoicesCount: openInvoices.length, // 23
      overdueInvoicesCount: overdueInvoices.length, // 12
      openInvoicesValue: openInvoices.reduce((sum, inv) => sum + inv.amount, 0), // 34500
      waitingForReview: waitingReview, // 5
      enquiriesCount: s.enquiriesCount, // 12
      enquiriesTodayCount: s.enquiriesTodayCount, // 5
      parentQueriesCount: 8,
      urgentQueriesCount: 2,
      attendanceTodayRate: 87,
      deviceUptime: s.deviceUptime // 99.5
    };
  },

  // Mutation Methods (Writes to state + appends to Activity Log)
  async recordPayment(invoiceId: string, method: PaymentMethod, refNo?: string): Promise<FeeInvoice> {
    let updatedInv: FeeInvoice | null = null;
    store.mutate(prev => {
      const inv = prev.invoices.find(i => i.id === invoiceId);
      if (!inv || inv.status === 'paid') return prev;
      const today = localISO();
      const lateFee = lateFeeFor(inv, prev.settings.fees, today);
      updatedInv = {
        ...inv,
        status: 'paid',
        paidDate: today,
        paymentMethod: method,
        transactionId: refNo || `TXN_${Date.now()}`,
        ...(lateFee ? { lateFee } : {}),
      };
      const student = prev.students.find(s => s.id === inv.studentId);
      return {
        ...prev,
        invoices: prev.invoices.map(i => (i.id === invoiceId ? updatedInv! : i)),
        activities: [act('Payment Recorded', `Recorded ${inr(inv.amount + lateFee)} via ${method} for ${student?.name ?? 'Cadet'}`, 'payment'), ...prev.activities],
      };
    });
    return updatedInv!;
  },

  async sendReminder(parentId: string): Promise<boolean> {
    const parent = store.getSnapshot().parents.find(p => p.id === parentId);
    store.mutate(prev => ({
      ...prev,
      activities: [
        {
          id: `act_${Date.now()}`,
          timestamp: 'Just now',
          userName: 'Rajesh Kumar',
          userRole: 'admin',
          action: 'Fee Reminder Sent',
          details: `WhatsApp fee reminder dispatched to ${parent?.name || 'Parent'} (${parent?.phone})`,
          type: 'payment'
        },
        ...prev.activities
      ]
    }));
    return true;
  },

  async markAttendance(batchId: string, records: { studentId: string; status: 'present' | 'absent' | 'late' }[]): Promise<boolean> {
    store.mutate(prev => {
      const today = new Date().toISOString().split('T')[0];
      const newAttendance = [...prev.attendance];

      records.forEach(r => {
        const existingIdx = newAttendance.findIndex(a => a.studentId === r.studentId && a.date === today);
        if (existingIdx !== -1) {
          newAttendance[existingIdx] = { ...newAttendance[existingIdx], status: r.status };
        } else {
          newAttendance.push({
            id: `att_${Date.now()}_${r.studentId}`,
            studentId: r.studentId,
            batchId,
            date: today,
            status: r.status,
            checkInTime: r.status === 'present' ? '06:15 AM' : null,
            checkOutTime: r.status === 'present' ? '07:30 AM' : null
          });
        }
      });

      return {
        ...prev,
        attendance: newAttendance,
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Subedar Gurpreet Singh',
            userRole: 'coach',
            action: 'Attendance Marked',
            details: `Marked attendance for ${records.length} students in batch ${batchId}`,
            type: 'attendance'
          },
          ...prev.activities
        ]
      };
    });
    return true;
  },

  async addStudent(studentData: Omit<Student, 'id' | 'attendanceRate'>): Promise<Student> {
    let newStudent: Student | null = null;
    store.mutate(prev => {
      newStudent = {
        ...studentData,
        id: `s_${prev.students.length + 1}`,
        attendanceRate: 100
      };
      return {
        ...prev,
        students: [newStudent, ...prev.students],
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Rajesh Kumar',
            userRole: 'admin',
            action: 'Student Enrolled',
            details: `Enrolled ${newStudent.name} into ${newStudent.sport} (${newStudent.batch})`,
            type: 'admission'
          },
          ...prev.activities
        ]
      };
    });
    return newStudent!;
  },

  async approveTask(taskId: string): Promise<boolean> {
    store.mutate(prev => {
      const task = prev.tasks.find(t => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status: 'approved' as const } : t),
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Rajesh Kumar',
            userRole: 'admin',
            action: 'Task Approved',
            details: `Approved: ${task?.title} for ${task?.applicantOrStudent}`,
            type: 'task'
          },
          ...prev.activities
        ]
      };
    });
    return true;
  },

  async rejectTask(taskId: string): Promise<boolean> {
    store.mutate(prev => {
      const task = prev.tasks.find(t => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status: 'rejected' as const } : t),
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Rajesh Kumar',
            userRole: 'admin',
            action: 'Task Rejected',
            details: `Rejected: ${task?.title} for ${task?.applicantOrStudent}`,
            type: 'task'
          },
          ...prev.activities
        ]
      };
    });
    return true;
  },

  async publishAnnouncement(data: Omit<AnnouncementItem, 'id' | 'createdAt' | 'status'>): Promise<AnnouncementItem> {
    let newAnn: AnnouncementItem | null = null;
    store.mutate(prev => {
      newAnn = {
        ...data,
        id: `ann_${Date.now()}`,
        createdAt: localISO(),
        status: 'published'
      };
      return {
        ...prev,
        announcements: [newAnn, ...prev.announcements],
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Rajesh Kumar',
            userRole: 'admin',
            action: 'Announcement Published',
            details: `Published "${newAnn.titleEn}" via ${newAnn.channel}`,
            type: 'announcement'
          },
          ...prev.activities
        ]
      };
    });
    return newAnn!;
  },

  async toggleIntegration(integrationId: string): Promise<boolean> {
    store.mutate(prev => {
      const intItem = prev.integrations.find(i => i.id === integrationId);
      const nextEnabled = !intItem?.enabled;
      return {
        ...prev,
        integrations: prev.integrations.map(i => i.id === integrationId ? {
          ...i,
          enabled: nextEnabled,
          status: nextEnabled ? 'connected' : 'disconnected',
          lastSync: nextEnabled ? 'Just now' : i.lastSync
        } : i),
        activities: [
          {
            id: `act_${Date.now()}`,
            timestamp: 'Just now',
            userName: 'Rajesh Kumar',
            userRole: 'admin',
            action: 'Integration Toggled',
            details: `${intItem?.name} status changed to ${nextEnabled ? 'Active' : 'Disabled'}`,
            type: 'integration'
          },
          ...prev.activities
        ]
      };
    });
    return true;
  },

  async payParentFee(invoiceId: string, upiId: string): Promise<boolean> {
    await this.recordPayment(invoiceId, 'UPI', `UPI_${Date.now()}_${upiId.slice(0, 4)}`);
    return true;
  },

  async submitEnquiry(enquiry: { name: string; phone: string; sport: string; childAge: number; message?: string }): Promise<boolean> {
    store.mutate(prev => ({
      ...prev,
      enquiriesCount: prev.enquiriesCount + 1,
      enquiriesTodayCount: prev.enquiriesTodayCount + 1,
      activities: [
        {
          id: `act_${Date.now()}`,
          timestamp: 'Just now',
          userName: enquiry.name,
          userRole: 'parent',
          action: 'New Admission Enquiry',
          details: `Enquiry received for ${enquiry.sport} (Age: ${enquiry.childAge}, Phone: ${enquiry.phone})`,
          type: 'admission'
        },
        ...prev.activities
      ]
    }));
    return true;
  },


  // ---------------------------------------------------------------- Sports, grounds, batches
  async addSport(input: Omit<Sport, 'id'>): Promise<Result<Sport>> {
    const name = input.name.trim();
    if (!name) return fail('Sport name is required.');
    if (!input.ageGroups.length) return fail('Pick at least one age category.');
    if (!input.kpis.length) return fail('Add at least one performance KPI.');
    if (store.getSnapshot().sports.some(s => s.name.toLowerCase() === name.toLowerCase())) return fail(`"${name}" already exists.`);
    let sport!: Sport;
    store.mutate(prev => {
      sport = { ...input, name, id: nextId('sp', prev.sports.map(x => x.id)) };
      return { ...prev, sports: [...prev.sports, sport], activities: [act('Sport Added', `Added sport ${name}`, 'task'), ...prev.activities] };
    });
    return { ok: true, data: sport };
  },

  async addGround(input: Omit<Ground, 'id'>): Promise<Result<Ground>> {
    const name = input.name.trim();
    if (!name) return fail('Ground name is required.');
    if (store.getSnapshot().grounds.some(g => g.name.toLowerCase() === name.toLowerCase())) return fail(`"${name}" already exists.`);
    let ground!: Ground;
    store.mutate(prev => {
      ground = { ...input, name, id: nextId('g', prev.grounds.map(x => x.id)) };
      return { ...prev, grounds: [...prev.grounds, ground] };
    });
    return { ok: true, data: ground };
  },

  /** Create (no id) or update a batch. Rejects ground/coach double-booking and capacity below current seats. */
  async saveBatch(input: Omit<Batch, 'time' | 'current' | 'id'> & { id?: string }): Promise<Result<Batch>> {
    const prev = store.getSnapshot();
    const name = input.name.trim();
    if (!name) return fail('Batch name is required.');
    if (!input.sport || !prev.sports.some(s => s.name === input.sport)) return fail('Choose a sport.');
    if (!input.days?.length) return fail('Pick at least one training day.');
    if (!input.start || !input.end || toMin(input.start) >= toMin(input.end)) return fail('End time must be after start time.');
    if (!(input.capacity > 0)) return fail('Seat capacity must be at least 1.');
    if (prev.batches.some(b => b.id !== input.id && b.name.toLowerCase() === name.toLowerCase())) return fail(`A batch named "${name}" already exists.`);
    const existing = prev.batches.find(b => b.id === input.id);
    if (existing && input.capacity < seatsUsed(prev, existing)) return fail(`${seatsUsed(prev, existing)} students are enrolled; capacity cannot go below that.`);
    const g = findGroundConflict(prev.batches, input);
    if (g) {
      const ground = prev.grounds.find(x => x.id === input.groundId)?.name ?? 'Ground';
      return fail(`${ground} is already booked by "${g.name}" (${g.days?.join(', ')} ${timeRange(g)}).`);
    }
    const c = findCoachConflict(prev.batches, input);
    if (c) return fail(`Coach is already teaching "${c.name}" (${c.days?.join(', ')} ${timeRange(c)}) at that time.`);
    let batch!: Batch;
    store.mutate(p => {
      batch = { ...input, name, id: input.id ?? nextId('b', p.batches.map(x => x.id)), time: `${input.start} - ${input.end}`, current: existing?.current ?? 0 };
      const batches = existing ? p.batches.map(b => (b.id === batch.id ? batch : b)) : [...p.batches, batch];
      const students = existing && existing.name !== name ? p.students.map(s => (s.batchId === batch.id ? { ...s, batch: name } : s)) : p.students;
      return syncCoachBatches({ ...p, batches, students, activities: [act(existing ? 'Batch Updated' : 'Batch Created', `${name} (${batch.time})`, 'task'), ...p.activities] });
    });
    return { ok: true, data: batch };
  },

  async deleteBatch(id: string): Promise<Result> {
    const prev = store.getSnapshot();
    const b = prev.batches.find(x => x.id === id);
    if (!b) return fail('Batch not found.');
    const used = seatsUsed(prev, b);
    if (used) return fail(`${used} students are enrolled in ${b.name}. Move them first.`);
    store.mutate(p => syncCoachBatches({ ...p, batches: p.batches.filter(x => x.id !== id), activities: [act('Batch Removed', b.name, 'task'), ...p.activities] }));
    return { ok: true, data: undefined };
  },

  // ---------------------------------------------------------------- Equipment
  async addEquipment(input: { name: string; sport: string; total: number; minStock: number }): Promise<Result<EquipmentItem>> {
    const name = input.name.trim();
    if (!name) return fail('Item name is required.');
    if (!(input.total >= 0) || !(input.minStock >= 0)) return fail('Stock numbers cannot be negative.');
    let item!: EquipmentItem;
    store.mutate(p => {
      item = { id: nextId('eq', p.equipment.map(e => e.id)), name, sport: input.sport, total: input.total, issued: 0, minStock: input.minStock };
      return { ...p, equipment: [...p.equipment, item] };
    });
    return { ok: true, data: item };
  },

  async issueEquipment(input: { itemId: string; qty: number; toType: 'Coach' | 'Batch'; toId: string }): Promise<Result> {
    const item = store.getSnapshot().equipment.find(e => e.id === input.itemId);
    if (!item) return fail('Item not found.');
    if (!input.toId) return fail(`Choose a ${input.toType.toLowerCase()}.`);
    if (!(input.qty > 0)) return fail('Quantity must be at least 1.');
    if (input.qty > available(item)) return fail(`Only ${available(item)} available.`);
    store.mutate(p => ({
      ...p,
      equipment: p.equipment.map(e => (e.id === item.id ? { ...e, issued: e.issued + input.qty } : e)),
      equipmentIssues: [{ id: `iss_${Date.now()}`, ...input, date: localISO(), returned: false }, ...p.equipmentIssues],
      activities: [act('Equipment Issued', `${input.qty} × ${item.name} issued to ${input.toType.toLowerCase()}`, 'task'), ...p.activities],
    }));
    return { ok: true, data: undefined };
  },

  async returnIssue(issueId: string): Promise<Result> {
    const issue = store.getSnapshot().equipmentIssues.find(i => i.id === issueId);
    if (!issue || issue.returned) return fail('Nothing to return.');
    store.mutate(p => ({
      ...p,
      equipmentIssues: p.equipmentIssues.map(i => (i.id === issueId ? { ...i, returned: true } : i)),
      equipment: p.equipment.map(e => (e.id === issue.itemId ? { ...e, issued: Math.max(0, e.issued - issue.qty) } : e)),
    }));
    return { ok: true, data: undefined };
  },

  /** Adds stock; a restock with a cost is also posted to the expense ledger. */
  async restockEquipment(input: { itemId: string; qty: number; cost?: number; vendor?: string }): Promise<Result> {
    const item = store.getSnapshot().equipment.find(e => e.id === input.itemId);
    if (!item) return fail('Item not found.');
    if (!(input.qty > 0)) return fail('Quantity must be at least 1.');
    store.mutate(p => ({
      ...p,
      equipment: p.equipment.map(e => (e.id === item.id ? { ...e, total: e.total + input.qty } : e)),
      expenses: input.cost && input.cost > 0
        ? [{ id: nextId('exp', p.expenses.map(x => x.id)), category: 'Equipment' as const, amount: input.cost, date: localISO(), vendor: input.vendor?.trim() || `Restock: ${item.name}`, receipt: 'Pending' as const }, ...p.expenses]
        : p.expenses,
      activities: [act('Equipment Restocked', `+${input.qty} ${item.name}`, 'task'), ...p.activities],
    }));
    return { ok: true, data: undefined };
  },

  // ---------------------------------------------------------------- Finance
  async logExpense(input: { category: ExpenseCategory; amount: number; date: string; vendor: string; receipt: ReceiptStatus }): Promise<Result<Expense>> {
    if (!(input.amount > 0)) return fail('Enter an amount greater than ₹0.');
    if (!input.date) return fail('Pick a date.');
    if (!input.vendor.trim()) return fail('Add a vendor or note.');
    let exp!: Expense;
    store.mutate(p => {
      exp = { ...input, vendor: input.vendor.trim(), id: nextId('exp', p.expenses.map(x => x.id)) };
      return { ...p, expenses: [exp, ...p.expenses], activities: [act('Expense Logged', `${inr(exp.amount)} - ${exp.category} (${exp.vendor})`, 'task'), ...p.activities] };
    });
    return { ok: true, data: exp };
  },

  async setReceipt(expenseId: string, receipt: ReceiptStatus): Promise<void> {
    store.mutate(p => ({ ...p, expenses: p.expenses.map(e => (e.id === expenseId ? { ...e, receipt } : e)) }));
  },

  async setBudgets(budgets: Record<BudgetCategory, number>): Promise<void> {
    store.mutate(p => ({ ...p, settings: { ...p.settings, budgets } }));
  },

  // ---------------------------------------------------------------- Students
  async registerStudent(input: {
    name: string; dob: string; gender: 'Male' | 'Female' | 'Other'; phone: string; parentName: string;
    emergencyContact: string; medicalNotes: string; sport: string; batchId: string; ageGroup: string;
    billingCycle: BillingCycle; baseFee: number; admissionFee: number; discountPct: number;
  }): Promise<Result<{ student: Student; invoice: FeeInvoice }>> {
    const prev = store.getSnapshot();
    const today = localISO();
    const batch = prev.batches.find(b => b.id === input.batchId);
    if (!input.name.trim()) return fail('Student name is required.');
    if (!input.dob || input.dob > today) return fail('Enter a valid date of birth.');
    if (input.phone.replace(/\D/g, '').length < 10) return fail('Enter a 10-digit phone number.');
    if (!input.parentName.trim()) return fail('Parent / guardian name is required.');
    if (!batch || batch.sport !== input.sport) return fail('Choose a batch for the selected sport.');
    if (seatsUsed(prev, batch) >= batch.capacity) return fail(`${batch.name} is full.`);
    if (!(input.baseFee > 0)) return fail('Base fee must be greater than ₹0.');
    const phone = input.phone.trim();
    let result!: { student: Student; invoice: FeeInvoice };
    store.mutate(p => {
      let parent = p.parents.find(x => x.phone === phone);
      const parents = parent ? p.parents : [...p.parents, (parent = { id: nextId('p', p.parents.map(x => x.id)), name: input.parentName.trim(), email: '', phone, childrenIds: [], language: 'en', whatsappOptIn: true })];
      const id = nextId('s', p.students.map(x => x.id));
      const pay = totalPayable({ base: input.baseFee, cycle: input.billingCycle, admission: input.admissionFee, discountPct: input.discountPct });
      const student: Student = {
        id, name: input.name.trim(), email: `student.${id.replace(/\D/g, '')}@armysports.in`, phone, sport: input.sport,
        batch: batch.name, batchId: batch.id, joinDate: today, monthlyFee: input.baseFee, status: 'active', parentId: parent!.id,
        attendanceRate: 100, dob: input.dob, gender: input.gender, ageGroup: input.ageGroup, parentName: parent!.name,
        emergencyContact: input.emergencyContact.trim(), medicalNotes: input.medicalNotes.trim(), billingCycle: input.billingCycle,
        admissionFee: input.admissionFee, discountPct: input.discountPct,
      };
      const invoice: FeeInvoice = {
        id: `INV-${Math.max(1000, ...p.invoices.map(i => Number(i.id.replace(/\D/g, '')) || 0)) + 1}`,
        studentId: id, month: monthKey(today), amount: pay.total, status: 'pending', dueDate: addDays(today, 7),
        paidDate: null, paymentMethod: null, transactionId: null,
        note: `${input.billingCycle} fee + admission/kit${pay.discount ? ` (after ${inr(pay.discount)} discount)` : ''}`,
      };
      result = { student, invoice };
      return {
        ...p,
        parents: parents.map(x => (x.id === parent!.id ? { ...x, childrenIds: [...x.childrenIds, id] } : x)),
        students: [student, ...p.students],
        invoices: [invoice, ...p.invoices],
        activities: [act('Student Enrolled', `Enrolled ${student.name} into ${batch.name}; invoice ${invoice.id} for ${inr(invoice.amount)}`, 'admission'), ...p.activities],
      };
    });
    return { ok: true, data: result };
  },

  async setStudentStatus(id: string, status: Student['status']): Promise<void> {
    store.mutate(p => ({ ...p, students: p.students.map(s => (s.id === id ? { ...s, status } : s)) }));
  },

  /** Override attendance for one or many students on a date (admin override of derived/coach-marked status). */
  async setAttendance(entries: { studentId: string; date: string; mark: Mark }[]): Promise<void> {
    store.mutate(p => {
      const attendance = [...p.attendance];
      for (const e of entries) {
        const st = p.students.find(s => s.id === e.studentId);
        if (!st) continue;
        const status = MARK_TO_STATUS[e.mark];
        const i = attendance.findIndex(a => a.studentId === e.studentId && a.date === e.date);
        const rec: AttendanceRecord = {
          id: i >= 0 ? attendance[i].id : `att_${e.studentId}_${e.date}`,
          studentId: e.studentId, batchId: batchOfStudent(p, st)?.id ?? '', date: e.date, status,
          checkInTime: e.mark === 'A' ? null : '06:00 AM', checkOutTime: null,
        };
        if (i >= 0) attendance[i] = rec; else attendance.push(rec);
      }
      return { ...p, attendance };
    });
  },

  async reviewLeave(id: string, decision: 'approved' | 'rejected'): Promise<void> {
    store.mutate(p => {
      const lv = p.leaveRequests.find(l => l.id === id);
      if (!lv) return p;
      const attendance = [...p.attendance];
      const st = p.students.find(s => s.id === lv.studentId);
      if (decision === 'approved' && st) {
        const batch = batchOfStudent(p, st);
        for (let d = lv.from, n = 0; d <= lv.to && n < 31; d = addDays(d, 1), n++) {
          if (!batch?.days?.includes(weekdayOf(d))) continue;
          const i = attendance.findIndex(a => a.studentId === st.id && a.date === d);
          const rec: AttendanceRecord = { id: `att_${st.id}_${d}`, studentId: st.id, batchId: batch.id, date: d, status: 'absent', checkInTime: null, checkOutTime: null, note: 'Approved leave' };
          if (i >= 0) attendance[i] = rec; else attendance.push(rec);
        }
      }
      return {
        ...p,
        attendance,
        leaveRequests: p.leaveRequests.map(l => (l.id === id ? { ...l, status: decision } : l)),
        activities: [act(decision === 'approved' ? 'Leave Approved' : 'Leave Rejected', `${st?.name ?? 'Student'}: ${lv.from} to ${lv.to}`, 'attendance'), ...p.activities],
      };
    });
  },

  // ---------------------------------------------------------------- Coaches & payroll
  /** Create (no id) or update a coach; assigned batches move over from other coaches, subject to time clashes. */
  async saveCoach(input: { id?: string; name: string; sport: string; certifications: string; phone: string; monthlySalary: number; batchIds: string[] }): Promise<Result<Coach>> {
    const prev = store.getSnapshot();
    if (!input.name.trim()) return fail('Coach name is required.');
    if (!input.sport) return fail('Choose a specialization sport.');
    if (input.phone.replace(/\D/g, '').length < 10) return fail('Enter a 10-digit phone number.');
    if (!(input.monthlySalary > 0)) return fail('Monthly base salary must be greater than ₹0.');
    const mine = prev.batches.filter(b => input.batchIds.includes(b.id));
    for (let i = 0; i < mine.length; i++) {
      for (let j = i + 1; j < mine.length; j++) {
        if (clash(mine[i], mine[j])) return fail(`"${mine[i].name}" and "${mine[j].name}" overlap, so one coach cannot take both.`);
      }
    }
    let coach!: Coach;
    store.mutate(p => {
      const id = input.id ?? nextId('c', p.coaches.map(x => x.id));
      const old = p.coaches.find(c => c.id === id);
      coach = {
        id, name: input.name.trim(), email: old?.email ?? `coach.${input.name.trim().split(' ').pop()?.toLowerCase()}@armysports.in`,
        phone: input.phone.trim(), sports: [input.sport], batches: [], salaryPerDay: Math.round(input.monthlySalary / 26),
        monthlySalary: input.monthlySalary, attendanceRate: old?.attendanceRate ?? 100, status: old?.status ?? 'active', certifications: input.certifications.trim(),
      };
      const coaches = old ? p.coaches.map(c => (c.id === id ? coach : c)) : [...p.coaches, coach];
      const batches = p.batches.map(b => (input.batchIds.includes(b.id) ? { ...b, coachId: id } : b.coachId === id ? { ...b, coachId: '' } : b));
      return syncCoachBatches({ ...p, coaches, batches, activities: [act(old ? 'Coach Updated' : 'Coach Invited', `${coach.name} - ${input.sport}`, 'task'), ...p.activities] });
    });
    return { ok: true, data: coach };
  },

  async setCoachAttendance(coachId: string, date: string, status: CoachDayStatus, substituteId?: string): Promise<Result> {
    if (status === 'present' && substituteId) substituteId = undefined;
    if (substituteId === coachId) return fail('A coach cannot substitute for themselves.');
    store.mutate(p => {
      const rec = { id: `ca_${coachId}_${date}`, coachId, date, status, ...(substituteId ? { substituteId } : {}) };
      const i = p.coachAttendance.findIndex(a => a.coachId === coachId && a.date === date);
      const coachAttendance = [...p.coachAttendance];
      if (i >= 0) coachAttendance[i] = rec; else coachAttendance.push(rec);
      const name = p.coaches.find(c => c.id === coachId)?.name ?? 'Coach';
      const sub = substituteId ? ` (substitute: ${p.coaches.find(c => c.id === substituteId)?.name})` : '';
      return { ...p, coachAttendance, activities: [act('Coach Attendance', `${name} marked ${status}${sub} on ${date}`, 'attendance'), ...p.activities] };
    });
    return { ok: true, data: undefined };
  },

  async updatePayroll(coachId: string, month: string, patch: { bonus?: number; extraDeduction?: number }): Promise<void> {
    store.mutate(p => {
      const old = p.payroll.find(x => x.coachId === coachId && x.month === month);
      if (old?.status === 'paid') return p;
      const entry = { id: old?.id ?? `pay_${month}_${coachId}`, coachId, month, bonus: 0, extraDeduction: 0, status: 'pending' as const, ...old, ...patch };
      return { ...p, payroll: old ? p.payroll.map(x => (x === old ? entry : x)) : [...p.payroll, entry] };
    });
  },

  async markPayrollPaid(coachId: string, month: string, net: number): Promise<Result<string>> {
    const prev = store.getSnapshot();
    const coach = prev.coaches.find(c => c.id === coachId);
    if (!coach) return fail('Coach not found.');
    const old = prev.payroll.find(x => x.coachId === coachId && x.month === month);
    if (old?.status === 'paid') return fail('Already paid.');
    const slipNo = `SLIP-${month.replace('-', '')}-${coachId.replace(/\D/g, '').padStart(2, '0')}`;
    store.mutate(p => {
      const entry = { id: old?.id ?? `pay_${month}_${coachId}`, coachId, month, bonus: 0, extraDeduction: 0, ...old, status: 'paid' as const, paidDate: localISO(), slipNo, netPaid: net };
      return {
        ...p,
        payroll: old ? p.payroll.map(x => (x === old ? entry : x)) : [...p.payroll, entry],
        activities: [act('Salary Paid', `${inr(net)} to ${coach.name} for ${month}`, 'payment'), ...p.activities],
      };
    });
    return { ok: true, data: slipNo };
  },

  // ---------------------------------------------------------------- Settings
  async updateSettings(updater: (s: AcademySettings) => AcademySettings): Promise<void> {
    store.mutate(p => ({ ...p, settings: updater(p.settings) }));
  },

  async resetDemoData(): Promise<void> {
    store.reset();
  }
};

