"use client";

import React, { useMemo, useState } from 'react';
import { AppShell, PageHeader, AdminHeaderActions } from '@/components/layout/AppShell';
import { GlassCardHeader, GlassCardTitle, GlassCardContent, GlassCard } from '@/components/ui/GlassCard';
import { StatTileGrid, type StatTileData } from '@/components/ui/StatTile';
import { BarChart } from '@/components/ui/BarChart';
import { DonutChart } from '@/components/ui/DonutChart';
import { SegmentedControl, type SegmentedControlOption } from '@/components/ui/SegmentedControl';
import { PillButton } from '@/components/ui/PillButton';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { formatCompactINR, formatINR } from '@/lib/money';
import { useTranslations } from '@/lib/i18n';
import { useAcademy, useToday } from '@/hooks/useAcademy';
import { useNow } from '@/hooks/useNow';
import { api } from '@/lib/api';
import {
  addMonths, available, coachDay, effStatus, feeSeries, financeMonth, isOpen, lateFeeFor, monthKey, monthLabel,
  seatsUsed, stockStatus, studentCode, timeRange, toMin, weekdayOf,
} from '@/lib/academy';
import type { PaymentMethod } from '@/lib/types';
import { DarkError, Input, Select, useGo } from '@/components/admin/kit';

const timeRangeOptions: SegmentedControlOption[] = [
  { value: '3', label: '3 months', months: 3 },
  { value: '6', label: '6 months', months: 6 },
  { value: '12', label: '12 months', months: 12 },
];

