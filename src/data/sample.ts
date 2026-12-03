// SAMPLE DATA - All data files marked with this comment per requirements
// Replace with real API data in production

import type {
  User,
  Student,
  Coach,
  Parent,
  Batch,
  FeeInvoice,
  AttendanceRecord,
  DashboardStats,
  ChartDataPoint,
  DonutSegment,
  Notification
} from '@/lib/types';

// Mock Users
export const sampleUsers: User[] = [
  {
    id: 'u1',
    name: 'Rajesh Kumar',
    email: 'admin@armysports.in',
    role: 'admin',
    avatar: null,
    language: 'en',
  },
  {
    id: 'u2',
    name: 'Priya Sharma',
    email: 'coach.priya@armysports.in',
    role: 'coach',
    avatar: null,
    language: 'en',
  },
  {
    id: 'u3',
    name: 'अमित सिंह',
    email: 'parent.amit@armysports.in',
    role: 'parent',
    avatar: null,
    language: 'hi',
  },
];

// Mock Students (~100 students)
export const sampleStudents: Student[] = Array.from({ length: 100 }, (_, i) => {
  const id = `s${i + 1}`;
  const firstNames = ['अर्जुन', 'आदित्य', 'आयुष', 'करण', 'कृष्णा', 'रोहन', 'साहिल', 'वेदांत', 'Arjun', 'Aditya', 'Ayush', 'Karan', 'Krishna', 'Rohan', 'Sahil', 'Vedant'];
  const lastNames = ['शर्मा', 'कुमार', 'सिंह', 'गुप्ता', 'अग्रवाल', 'वर्मा', 'मिश्रा', 'पटेल', 'Sharma', 'Kumar', 'Singh', 'Gupta', 'Agarwal', 'Verma', 'Mishra', 'Patel'];
  const sports = ['Cricket', 'Football', 'Basketball', 'Swimming', 'Athletics', 'Badminton', 'Tennis', 'Hockey'];
  const batches = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'];

  return {
    id,
    name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
    email: `student${i + 1}@example.com`,
    phone: `+91-98${String(76543210 + i).padStart(8, '0')}`,
    sport: sports[i % sports.length],
    batch: batches[i % batches.length],
    joinDate: new Date(2025, (i % 12), (i % 28) + 1).toISOString(),
    monthlyFee: 1500 + (i % 5) * 500,
    status: i < 95 ? 'active' : 'pending',
    parentId: `p${(i % 20) + 1}`,
    attendanceRate: 85 + (i % 15),
  };
});

// Mock Coaches (6 coaches)
export const sampleCoaches: Coach[] = [
  {
    id: 'c1',
    name: 'Priya Sharma',
    email: 'priya.sharma@armysports.in',
    phone: '+91-9876543210',
    sports: ['Cricket', 'Athletics'],
    batches: ['B1', 'B2'],
    salaryPerDay: 1200,
    monthlySalary: 36000,
    attendanceRate: 98,
    status: 'active',
  },
  {
    id: 'c2',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@armysports.in',
    phone: '+91-9876543211',
    sports: ['Football', 'Hockey'],
    batches: ['B3', 'B4'],
    salaryPerDay: 1100,
    monthlySalary: 33000,
    attendanceRate: 95,
    status: 'active',
  },
  {
    id: 'c3',
    name: 'Anita Desai',
    email: 'anita.desai@armysports.in',
    phone: '+91-9876543212',
    sports: ['Swimming', 'Badminton'],
    batches: ['B5'],
    salaryPerDay: 1000,
    monthlySalary: 30000,
    attendanceRate: 100,
    status: 'active',
  },
  {
    id: 'c4',
    name: 'Vikram Singh',
    email: 'vikram.singh@armysports.in',
    phone: '+91-9876543213',
    sports: ['Basketball', 'Tennis'],
    batches: ['B6'],
    salaryPerDay: 1150,
    monthlySalary: 34500,
    attendanceRate: 92,
    status: 'active',
  },
  {
    id: 'c5',
    name: 'Meera Patel',
    email: 'meera.patel@armysports.in',
    phone: '+91-9876543214',
    sports: ['Athletics', 'Swimming'],
    batches: ['B1', 'B5'],
    salaryPerDay: 1050,
    monthlySalary: 31500,
    attendanceRate: 97,
    status: 'active',
  },
  {
    id: 'c6',
    name: 'Suresh Reddy',
    email: 'suresh.reddy@armysports.in',
    phone: '+91-9876543215',
    sports: ['Cricket', 'Football'],
    batches: ['B2', 'B3'],
    salaryPerDay: 1250,
    monthlySalary: 37500,
    attendanceRate: 94,
    status: 'active',
  },
];

