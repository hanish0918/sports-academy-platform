// Type definitions for Army Sports Academy

export type UserRole = 'admin' | 'coach' | 'parent';
export type Language = 'en' | 'hi';
export type StudentStatus = 'active' | 'pending' | 'inactive' | 'injured';
export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'cancelled';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'holiday' | 'leave' | 'injured';
export type PaymentMethod = 'UPI' | 'Razorpay' | 'Cash' | 'Bank Transfer' | 'Card';
export type BillingCycle = 'Monthly' | 'Quarterly' | 'Annual';
export type NotificationType = 'payment' | 'enquiry' | 'attendance' | 'salary' | 'system' | 'announcement';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string | null;
  language: Language;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  sport: string;
  batch: string;
  joinDate: string;
  monthlyFee: number;
  status: StudentStatus;
  parentId: string;
  attendanceRate: number;
  batchId?: string;
  dob?: string; // YYYY-MM-DD
  gender?: 'Male' | 'Female' | 'Other';
  ageGroup?: string;
  parentName?: string;
  emergencyContact?: string;
  medicalNotes?: string;
  billingCycle?: BillingCycle;
  admissionFee?: number;
  discountPct?: number;
}

export interface Coach {
  id: string;
  name: string;
  email: string;
  phone: string;
  sports: string[];
  batches: string[];
  salaryPerDay: number;
  monthlySalary: number;
  attendanceRate: number;
  status: 'active' | 'inactive';
  certifications?: string;
}

export interface Parent {
  id: string;
  name: string;
  email: string;
  phone: string;
  childrenIds: string[];
  language: Language;
  whatsappOptIn: boolean;
}

export interface Batch {
  id: string;
  name: string;
  sport: string;
  time: string;
  coachId: string;
  capacity: number;
  current: number; // legacy seed value; live seat count is derived from students
  ageGroup?: string;
  groundId?: string;
  days?: string[]; // 'Mon'..'Sun'
  start?: string; // HH:MM
  end?: string;
}

export interface FeeInvoice {
  id: string;
  studentId: string;
  month: string; // YYYY-MM
  amount: number;
  status: InvoiceStatus;
  dueDate: string;
  paidDate: string | null;
  paymentMethod: PaymentMethod | null;
  transactionId: string | null;
  lateFee?: number;
  note?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime: string | null;
  checkOutTime: string | null;
  note?: string;
}

export interface DashboardStats {
  activeStudents: number;
  waitingForReview: number;
  openInvoices: number;
  feesCollected: number;
  newEnquiries: number;
  attendanceToday: number;
  parentQueries: number;
  deviceUptime: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  highlighted?: boolean;
  valueLabel?: string;
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export interface StatTile {
  id: string;
  label: string;
  value: string;
  caption: string;
  icon: string;
  badge: string | null;
  badgeVariant: 'success' | 'error' | 'neutral' | null;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  badge: string | number | null;
  href: string;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface TimeRangeOption {
  value: string;
  label: string;
  months: number;
}

// ---- Academy expansion (sports, grounds, equipment, finance, payroll, settings) ----

export interface Kpi {
  name: string;
  unit: string;
  min: number;
  max: number;
  lowerIsBetter?: boolean;
}

export interface Sport {
  id: string;
  name: string; // unique; Student.sport / Batch.sport reference this name
  color: string;
  icon: string; // key of ui/Icons
  ageGroups: string[]; // 'U-10' | 'U-14' | 'U-19' | 'Open' | custom
  feeTiers: Record<string, number>; // monthly fee (₹) per age group
  kpis: Kpi[];
}

export interface Ground {
  id: string;
  name: string;
  type: 'Ground' | 'Turf' | 'Net' | 'Track' | 'Pool';
}

export interface EquipmentItem {
  id: string;
  name: string;
  sport: string; // sport name or 'All'
  total: number;
  issued: number;
  minStock: number; // at or below this available count => Low Stock
}

export interface EquipmentIssue {
  id: string;
  itemId: string;
  qty: number;
  toType: 'Coach' | 'Batch';
  toId: string;
  date: string;
  returned: boolean;
}

export type ExpenseCategory = 'Equipment' | 'Ground Maintenance' | 'Utilities' | 'Tournaments & Travel' | 'Other';
export type BudgetCategory = ExpenseCategory | 'Coach Salaries';
export type ReceiptStatus = 'Received' | 'Pending' | 'Not required';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  vendor: string;
  receipt: ReceiptStatus;
}

export type CoachDayStatus = 'present' | 'leave' | 'half-day';

export interface CoachAttendanceRecord {
  id: string;
  coachId: string;
  date: string;
  status: CoachDayStatus;
  substituteId?: string;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  from: string;
  to: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PayrollEntry {
  id: string;
  coachId: string;
  month: string; // YYYY-MM
  bonus: number;
  extraDeduction: number;
  status: 'pending' | 'paid';
  paidDate?: string;
  slipNo?: string;
  netPaid?: number; // frozen net amount once paid
}

export type RoleKey = 'Owner' | 'Coach' | 'Student portal';
export type PermKey = 'Finance & budget' | 'Student records' | 'Mark attendance' | 'Manage coaches' | 'View own fees & stats' | 'Send announcements';

export interface AcademySettings {
  profile: { name: string; address: string; gstin: string; phone: string; logo: string | null };
  permissions: Record<RoleKey, Record<PermKey, boolean>>;
  fees: {
    lateFeeEnabled: boolean;
    lateFeeType: 'flat' | 'percent';
    lateFeeAmount: number;
    graceDays: number;
    gstRate: number; // fees are GST-inclusive
    admissionFee: number;
  };
  notifications: { whatsapp: boolean; sms: boolean; feeReminders: boolean; attendanceAlerts: boolean; announcements: boolean };
  budgets: Record<BudgetCategory, number>; // monthly, ₹
}
