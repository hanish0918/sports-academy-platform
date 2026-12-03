// SAMPLE: Mock Store for Army Sports Academy
// Deterministic seed with mulberry32 (Constraint 8). Dates are relative to the "now" passed in,
// so the demo always has a current month of data.
// Single data seam managed by src/lib/api.ts (Constraint 7)

import type {
  Student, Coach, Parent, Batch, FeeInvoice, AttendanceRecord, Sport, Ground, EquipmentItem,
  EquipmentIssue, Expense, CoachAttendanceRecord, LeaveRequest, PayrollEntry, AcademySettings,
  PaymentMethod,
} from '@/lib/types';
import { ANCHOR_ISO, addDays, addMonths, dayStatus, daysInMonth, localISO, monthKey, parseISO } from '@/lib/academy';

export interface TaskItem {
  id: string;
  category: 'Admissions' | 'Leave requests' | 'Follow-ups';
  title: string;
  applicantOrStudent: string;
  sport: string;
  date: string;
  dueDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'done';
}

export type AnnouncementPriority = 'General' | 'Rain Alert' | 'Holiday' | 'Tournament';

export interface AnnouncementItem {
  id: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  audience: 'all' | 'sport' | 'coaches' | 'parents' | 'students';
  channel: 'all' | 'whatsapp' | 'in-app';
  createdAt: string;
  status: 'published' | 'scheduled' | 'draft';
  sport?: string; // when audience === 'sport'
  priority?: AnnouncementPriority;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  userName: string;
  userRole: 'admin' | 'coach' | 'parent';
  action: string;
  details: string;
  type: 'payment' | 'attendance' | 'admission' | 'task' | 'announcement' | 'integration';
}

export interface IntegrationStatus {
  id: string;
  name: string;
  category: 'Communication' | 'Payment Gateway' | 'Biometrics';
  status: 'connected' | 'disconnected' | 'syncing';
  lastSync: string;
  enabled: boolean;
  details: string;
}

export interface AcademyState {
  students: Student[];
  coaches: Coach[];
  parents: Parent[];
  batches: Batch[];
  invoices: FeeInvoice[];
  attendance: AttendanceRecord[]; // admin/coach overrides + seeded history; the rest is derived (see academy.dayStatus)
  tasks: TaskItem[];
  announcements: AnnouncementItem[];
  activities: ActivityItem[];
  integrations: IntegrationStatus[];
  deviceUptime: number;
  enquiriesCount: number;
  enquiriesTodayCount: number;
  // academy expansion
  sports: Sport[];
  grounds: Ground[];
  equipment: EquipmentItem[];
  equipmentIssues: EquipmentIssue[];
  expenses: Expense[];
  coachAttendance: CoachAttendanceRecord[];
  leaveRequests: LeaveRequest[];
  payroll: PayrollEntry[];
  settings: AcademySettings;
}