export default function AdminDashboardClient({ locale }: { locale: 'en' | 'hi' }) {
  const t = useTranslations('dashboard');
  const state = useAcademy();
  const today = useToday();
  const now = useNow();
  const go = useGo(locale);
  const { showToast } = useToast();

  const [range, setRange] = useState('6');
  const [payOpen, setPayOpen] = useState(false);
  const [q, setQ] = useState('');
  const [invId, setInvId] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [err, setErr] = useState('');

  const series = useMemo(() => feeSeries(state, Number(range), today), [state, range, today]);
  const chartData = series.totals.map((m, i, a) => ({ label: m.label, value: m.value, highlighted: i === a.length - 1 }));
  const donut = state.sports.map(s => ({ label: s.name, value: series.bySport[s.name] ?? 0, color: s.color }));

  const month = monthKey(today);
  const fin = financeMonth(state, month, today);
  const openInvoices = state.invoices.filter(isOpen);
  const overdue = openInvoices.filter(i => effStatus(i, today) === 'overdue');
  const activeStudents = state.students.filter(s => s.status === 'active').length;
  const injured = state.students.filter(s => s.status === 'injured').length;
  const activeCoaches = state.coaches.filter(c => c.status === 'active');
  const weekday = weekdayOf(today);
  const coachesOnLeave = activeCoaches.filter(c => {
    const d = coachDay(state, c, today, today);
    return d && d.status !== 'present';
  });

  const tiles: StatTileData[] = [
    { id: 'active-students', label: 'Total Active Students', value: String(activeStudents), caption: injured ? `${injured} injured · ${state.students.length - activeStudents - injured} inactive` : 'Enrolled and training', icon: 'users' },
    { id: 'monthly-revenue', label: 'Monthly Revenue', value: formatCompactINR(fin.income), caption: `Collected in ${monthLabel(month)}`, icon: 'rupee', badge: fin.income >= fin.expenses ? 'In surplus' : 'Below costs', badgeVariant: fin.income >= fin.expenses ? 'success' : 'warning' },
    { id: 'pending-fees', label: 'Pending Fees', value: formatCompactINR(openInvoices.reduce((n, i) => n + i.amount, 0)), caption: `${openInvoices.length} open invoices`, icon: 'fileText', badge: overdue.length ? `${overdue.length} overdue` : null, badgeVariant: 'error' },
    { id: 'active-coaches', label: 'Active Coaches', value: String(activeCoaches.length), caption: coachesOnLeave.length ? `${coachesOnLeave.length} on leave today` : 'All present today', icon: 'userCheck' },
  ];

  // Today's schedule (status chip only after hydration, since it depends on the clock)
  const nowMin = now ? now.getHours() * 60 + now.getMinutes() : null;
  const todays = state.batches
    .filter(b => b.days?.includes(weekday))
    .sort((a, b) => toMin(a.start ?? '0:0') - toMin(b.start ?? '0:0'));

  const lowStock = state.equipment.filter(e => stockStatus(e) !== 'In Stock');

  const prevMonth = addMonths(month, -1);
  const unpaidPayroll = activeCoaches.filter(c => !state.payroll.some(p => p.coachId === c.id && p.month === prevMonth && p.status === 'paid')).length;
  const needSub = coachesOnLeave.filter(c => c.batches.some(id => state.batches.find(b => b.id === id)?.days?.includes(weekday)) && !coachDay(state, c, today, today)?.substituteId);
  const alerts = [
    { n: state.leaveRequests.filter(l => l.status === 'pending').length, text: 'student leave requests awaiting review', to: '/admin/attendance' },
    { n: overdue.length, text: 'overdue fee invoices', to: '/admin/fees' },
    { n: needSub.length, text: 'coach(es) on leave with no substitute today', to: '/admin/coach-attendance' },
    { n: unpaidPayroll, text: `coach salaries unpaid for ${monthLabel(prevMonth)}`, to: '/admin/salaries' },
    { n: state.expenses.filter(e => e.receipt === 'Pending').length, text: 'expenses missing receipts', to: '/admin/finance' },
    { n: state.batches.filter(b => seatsUsed(state, b) >= b.capacity).length, text: 'batches at full capacity', to: '/admin/batches' },
  ].filter(a => a.n > 0);

  // Record payment dialog
  const choices = openInvoices
    .map(i => ({ inv: i, st: state.students.find(s => s.id === i.studentId)! }))
    .filter(x => x.st && `${x.st.name} ${studentCode(x.st.id)}`.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 60);
  const chosen = state.invoices.find(i => i.id === invId);
  const late = chosen ? lateFeeFor(chosen, state.settings.fees, today) : 0;
  const due = chosen ? chosen.amount + late : 0;

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosen) return setErr('Choose an invoice to record a payment against.');
    await api.recordPayment(chosen.id, method);
    showToast(`Recorded ${formatINR(due)} via ${method}`);
    setPayOpen(false); setInvId(''); setQ(''); setErr('');
  };

  const quick: { label: string; icon: React.ComponentProps<typeof PillButton>['icon']; to: string }[] = [
    { label: 'Register student', icon: 'userPlus', to: '/admin/registration' },
    { label: 'Mark attendance', icon: 'checkCircle2', to: '/admin/attendance' },
    { label: 'Log expense', icon: 'wallet', to: '/admin/finance' },
    { label: 'Issue equipment', icon: 'package', to: '/admin/equipment' },
    { label: 'Post announcement', icon: 'megaphone', to: '/admin/announcements' },
  ];

  const dateLabel = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${today}T12:00:00`));

  return (
    <AppShell
      header={<PageHeader greeting="Rajesh" timeAware locale={locale} subtitle={`${dateLabel} · ${alerts.reduce((n, a) => n + a.n, 0)} items need your attention`} />}
      headerActions={<AdminHeaderActions />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2" data-testid="quick-actions" aria-label="Quick actions">
          {quick.map(a => <PillButton key={a.label} variant="secondary" size="sm" icon={a.icon} onClick={() => go(a.to)}>{a.label}</PillButton>)}
        </div>

        <div data-testid="stat-tiles-grid"><StatTileGrid tiles={tiles} /></div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" data-testid="row-1">
          <GlassCard className="lg:col-span-8 p-6 rounded-3xl" data-testid="fee-card">
            <GlassCardHeader
              className="flex flex-wrap items-center justify-between gap-3 pb-4"
              action={
                <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                  <div data-testid="range-control">
                    <SegmentedControl options={timeRangeOptions} value={range} onChange={setRange} ariaLabel="Select time range" />
                  </div>
                  <PillButton variant="primary" icon="plus" size="sm" data-testid="record-payment" className="h-8 text-xs shrink-0" onClick={() => setPayOpen(true)}>
                    Record payment
                  </PillButton>
                </div>
              }
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-[--text-strong] leading-tight">Fee collection</h3>
                <p className="text-xs text-[#133848] mt-0.5 font-medium">{t('totalCollected', { amount: formatCompactINR(series.total) })}</p>
              </div>
            </GlassCardHeader>
            <GlassCardContent className="pt-2">
              <div className="h-[260px] min-w-0">
                <BarChart data={chartData} height={260} aria-label="Fee collection over time" data-testid="fee-collection-chart" />
              </div>
            </GlassCardContent>
          </GlassCard>

          <GlassCard className="lg:col-span-4 p-6 rounded-3xl @container" data-testid="donut-card">
            <GlassCardHeader>
              <GlassCardTitle>
                Collection by sport
                <p className="text-sm text-[--text-muted] mt-1 font-normal">Distribution across sports</p>
              </GlassCardTitle>
            </GlassCardHeader>
            <GlassCardContent className="pt-2">
              <DonutChart segments={donut} size={176} aria-label="Fee collection by sport" data-testid="collection-by-sport-chart" />
            </GlassCardContent>
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassCard className="lg:col-span-7 p-6 rounded-3xl flex flex-col gap-3" data-testid="todays-batches">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[--text-strong] leading-tight">Today&apos;s Batches &amp; Ground Schedule</h3>
                <p className="text-xs text-[#133848] mt-0.5 font-medium">{weekday} · {todays.length} sessions</p>
              </div>
              <PillButton variant="secondary" size="sm" onClick={() => go('/admin/batches')}>Manage</PillButton>
            </div>
            {todays.length === 0 && <p className="text-sm text-[#3F5566] py-6 text-center">No sessions scheduled today.</p>}
            <ul className="flex flex-col divide-y divide-[#0f2a3a]/10">
              {todays.map(b => {
                const coach = state.coaches.find(c => c.id === b.coachId);
                const cd = coach ? coachDay(state, coach, today, today) : null;
                const sub = cd?.substituteId ? state.coaches.find(c => c.id === cd.substituteId) : undefined;
                const live = nowMin !== null && b.start && b.end ? (nowMin >= toMin(b.end) ? 'Done' : nowMin >= toMin(b.start) ? 'Live now' : 'Upcoming') : null;
                return (
                  <li key={b.id} className="py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[--text-strong]">
                    <span className="w-28 font-semibold tabular-nums">{timeRange(b)}</span>
                    <span className="flex-1 min-w-[10rem]">
                      <span className="font-semibold block">{b.name}</span>
                      <span className="text-[#2E4556]">
                        {state.grounds.find(g => g.id === b.groundId)?.name ?? 'No ground'} · {coach?.name ?? 'Unassigned'}
                        {cd && cd.status !== 'present' && <span className="text-red-700 font-semibold"> (on leave{sub ? ` · sub: ${sub.name}` : ' · no substitute'})</span>}
                      </span>
                    </span>
                    <span className="tabular-nums">{seatsUsed(state, b)}/{b.capacity} seats</span>
                    {live && <Badge size="sm" variant={live === 'Live now' ? 'success' : live === 'Done' ? 'neutral' : 'info'}>{live}</Badge>}
                  </li>
                );
              })}
            </ul>
          </GlassCard>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <GlassCard className="p-6 rounded-3xl flex flex-col gap-3" data-testid="low-stock">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-[--text-strong] leading-tight">Low Equipment Stock Alerts</h3>
                <PillButton variant="secondary" size="sm" onClick={() => go('/admin/equipment')}>Restock</PillButton>
              </div>
              {lowStock.length === 0 && <p className="text-sm text-[#3F5566]">All equipment is sufficiently stocked.</p>}
              <ul className="flex flex-col gap-2">
                {lowStock.map(e => (
                  <li key={e.id} className="flex items-center justify-between gap-2 text-xs text-[--text-strong]">
                    <span className="font-medium truncate">{e.name} <span className="text-[#2E4556]">({e.sport})</span></span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="tabular-nums">{available(e)} left</span>
                      <Badge size="sm" variant={stockStatus(e) === 'Out of Stock' ? 'error' : 'warning'}>{stockStatus(e)}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            </GlassCard>

            <GlassCard className="p-6 rounded-3xl flex flex-col gap-3" data-testid="pending-alerts">
              <h3 className="text-base font-semibold text-[--text-strong] leading-tight">Pending alerts</h3>
              {alerts.length === 0 && <p className="text-sm text-[#3F5566]">Nothing needs attention.</p>}
              <ul className="flex flex-col gap-1.5">
                {alerts.map(a => (
                  <li key={a.text}>
                    <button type="button" onClick={() => go(a.to)} className="w-full flex items-center gap-3 text-left text-xs text-[--text-strong] rounded-xl px-2 py-1.5 hover:bg-white/40">
                      <span className="grid place-items-center size-6 rounded-full bg-[#111827] text-white font-semibold tabular-nums shrink-0">{a.n}</span>
                      <span className="font-medium">{a.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>
        </div>
      </div>

      <Dialog isOpen={payOpen} onClose={() => setPayOpen(false)} title="Record payment" description="Settle an open invoice">
        <form onSubmit={submitPayment} className="flex flex-col gap-4 text-xs">
          <FormField label="Find student">
            {p => <Input {...p} tone="dark" value={q} onChange={e => setQ(e.target.value)} placeholder="Name or ASA-0012" />}
          </FormField>
          <FormField label="Open invoice" required>
            {p => (
              <Select {...p} tone="dark" value={invId} onChange={e => { setInvId(e.target.value); setErr(''); }}>
                <option value="">Select invoice…</option>
                {choices.map(({ inv, st }) => (
                  <option key={inv.id} value={inv.id}>{studentCode(st.id)} · {st.name} · {monthLabel(inv.month, true)} · {formatINR(inv.amount)} ({effStatus(inv, today)})</option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Payment method">
            {p => (
              <Select {...p} tone="dark" value={method} onChange={e => setMethod(e.target.value as PaymentMethod)}>
                <option>UPI</option><option>Cash</option><option>Card</option>
              </Select>
            )}
          </FormField>
          {chosen && <p className="text-sm text-white">Amount due: <strong>{formatINR(due)}</strong>{late > 0 ? ` (incl. ${formatINR(late)} late fee)` : ''}</p>}
          <DarkError>{err}</DarkError>
          <div className="flex justify-end gap-2 pt-1">
            <PillButton type="button" variant="secondary" size="sm" onClick={() => setPayOpen(false)}>Cancel</PillButton>
            <PillButton type="submit" variant="primary" size="sm">Record payment</PillButton>
          </div>
        </form>
      </Dialog>
    </AppShell>
  );
}