// Mock Parents (~50 parents)
export const sampleParents: Parent[] = Array.from({ length: 50 }, (_, i) => {
  const id = `p${i + 1}`;
  const firstNames = ['अमित', 'सुनीता', 'राजेश', 'प्रिया', 'विकास', 'नीता', 'संजय', 'कविता', 'Amit', 'Sunita', 'Rajesh', 'Priya', 'Vikas', 'Neeta', 'Sanjay', 'Kavita'];
  const lastNames = ['सिंह', 'शर्मा', 'कुमार', 'गुप्ता', 'अग्रवाल', 'वर्मा', 'मिश्रा', 'पटेल', 'Singh', 'Sharma', 'Kumar', 'Gupta', 'Agarwal', 'Verma', 'Mishra', 'Patel'];

  return {
    id,
    name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
    email: `parent${i + 1}@example.com`,
    phone: `+91-98${String(76543210 + i).padStart(8, '0')}`,
    childrenIds: sampleStudents.filter(s => s.parentId === id).map(s => s.id),
    language: i % 2 === 0 ? 'hi' : 'en',
    whatsappOptIn: true,
  };
});

// Mock Batches
export const sampleBatches: Batch[] = [
  { id: 'B1', name: 'Morning Cricket', sport: 'Cricket', time: '06:00-08:00', coachId: 'c1', capacity: 30, current: 28 },
  { id: 'B2', name: 'Evening Cricket', sport: 'Cricket', time: '16:00-18:00', coachId: 'c6', capacity: 30, current: 25 },
  { id: 'B3', name: 'Morning Football', sport: 'Football', time: '06:00-08:00', coachId: 'c2', capacity: 25, current: 22 },
  { id: 'B4', name: 'Evening Football', sport: 'Football', time: '16:00-18:00', coachId: 'c6', capacity: 25, current: 20 },
  { id: 'B5', name: 'Morning Swimming', sport: 'Swimming', time: '06:00-07:30', coachId: 'c3', capacity: 20, current: 18 },
  { id: 'B6', name: 'Evening Basketball', sport: 'Basketball', time: '17:00-19:00', coachId: 'c4', capacity: 20, current: 15 },
];

// Mock Fee Invoices
export const sampleFeeInvoices: FeeInvoice[] = sampleStudents.flatMap(student => {
  const invoices: FeeInvoice[] = [];
  const months = 6; // Last 6 months
  for (let m = 0; m < months; m++) {
    const date = new Date();
    date.setMonth(date.getMonth() - m);
    const dueDate = new Date(date.getFullYear(), date.getMonth(), 1);
    const paid = Math.random() > 0.3;
    const paidDate = paid ? new Date(date.getFullYear(), date.getMonth(), Math.floor(Math.random() * 25) + 1) : null;

    invoices.push({
      id: `inv-${student.id}-${m}`,
      studentId: student.id,
      month: date.toISOString().slice(0, 7),
      amount: student.monthlyFee,
      status: paid ? 'paid' : 'pending',
      dueDate: dueDate.toISOString(),
      paidDate: paidDate?.toISOString() || null,
      paymentMethod: paid ? (Math.random() > 0.5 ? 'UPI' : 'Razorpay') : null,
      transactionId: paid ? `TXN${Math.random().toString(36).slice(2, 12).toUpperCase()}` : null,
    });
  }
  return invoices;
});

// Mock Attendance Records
export const sampleAttendance: AttendanceRecord[] = sampleStudents.flatMap(student => {
  const records: AttendanceRecord[] = [];
  const days = 30;
  for (let d = 0; d < days; d++) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const present = !isWeekend && Math.random() > 0.1;

    records.push({
      id: `att-${student.id}-${d}`,
      studentId: student.id,
      batchId: student.batch,
      date: date.toISOString().slice(0, 10),
      status: present ? 'present' : (isWeekend ? 'holiday' : 'absent'),
      checkInTime: present ? `${6 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}` : null,
      checkOutTime: present ? `${8 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}` : null,
    });
  }
  return records;
});

// Dashboard Stats
export const sampleDashboardStats: DashboardStats = {
  activeStudents: 95,
  waitingForReview: 6,
  openInvoices: 12,
  feesCollected: 1850000, // ₹18.5L (matching fee card & donut)
  newEnquiries: 12,
  attendanceToday: 87,
  parentQueries: 8,
  deviceUptime: 99.5,
};

// Fee Collection Chart Data (6 months)
export const feeCollectionChartData: ChartDataPoint[] = [
  { label: 'Jul', value: 1250000, highlighted: false },
  { label: 'Aug', value: 1380000, highlighted: false },
  { label: 'Sep', value: 1420000, highlighted: false },
  { label: 'Oct', value: 1560000, highlighted: false },
  { label: 'Nov', value: 1680000, highlighted: false },
  { label: 'Dec', value: 1850000, highlighted: true, valueLabel: '₹18.5L' },
];

// Collection by Sport (Donut, sums to exactly ₹18.5L / 1850000)
export const collectionBySport: DonutSegment[] = [
  { label: 'Cricket', value: 740000, color: '#2F6FDE' },
  { label: 'Football', value: 555000, color: '#22C55E' },
  { label: 'Swimming', value: 370000, color: '#F59E0B' },
  { label: 'Basketball', value: 185000, color: '#EF4444' },
];