function mulberry32(seed: number) {
  let s = seed;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MALE = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Dhruv', 'Kabir', 'Rudra', 'Rohan', 'Karan', 'Vikram', 'Rahul', 'Ankit', 'Manish'];
const FEMALE = ['Ananya', 'Diya', 'Gauri', 'Aadhya', 'Pari', 'Saanvi', 'Anushka', 'Fatima', 'Zoya', 'Meera', 'Neha', 'Pooja', 'Priya', 'Kavita', 'Simran'];
const PARENT_FIRST = ['Sunil', 'Rajesh', 'Deepak', 'Suresh', 'Harpreet', 'Jaspreet', 'Manish', 'Priya', 'Kavita', 'Neha', 'Pooja', 'Simran', 'Ankit', 'Rahul'];
const LAST_NAMES = ['Sharma', 'Verma', 'Singh', 'Kumar', 'Gupta', 'Patel', 'Yadav', 'Reddy', 'Chauhan', 'Mishra', 'Kaur', 'Khan', 'Joshi', 'Mehta', 'Nair', 'Bhatia', 'Deshmukh', 'Das', 'Sen', 'Rao'];

export const SPORT_PRESETS: Sport[] = [
  {
    id: 'sp_1', name: 'Athletics', color: '#F59E0B', icon: 'running',
    ageGroups: ['U-10', 'U-14', 'U-19', 'Open'],
    feeTiers: { 'U-10': 1200, 'U-14': 1500, 'U-19': 1800, Open: 2000 },
    kpis: [
      { name: '100m Split', unit: 's', min: 11.5, max: 17, lowerIsBetter: true },
      { name: '400m Split', unit: 's', min: 52, max: 90, lowerIsBetter: true },
      { name: 'Endurance', unit: '/100', min: 40, max: 98 },
    ],
  },
  {
    id: 'sp_2', name: 'Cricket', color: '#2F6FDE', icon: 'target',
    ageGroups: ['U-14', 'U-19', 'Open'],
    feeTiers: { 'U-14': 2000, 'U-19': 2400, Open: 2800 },
    kpis: [
      { name: 'Batting SR', unit: '', min: 60, max: 150 },
      { name: 'Bowling Speed', unit: 'km/h', min: 60, max: 135 },
      { name: 'Fielding', unit: '/10', min: 4, max: 9.8 },
    ],
  },
  {
    id: 'sp_3', name: 'Football', color: '#22C55E', icon: 'trophy',
    ageGroups: ['U-10', 'U-14', 'U-19', 'Open'],
    feeTiers: { 'U-10': 1500, 'U-14': 1800, 'U-19': 2200, Open: 2400 },
    kpis: [
      { name: 'Sprint Speed', unit: 'km/h', min: 18, max: 32 },
      { name: 'Passing', unit: '%', min: 50, max: 95 },
      { name: 'Stamina', unit: '/100', min: 45, max: 98 },
    ],
  },
];

const GROUNDS: Ground[] = [
  { id: 'g_1', name: 'Athletics Track', type: 'Track' },
  { id: 'g_2', name: 'Cricket Nets A', type: 'Net' },
  { id: 'g_3', name: 'Cricket Nets B', type: 'Net' },
  { id: 'g_4', name: 'Football Turf 1', type: 'Turf' },
  { id: 'g_5', name: 'Football Turf 2', type: 'Turf' },
];

const MWF = ['Mon', 'Wed', 'Fri'];
const TTS = ['Tue', 'Thu', 'Sat'];
// [sport, age group, suffix, days, start, end, ground, coach, capacity]
const BATCH_PLAN: [string, string, string, string[], string, string, string, string, number][] = [
  ['Athletics', 'U-14', 'Morning', MWF, '06:00', '07:30', 'g_1', 'c_1', 16],
  ['Athletics', 'U-19', 'Evening', MWF, '17:00', '18:30', 'g_1', 'c_1', 14],
  ['Athletics', 'Open', 'Weekend', ['Sat', 'Sun'], '06:30', '08:30', 'g_1', 'c_2', 12],
  ['Cricket', 'U-14', 'Morning', TTS, '06:00', '08:00', 'g_2', 'c_3', 16],
  ['Cricket', 'U-19', 'Evening', MWF, '16:30', '18:30', 'g_2', 'c_3', 16],
  ['Cricket', 'Open', 'Nets', TTS, '16:30', '18:30', 'g_3', 'c_4', 10],
  ['Football', 'U-10', 'Morning', MWF, '06:30', '08:00', 'g_4', 'c_5', 16],
  ['Football', 'U-14', 'Evening', MWF, '16:30', '18:00', 'g_4', 'c_5', 16],
  ['Football', 'U-19', 'Evening', TTS, '16:30', '18:30', 'g_5', 'c_6', 14],
];

const COACH_PLAN: [string, string, string, number][] = [
  ['Major Vikram Rathore', 'Athletics', 'NIS Level 2, IAAF Level 1', 18000],
  ['Subedar Gurpreet Singh', 'Athletics', 'NIS Certified, First Aid', 16000],
  ['Capt. Ananya Deshmukh', 'Cricket', 'BCCI Level 2', 20000],
  ['Havildar Rajesh Pawar', 'Cricket', 'BCCI Level 1', 17000],
  ['Kavita Nair', 'Football', 'AFC C Licence', 15000],
  ['Sunil Chhetri Jr.', 'Football', 'AIFF D Licence', 14000],
];

export function defaultSettings(): AcademySettings {
  return {
    profile: {
      name: 'Army Sports Academy',
      address: 'Cantonment Sports Complex, Parade Road',
      gstin: '36ABCDE1234F1Z5',
      phone: '+91 98765 00000',
      logo: null,
    },
    permissions: {
      Owner: { 'Finance & budget': true, 'Student records': true, 'Mark attendance': true, 'Manage coaches': true, 'View own fees & stats': true, 'Send announcements': true },
      Coach: { 'Finance & budget': false, 'Student records': true, 'Mark attendance': true, 'Manage coaches': false, 'View own fees & stats': false, 'Send announcements': false },
      'Student portal': { 'Finance & budget': false, 'Student records': false, 'Mark attendance': false, 'Manage coaches': false, 'View own fees & stats': true, 'Send announcements': false },
    },
    fees: { lateFeeEnabled: true, lateFeeType: 'flat', lateFeeAmount: 100, graceDays: 5, gstRate: 18, admissionFee: 1500 },
    notifications: { whatsapp: true, sms: false, feeReminders: true, attendanceAlerts: true, announcements: true },
    budgets: { 'Coach Salaries': 110000, Equipment: 15000, 'Ground Maintenance': 12000, Utilities: 8000, 'Tournaments & Travel': 10000, Other: 5000 },
  };
}

export function generateInitialState(now: Date = new Date()): AcademyState {
  const rand = mulberry32(42);
  const todayISO = localISO(now);
  const thisMonth = monthKey(todayISO);

  const sports = SPORT_PRESETS.map(s => ({ ...s, ageGroups: [...s.ageGroups], feeTiers: { ...s.feeTiers }, kpis: s.kpis.map(k => ({ ...k })) }));
  const grounds = GROUNDS.map(g => ({ ...g }));

  // Batches
  const batches: Batch[] = BATCH_PLAN.map(([sport, ageGroup, suffix, days, start, end, groundId, coachId, capacity], i) => ({
    id: `b_${i + 1}`,
    name: `${sport} - ${ageGroup} ${suffix}`,
    sport, ageGroup, groundId, coachId, capacity, days, start, end,
    time: `${start} - ${end}`,
    current: 0,
  }));

  // Coaches (batches derived from Batch.coachId)
  const coaches: Coach[] = COACH_PLAN.map(([name, sport, certifications, monthlySalary], i) => ({
    id: `c_${i + 1}`,
    name,
    email: `coach.${name.split(' ').pop()?.toLowerCase()}@armysports.in`,
    phone: `+9198765432${10 + i}`,
    sports: [sport],
    batches: batches.filter(b => b.coachId === `c_${i + 1}`).map(b => b.id),
    salaryPerDay: Math.round(monthlySalary / 26),
    monthlySalary,
    attendanceRate: 94 + (i % 5),
    status: 'active',
    certifications,
  }));

  // Parents
  const parents: Parent[] = [];
  for (let i = 1; i <= 80; i++) {
    const fName = PARENT_FIRST[Math.floor(rand() * PARENT_FIRST.length)];
    const lName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    parents.push({
      id: `p_${i}`,
      name: `${fName} ${lName}`,
      email: `${fName.toLowerCase()}.${lName.toLowerCase()}${i}@gmail.com`,
      phone: `+9198${Math.floor(10000000 + rand() * 89999999)}`,
      childrenIds: [],
      language: i % 3 === 0 ? 'hi' : 'en',
      whatsappOptIn: true,
    });
  }

  // Students: 100 spread over the 9 batches (88 active, 5 injured, 7 inactive)
  const students: Student[] = [];
  for (let i = 1; i <= 100; i++) {
    const batch = batches[(i - 1) % batches.length];
    const sport = sports.find(s => s.name === batch.sport)!;
    const parent = parents[(i - 1) % parents.length];
    const isFemale = i % 3 === 0;
    const pool = isFemale ? FEMALE : MALE;
    const lastName = parent.name.split(' ').pop()!;
    const age =
      batch.ageGroup === 'U-10' ? 7 + Math.floor(rand() * 3)
      : batch.ageGroup === 'U-14' ? 10 + Math.floor(rand() * 4)
      : batch.ageGroup === 'U-19' ? 14 + Math.floor(rand() * 5)
      : 17 + Math.floor(rand() * 12);
    const dob = new Date(now.getFullYear() - age, now.getMonth(), now.getDate(), 12);
    dob.setDate(dob.getDate() - (1 + Math.floor(rand() * 360)));
    const status: Student['status'] = i <= 88 ? 'active' : i <= 93 ? 'injured' : 'inactive';

    const s: Student = {
      id: `s_${i}`,
      name: `${pool[Math.floor(rand() * pool.length)]} ${lastName}`,
      email: `student.${i}@armysports.in`,
      phone: parent.phone,
      sport: sport.name,
      batch: batch.name,
      batchId: batch.id,
      joinDate: addDays(todayISO, -(60 + Math.floor(rand() * 600))),
      monthlyFee: sport.feeTiers[batch.ageGroup!] ?? 1500,
      status,
      parentId: parent.id,
      attendanceRate: 82 + Math.floor(rand() * 16),
      dob: localISO(dob),
      gender: isFemale ? 'Female' : 'Male',
      ageGroup: batch.ageGroup,
      parentName: parent.name,
      emergencyContact: `+9199${Math.floor(10000000 + rand() * 89999999)}`,
      medicalNotes: status === 'injured' ? 'Ankle sprain - rest and physio for 2 weeks' : i % 17 === 0 ? 'Mild asthma - carries inhaler' : '',
      billingCycle: 'Monthly',
      admissionFee: 1500,
      discountPct: i % 11 === 0 ? 10 : 0,
    };
    parent.childrenIds.push(s.id);
    students.push(s);
  }

  // Invoices: 6 months ending this month. Unpaid past-due ones are 'overdue'.
  const invoices: FeeInvoice[] = [];
  let invId = 1001;
  const methods: PaymentMethod[] = ['UPI', 'UPI', 'UPI', 'Cash', 'Cash', 'Card', 'Razorpay'];
  for (let k = 5; k >= 0; k--) {
    const month = addMonths(thisMonth, -k);
    const dueDate = `${month}-${String(daysInMonth(month)).padStart(2, '0')}`;
    const paidRate = k === 0 ? 0.86 : 0.97;
    const lastPaidDay = k === 0 ? Math.max(1, Number(todayISO.slice(8, 10))) : 28;
    for (const st of students) {
      if (st.status === 'inactive' && k < 2) continue; // lapsed students stop being billed
      const fee = Math.round(st.monthlyFee * (1 - (st.discountPct ?? 0) / 100));
      const paid = rand() < paidRate;
      const day = 1 + Math.floor(rand() * Math.min(lastPaidDay, 28));
      invoices.push({
        id: `INV-${invId++}`,
        studentId: st.id,
        month,
        amount: fee,
        status: paid ? 'paid' : dueDate < todayISO ? 'overdue' : 'pending',
        dueDate,
        paidDate: paid ? `${month}-${String(day).padStart(2, '0')}` : null,
        paymentMethod: paid ? methods[Math.floor(rand() * methods.length)] : null,
        transactionId: paid ? `TXN${invId}ASA` : null,
      });
    }
  }

  // Leave requests (3 pending, 2 decided)
  const leaveRequests: LeaveRequest[] = [
    { id: 'lv_1', studentId: 's_4', from: addDays(todayISO, 1), to: addDays(todayISO, 3), reason: 'Family function out of town', status: 'pending' },
    { id: 'lv_2', studentId: 's_9', from: todayISO, to: addDays(todayISO, 2), reason: 'Fever - doctor advised rest', status: 'pending' },
    { id: 'lv_3', studentId: 's_14', from: addDays(todayISO, 2), to: addDays(todayISO, 4), reason: 'School exams', status: 'pending' },
    { id: 'lv_4', studentId: 's_20', from: addDays(todayISO, -6), to: addDays(todayISO, -5), reason: 'Cousin wedding', status: 'approved' },
    { id: 'lv_5', studentId: 's_31', from: addDays(todayISO, -9), to: addDays(todayISO, -8), reason: 'Trip', status: 'rejected' },
  ];

  const tasks: TaskItem[] = [
    { id: 'tsk_1', category: 'Admissions', title: 'New Cadet Application', applicantOrStudent: 'Kabir Verma', sport: 'Football', date: 'Today', dueDate: 'Today', status: 'pending' },
    { id: 'tsk_2', category: 'Admissions', title: 'Scholarship Trial Request', applicantOrStudent: 'Diya Sharma', sport: 'Cricket', date: 'Yesterday', dueDate: 'Today', status: 'pending' },
    { id: 'tsk_3', category: 'Follow-ups', title: 'Equipment Uniform Issue', applicantOrStudent: 'Ananya Nair', sport: 'Athletics', date: 'Today', dueDate: 'Today', status: 'pending' },
  ];

  const announcements: AnnouncementItem[] = [
    {
      id: 'ann_1', titleEn: 'Annual Sports Meet & Trials', titleHi: 'वार्षिक खेलकूद प्रतियोगिता एवं ट्रायल',
      bodyEn: 'Inter-district selection trials will commence this Saturday at the Cantonment Ground.',
      bodyHi: 'सेना छावनी मैदान में इस शनिवार से अंतर-जिला चयन ट्रायल शुरू होंगे।',
      audience: 'all', channel: 'all', createdAt: addDays(todayISO, -8), status: 'published', priority: 'Tournament',
    },
    {
      id: 'ann_2', titleEn: 'Winter Session Timings Updated', titleHi: 'शीतकालीन सत्र के समय में परिवर्तन',
      bodyEn: 'Morning sessions will now start at 06:30 AM instead of 06:00 AM due to morning fog.',
      bodyHi: 'सुबह के कोहरे के कारण प्रातःकालीन सत्र अब 06:00 के स्थान पर 06:30 बजे शुरू होगा।',
      audience: 'parents', channel: 'whatsapp', createdAt: addDays(todayISO, -11), status: 'published', priority: 'General',
    },
    {
      id: 'ann_3', titleEn: 'Cricket nets closed for pitch repair', titleHi: 'पिच मरम्मत के कारण क्रिकेट नेट बंद',
      bodyEn: 'Nets A and B are closed on Sunday for roller and turf maintenance.',
      bodyHi: 'रविवार को नेट A और B रखरखाव के लिए बंद रहेंगे।',
      audience: 'sport', sport: 'Cricket', channel: 'in-app', createdAt: addDays(todayISO, -3), status: 'published', priority: 'General',
    },
  ];

  const activities: ActivityItem[] = [
    { id: 'act_1', timestamp: '10 mins ago', userName: 'Rajesh Kumar', userRole: 'admin', action: 'Payment Recorded', details: 'Recorded ₹1,800 via UPI for Kabir Sharma', type: 'payment' },
    { id: 'act_2', timestamp: '45 mins ago', userName: 'Subedar Gurpreet Singh', userRole: 'coach', action: 'Attendance Marked', details: 'Marked 11 cadets present in Athletics - U-14 Morning', type: 'attendance' },
    { id: 'act_3', timestamp: '2 hours ago', userName: 'Rajesh Kumar', userRole: 'admin', action: 'Announcement Published', details: 'Winter Session Timings Updated sent via WhatsApp', type: 'announcement' },
    { id: 'act_4', timestamp: '3 hours ago', userName: 'Mrs. Neha Verma', userRole: 'parent', action: 'Fee Paid Online', details: 'Paid fee ₹2,000 via Razorpay UPI', type: 'payment' },
  ];

  const integrations: IntegrationStatus[] = [
    { id: 'int_1', name: 'WhatsApp Business API', category: 'Communication', status: 'connected', lastSync: '5 mins ago', enabled: true, details: 'Sending fee reminders & attendance alerts' },
    { id: 'int_2', name: 'Razorpay UPI Gateway', category: 'Payment Gateway', status: 'connected', lastSync: 'Real-time', enabled: true, details: 'Instant auto-receipts & settlement' },
    { id: 'int_3', name: 'Face & RFID Attendance Terminal', category: 'Biometrics', status: 'connected', lastSync: '1 min ago', enabled: true, details: 'Gate 1 & Gate 2 biometric hardware' },
  ];

  const equipment: EquipmentItem[] = [
    { id: 'eq_1', name: 'Cricket Leather Balls', sport: 'Cricket', total: 60, issued: 38, minStock: 15 },
    { id: 'eq_2', name: 'Cricket Bats', sport: 'Cricket', total: 24, issued: 14, minStock: 6 },
    { id: 'eq_3', name: 'Cricket Helmets', sport: 'Cricket', total: 12, issued: 9, minStock: 4 },
    { id: 'eq_4', name: 'Footballs', sport: 'Football', total: 40, issued: 32, minStock: 10 },
    { id: 'eq_5', name: 'Training Bibs', sport: 'Football', total: 60, issued: 52, minStock: 10 },
    { id: 'eq_6', name: 'Cones', sport: 'All', total: 200, issued: 120, minStock: 40 },
    { id: 'eq_7', name: 'Hurdles', sport: 'Athletics', total: 24, issued: 24, minStock: 4 },
    { id: 'eq_8', name: 'Starting Blocks', sport: 'Athletics', total: 10, issued: 6, minStock: 2 },
    { id: 'eq_9', name: 'Stopwatches', sport: 'Athletics', total: 15, issued: 9, minStock: 3 },
    { id: 'eq_10', name: 'First-Aid Kits', sport: 'All', total: 8, issued: 6, minStock: 2 },
  ];
  const equipmentIssues: EquipmentIssue[] = [
    { id: 'iss_1', itemId: 'eq_4', qty: 8, toType: 'Batch', toId: 'b_8', date: addDays(todayISO, -2), returned: false },
    { id: 'iss_2', itemId: 'eq_7', qty: 12, toType: 'Coach', toId: 'c_1', date: addDays(todayISO, -4), returned: false },
    { id: 'iss_3', itemId: 'eq_1', qty: 20, toType: 'Batch', toId: 'b_5', date: addDays(todayISO, -5), returned: false },
  ];

  // Expenses: a handful per month (salaries are derived from payroll, not logged here)
  const expenses: Expense[] = [];
  const vendors: Record<string, string[]> = {
    Equipment: ['Decathlon', 'Cosco Sports', 'SG Cricket Co.'],
    'Ground Maintenance': ['GreenTurf Services', 'Pitch Masters'],
    Utilities: ['State Electricity Board', 'Water Works'],
    'Tournaments & Travel': ['Inter-District Meet Fund', 'Bus Hire - Sharma Travels'],
    Other: ['Stationery & Printing', 'Refreshments'],
  };
  let expId = 1;
  for (let k = 5; k >= 0; k--) {
    const month = addMonths(thisMonth, -k);
    const cap = k === 0 ? Math.min(20, Number(todayISO.slice(8, 10))) : 26;
    (Object.keys(vendors) as (keyof typeof vendors)[]).forEach(cat => {
      if (cat === 'Tournaments & Travel' && rand() < 0.5) return;
      const base = { Equipment: 9000, 'Ground Maintenance': 9500, Utilities: 7000, 'Tournaments & Travel': 7000, Other: 2200 }[cat]!;
      const v = vendors[cat];
      expenses.push({
        id: `exp_${expId++}`,
        category: cat as Expense['category'],
        amount: Math.round((base * (0.7 + rand() * 0.6)) / 50) * 50,
        date: `${month}-${String(1 + Math.floor(rand() * cap)).padStart(2, '0')}`,
        vendor: v[Math.floor(rand() * v.length)],
        receipt: cat === 'Utilities' ? 'Not required' : k === 0 && rand() < 0.4 ? 'Pending' : 'Received',
      });
    });
  }

  // Payroll: previous months are settled; this month is computed live and still pending
  const payroll: PayrollEntry[] = [];
  for (let k = 5; k >= 1; k--) {
    const month = addMonths(thisMonth, -k);
    coaches.forEach((c, i) => payroll.push({
      id: `pay_${month}_${c.id}`, coachId: c.id, month,
      bonus: i === 0 && k % 2 === 0 ? 2000 : 0, extraDeduction: 0,
      status: 'paid', paidDate: `${addMonths(month, 1)}-02`, slipNo: `SLIP-${month.replace('-', '')}-${i + 1}`,
    }));
  }

  // One coach on leave today with no substitute yet, so the admin has something to act on
  const coachAttendance: CoachAttendanceRecord[] = [{ id: 'ca_1', coachId: 'c_4', date: todayISO, status: 'leave' }];

  const state: AcademyState = {
    students, coaches, parents, batches, invoices, attendance: [], tasks, announcements, activities, integrations,
    deviceUptime: 99.5, enquiriesCount: 12, enquiriesTodayCount: 5,
    sports, grounds, equipment, equipmentIssues, expenses, coachAttendance, leaveRequests, payroll,
    settings: defaultSettings(),
  };

  // Materialise the last 3 weeks for the first few cadets so parent/coach portals have history to show.
  const history: AttendanceRecord[] = [];
  for (const st of students.slice(0, 4)) {
    for (let d = 0; d < 21; d++) {
      const iso = addDays(todayISO, -d);
      const ds = dayStatus(state, st, iso, todayISO);
      if (!ds) continue;
      history.push({
        id: `att_${st.id}_${iso}`, studentId: st.id, batchId: st.batchId!, date: iso,
        status: ds.mark === 'P' ? 'present' : ds.mark === 'L' ? 'late' : ds.mark === 'I' ? 'injured' : 'absent',
        checkInTime: ds.mark === 'A' ? null : '06:05 AM', checkOutTime: ds.mark === 'A' ? null : '07:30 AM',
      });
    }
  }
  state.attendance = history;
  return state;
}

const STORAGE_KEY = 'asa_store_v2';
let currentState: AcademyState | null = null;
let serverState: AcademyState | null = null;
const listeners = new Set<() => void>();

function loadState(): AcademyState {
  if (currentState) return currentState;
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.sports && parsed.settings) {
          currentState = parsed;
          return currentState!;
        }
      }
    } catch (_) {}
  }
  currentState = generateInitialState();
  return currentState;
}

function saveState(state: AcademyState) {
  currentState = state;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }
  listeners.forEach(fn => fn());
}

export const store = {
  getSnapshot(): AcademyState {
    return loadState();
  },
  /** Fixed-date seed used for SSR and the hydration render, so server HTML and first client render match. */
  getServerSnapshot(): AcademyState {
    return (serverState ??= generateInitialState(parseISO(ANCHOR_ISO)));
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  mutate(updater: (prev: AcademyState) => AcademyState) {
    const next = updater(loadState());
    saveState(next);
  },
  reset() {
    saveState(generateInitialState());
  },
};
