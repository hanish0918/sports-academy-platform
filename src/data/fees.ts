// Fees dataset and derived data for Admin Dashboard
export interface MonthlyFee {
  month: string;
  shortLabel: string;
  value: number;
}

export const monthlyFees: MonthlyFee[] = [
  { month: 'December', shortLabel: 'Dec', value: 95000 },
  { month: 'January', shortLabel: 'Jan', value: 98000 },
  { month: 'February', shortLabel: 'Feb', value: 102000 },
  { month: 'March', shortLabel: 'Mar', value: 105000 },
  { month: 'April', shortLabel: 'Apr', value: 104000 },
  { month: 'May', shortLabel: 'May', value: 106000 },
  { month: 'June', shortLabel: 'Jun', value: 108000 },
  { month: 'July', shortLabel: 'Jul', value: 122000 },
  { month: 'August', shortLabel: 'Aug', value: 115000 },
  { month: 'September', shortLabel: 'Sep', value: 138000 },
  { month: 'October', shortLabel: 'Oct', value: 131000 },
  { month: 'November', shortLabel: 'Nov', value: 152000 },
];

export function getFeesForRange(months: number) {
  const slice = monthlyFees.slice(-months);
  const total = slice.reduce((sum, item) => sum + item.value, 0);

  // Chart data points with last bar highlighted
  const chartData = slice.map((item, index) => ({
    label: item.shortLabel,
    value: item.value,
    highlighted: index === slice.length - 1,
  }));

  // Sport shares of selected range total:
  // Cricket 40%, Football 30%, Swimming 20%, Basketball 10%
  const sportSegments = [
    { name: 'Cricket', value: Math.round(total * 0.4), color: '#38b2dc', percentage: 40 },
    { name: 'Football', value: Math.round(total * 0.3), color: '#22c55e', percentage: 30 },
    { name: 'Swimming', value: Math.round(total * 0.2), color: '#eab308', percentage: 20 },
    { name: 'Basketball', value: Math.round(total * 0.1), color: '#f97316', percentage: 10 },
  ];

  return {
    slice,
    total,
    chartData,
    sportSegments,
  };
}

// Default 6 months
export const defaultRangeData = getFeesForRange(6);

// Latest month vs previous month (Nov vs Oct: +16%)
const latestMonth = monthlyFees[monthlyFees.length - 1]; // Nov 152000
const prevMonth = monthlyFees[monthlyFees.length - 2];   // Oct 131000
const feePctChange = Math.round(((latestMonth.value - prevMonth.value) / prevMonth.value) * 100);

export const feeTileData = {
  value: '₹1.5L',
  caption: 'This month',
  badge: `+${feePctChange}%`,
};

// Summary metrics
export const academyMetrics = {
  activeStudents: 95,
  openInvoices: 23,
  openInvoicesWorth: 'Worth ₹34,500',
  openInvoicesBadge: '12 overdue',
  waitingForReview: 5,
  newEnquiries: 12,
  newEnquiriesBadge: '5 today',
  attendanceToday: '87%',
  parentQueries: 8,
  parentQueriesBadge: '2 urgent',
  deviceUptime: '99.5%',
  urgentQueriesCount: 2,
};