import type { IconName } from '@/components/ui/Icons';

// Stat Tiles Data
export const statTilesData: {
  id: string;
  label: string;
  value: string;
  caption: string;
  icon: IconName;
  badge: string | null;
  badgeVariant: 'success' | 'error' | 'neutral' | 'info' | 'warning' | null;
}[] = [
  {
    id: 'active-students',
    label: 'Active Students',
    value: '95',
    caption: 'Enrolled this month',
    icon: 'users',
    badge: null,
    badgeVariant: null,
  },
  {
    id: 'waiting-review',
    label: 'Waiting for Review',
    value: '5',
    caption: 'Pending approvals',
    icon: 'clock',
    badge: '3 new',
    badgeVariant: 'success',
  },
  {
    id: 'open-invoices',
    label: 'Open Invoices',
    value: '23',
    caption: 'Worth ₹34,500',
    icon: 'fileText',
    badge: '12 overdue',
    badgeVariant: 'error',
  },
  {
    id: 'fees-collected',
    label: 'Fees Collected',
    value: '₹1.5L',
    caption: 'This month',
    icon: 'rupee',
    badge: '+6%',
    badgeVariant: 'success',
  },
  {
    id: 'new-enquiries',
    label: 'New Enquiries',
    value: '12',
    caption: 'This week',
    icon: 'mail',
    badge: '5 today',
    badgeVariant: 'success',
  },
  {
    id: 'attendance-today',
    label: 'Attendance Today',
    value: '87%',
    caption: 'Present across batches',
    icon: 'checkCircle',
    badge: null,
    badgeVariant: null,
  },
  {
    id: 'parent-queries',
    label: 'Parent Queries',
    value: '8',
    caption: 'Unresolved tickets',
    icon: 'messageCircle',
    badge: '2 urgent',
    badgeVariant: 'error',
  },
  {
    id: 'device-uptime',
    label: 'Device Uptime (30d)',
    value: '99.5%',
    caption: 'Attendance terminals',
    icon: 'cpu',
    badge: null,
    badgeVariant: null,
  },
];

// Navigation Structure: 3 sections (ACADEMY, STUDENTS, COACHES) + 2 footer links = 14 links
export const navigationItems = [
  {
    group: 'ACADEMY',
    items: [
      { id: 'overview', label: 'Overview', icon: 'layoutDashboard', badge: null, href: '/admin' },
      { id: 'sports-batches', label: 'Sports & Batches', icon: 'trophy', badge: null, href: '/admin/batches' },
      { id: 'equipment', label: 'Equipment', icon: 'package', badge: null, href: '/admin/equipment' },
      { id: 'finance', label: 'Finance & Budget', icon: 'wallet', badge: null, href: '/admin/finance' },
    ],
  },
  {
    group: 'STUDENTS',
    items: [
      { id: 'registration', label: 'Student Registration', icon: 'userPlus', badge: null, href: '/admin/registration' },
      { id: 'students', label: 'Student List', icon: 'users', badge: null, href: '/admin/students' },
      { id: 'attendance', label: 'Attendance', icon: 'checkCircle2', badge: null, href: '/admin/attendance' },
      { id: 'fees', label: 'Fee Collection', icon: 'creditCard', badge: null, href: '/admin/fees' },
      { id: 'stats', label: 'Student Stats', icon: 'barChart2', badge: null, href: '/admin/stats' },
    ],
  },
  {
    group: 'COACHES',
    items: [
      { id: 'coaches', label: 'Coaches', icon: 'userCheck', badge: null, href: '/admin/coaches' },
      { id: 'coach-attendance', label: 'Attendance', icon: 'calendarDays', badge: null, href: '/admin/coach-attendance' },
      { id: 'salaries', label: 'Salaries', icon: 'banknote', badge: null, href: '/admin/salaries' },
    ],
  },
];

// Pinned below the scrolling nav
export const footerNavItems = [
  { id: 'announcements', label: 'Announcements', icon: 'megaphone', badge: null, href: '/admin/announcements' },
  { id: 'settings', label: 'Settings', icon: 'settings', badge: null, href: '/admin/settings' },
];

// Notifications
export const sampleNotifications: Notification[] = [
  { id: 'n1', type: 'payment', title: 'Payment Received', message: '₹1,500 from Arjun Sharma (B1)', time: '2 min ago', read: false },
  { id: 'n2', type: 'enquiry', title: 'New Enquiry', message: 'Admission enquiry for Swimming batch', time: '15 min ago', read: false },
  { id: 'n3', type: 'attendance', title: 'Low Attendance Alert', message: 'Basketball B6: 45% attendance today', time: '1 hour ago', read: true },
  { id: 'n4', type: 'salary', title: 'Salary Preview Ready', message: 'January coach salaries ready for approval', time: '3 hours ago', read: true },
  { id: 'n5', type: 'system', title: 'Device Offline', message: 'Attendance terminal B3 offline since 14:30', time: '5 hours ago', read: false },
];