"use client";

import React, { useState } from 'react';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { PillButton } from '@/components/ui/PillButton';
import { Badge } from '@/components/ui/Badge';
import { FormField } from '@/components/ui/FormField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { useAcademy, useToday } from '@/hooks/useAcademy';
import { CYCLE_MONTHS, DEFAULT_AGE_GROUPS, ageOn, eligibleGroup, fmtDate, seatsUsed, studentCode, timeRange, totalPayable } from '@/lib/academy';
import { formatINR } from '@/lib/money';
import type { BillingCycle, FeeInvoice, Student } from '@/lib/types';
import { ErrorNote, Input, Panel, Select, Textarea, num, useGo } from '@/components/admin/kit';

const CYCLES: BillingCycle[] = ['Monthly', 'Quarterly', 'Annual'];
const blank = { name: '', dob: '', gender: 'Male' as 'Male' | 'Female' | 'Other', phone: '', parentName: '', emergencyContact: '', medicalNotes: '', sport: '', batchId: '', billingCycle: 'Monthly' as BillingCycle, discountPct: '0' };

export function RegistrationClient({ locale }: { locale: 'en' | 'hi' }) {
  const state = useAcademy();
  const today = useToday();
  const go = useGo(locale);
  const { showToast } = useToast();

  const [f, setF] = useState(blank);
  const [feeEdit, setFeeEdit] = useState<string | null>(null);
  const [admEdit, setAdmEdit] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<{ student: Student; invoice: FeeInvoice } | null>(null);

  const sport = state.sports.find(s => s.name === f.sport);
  const age = f.dob && f.dob <= today ? ageOn(f.dob, today) : null;
  const group = age === null ? null : eligibleGroup(age, sport?.ageGroups ?? DEFAULT_AGE_GROUPS);
  const batches = state.batches.filter(b => b.sport === f.sport && (!b.ageGroup || b.ageGroup === 'Open' || b.ageGroup === group));

  const baseFee = feeEdit ?? String((group && sport?.feeTiers[group]) || '');
  const admission = admEdit ?? String(state.settings.fees.admissionFee);
  const pay = totalPayable({ base: num(baseFee), cycle: f.billingCycle, admission: num(admission), discountPct: num(f.discountPct) });

  const set = <K extends keyof typeof blank>(k: K, v: (typeof blank)[K]) => setF(p => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await api.registerStudent({
      name: f.name, dob: f.dob, gender: f.gender, phone: f.phone, parentName: f.parentName, emergencyContact: f.emergencyContact,
      medicalNotes: f.medicalNotes, sport: f.sport, batchId: f.batchId, ageGroup: group ?? 'Open', billingCycle: f.billingCycle,
      baseFee: num(baseFee), admissionFee: num(admission), discountPct: num(f.discountPct),
    });
    if (!r.ok) return setErr(r.error);
    setErr(''); setDone(r.data);
    showToast(`${r.data.student.name} registered · invoice ${r.data.invoice.id} generated`);
  };

  const reset = () => { setF(blank); setFeeEdit(null); setAdmEdit(null); setDone(null); setErr(''); };

  if (done) {
    return (
      <AppShell header={<PageHeader title="Student Registration" subtitle="Registration complete" locale={locale} />}>
        <Panel title={`${done.student.name} is registered`} subtitle={`${studentCode(done.student.id)} · ${done.student.batch}`} className="max-w-2xl">
          <div className="grid grid-cols-2 gap-3 text-sm text-[--text-strong]">
            <div><span className="block text-xs text-[#2E4556]">Invoice</span><strong>{done.invoice.id}</strong></div>
            <div><span className="block text-xs text-[#2E4556]">Amount payable</span><strong>{formatINR(done.invoice.amount)}</strong></div>
            <div><span className="block text-xs text-[#2E4556]">Due date</span><strong>{fmtDate(done.invoice.dueDate)}</strong></div>
            <div><span className="block text-xs text-[#2E4556]">Status</span><Badge variant="warning" size="sm">Pending</Badge></div>
          </div>
          <p className="text-xs text-[#2E4556]">The student now appears in the Student List and the invoice is in the Fee Collection ledger.</p>
          <div className="flex flex-wrap gap-2">
            <PillButton variant="primary" size="sm" onClick={() => go('/admin/fees')}>Collect payment</PillButton>
            <PillButton variant="secondary" size="sm" onClick={() => go('/admin/students')}>View Student List</PillButton>
            <PillButton variant="secondary" size="sm" onClick={reset}>Register another</PillButton>
          </div>
        </Panel>
      </AppShell>
    );
  }

  return (
    <AppShell header={<PageHeader title="Student Registration" subtitle="Onboard a new student: details, batch and fee plan" locale={locale} />}>
      <form onSubmit={submit} className="grid grid-cols-1 xl:grid-cols-3 gap-6" noValidate>
        <div className="xl:col-span-2 flex flex-col gap-6">
          <Panel title="1 · Personal & Guardian Info">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField tone="light" label="Full name" required>{p => <Input {...p} value={f.name} onChange={e => set('name', e.target.value)} placeholder="Student full name" autoComplete="off" />}</FormField>
              <FormField tone="light" label="Date of birth" required hint={age !== null ? `Age ${age} · eligible group ${group}` : 'Age and age group are calculated automatically'}>
                {p => <Input {...p} type="date" max={today} value={f.dob} onChange={e => set('dob', e.target.value)} />}
              </FormField>
              <FormField tone="light" label="Gender">{p => <Select {...p} value={f.gender} onChange={e => set('gender', e.target.value as typeof f.gender)}><option>Male</option><option>Female</option><option>Other</option></Select>}</FormField>
              <FormField tone="light" label="Phone / WhatsApp" required>{p => <Input {...p} type="tel" inputMode="tel" value={f.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />}</FormField>
              <FormField tone="light" label="Parent / guardian name" required>{p => <Input {...p} value={f.parentName} onChange={e => set('parentName', e.target.value)} />}</FormField>
              <FormField tone="light" label="Emergency contact">{p => <Input {...p} type="tel" inputMode="tel" value={f.emergencyContact} onChange={e => set('emergencyContact', e.target.value)} placeholder="Alternate number" />}</FormField>
            </div>
            <FormField tone="light" label="Medical / injury notes">{p => <Textarea {...p} value={f.medicalNotes} onChange={e => set('medicalNotes', e.target.value)} placeholder="Allergies, past injuries, conditions coaches should know about" />}</FormField>
          </Panel>

          <Panel title="2 · Sport & Batch Allocation" subtitle={group ? `Showing batches open to ${group}` : 'Enter the date of birth to see eligible batches'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField tone="light" label="Sport" required>
                {p => <Select {...p} value={f.sport} onChange={e => setF(prev => ({ ...prev, sport: e.target.value, batchId: '' }))}><option value="">Select sport…</option>{state.sports.map(s => <option key={s.id}>{s.name}</option>)}</Select>}
              </FormField>
              <FormField tone="light" label="Batch & timing" required hint={f.sport && batches.length === 0 ? `No ${group ?? ''} batch for ${f.sport} yet. Create one in Sports & Batches.` : undefined}>
                {p => (
                  <Select {...p} value={f.batchId} onChange={e => set('batchId', e.target.value)} disabled={!f.sport}>
                    <option value="">{f.sport ? 'Select batch…' : 'Choose a sport first'}</option>
                    {batches.map(b => {
                      const left = b.capacity - seatsUsed(state, b);
                      return <option key={b.id} value={b.id} disabled={left <= 0}>{b.name} · {b.days?.join('/')} {timeRange(b)} · {left > 0 ? `${left} seats left` : 'Full'}</option>;
                    })}
                  </Select>
                )}
              </FormField>
            </div>
          </Panel>

          <Panel title="3 · Fee Plan Setup">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[--text-strong]">Billing cycle</span>
              <SegmentedControl ariaLabel="Billing cycle" options={CYCLES.map(c => ({ value: c, label: c }))} value={f.billingCycle} onChange={v => set('billingCycle', v as BillingCycle)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField tone="light" label="Base fee (₹ / month)" hint={group && sport?.feeTiers[group] ? `Tier for ${group}` : undefined}>{p => <Input {...p} type="number" min={0} value={baseFee} onChange={e => setFeeEdit(e.target.value)} />}</FormField>
              <FormField tone="light" label="Admission / kit fee (₹)">{p => <Input {...p} type="number" min={0} value={admission} onChange={e => setAdmEdit(e.target.value)} />}</FormField>
              <FormField tone="light" label="Scholarship / discount %" hint="Applies to tuition only">{p => <Input {...p} type="number" min={0} max={100} value={f.discountPct} onChange={e => set('discountPct', e.target.value)} />}</FormField>
            </div>
          </Panel>
        </div>

        <div className="xl:col-span-1">
          <Panel title="Invoice preview" className="xl:sticky xl:top-24">
            <dl className="flex flex-col gap-2 text-sm text-[--text-strong]">
              <Row k={`Tuition (${CYCLE_MONTHS[f.billingCycle]} × ${formatINR(num(baseFee))})`} v={formatINR(pay.tuition)} />
              <Row k={`Discount (${num(f.discountPct)}%)`} v={`− ${formatINR(pay.discount)}`} />
              <Row k="Admission / kit" v={formatINR(pay.admission)} />
              <div className="border-t border-[#0f2a3a]/20 pt-2 mt-1 flex items-center justify-between text-base font-bold"><dt>Total payable</dt><dd className="tabular-nums" data-testid="total-payable">{formatINR(pay.total)}</dd></div>
            </dl>
            <ErrorNote>{err}</ErrorNote>
            <PillButton type="submit" variant="primary" fullWidth icon="receipt">Register &amp; Generate Invoice</PillButton>
            <p className="text-[11px] text-[#2E4556]">Adds the student to the Student List and posts the invoice to Fee Collection.</p>
          </Panel>
        </div>
      </form>
    </AppShell>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex items-center justify-between gap-3"><dt className="text-[#2E4556] text-xs">{k}</dt><dd className="tabular-nums font-medium">{v}</dd></div>
);
