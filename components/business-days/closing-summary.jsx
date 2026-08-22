'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Banknote, ChevronDown, ChevronUp, CircleCheck, CreditCard, ReceiptText, Utensils } from 'lucide-react';
import { financialToneClass } from '@/lib/financial-tone';
import CashDenominationTable from '@/components/business-days/cash-denomination-table';

const amount = (value) => `Rs ${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const count = (value) => Number(value || 0).toLocaleString('en-IN');
const CASH_DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 1];

function Metric({ label, value, money = true, tone }) {
  return <div className="min-w-0 border-l-2 border-gray-200 pl-3"><p className="text-xs font-medium text-gray-500">{label}</p><p className={`mt-1 truncate text-base font-semibold tabular-nums ${money ? financialToneClass({ label, value, tone }) : 'text-gray-950'}`}>{money ? amount(value) : count(value)}</p></div>;
}

function Section({ icon: Icon, title, children }) {
  return <section className="border-t border-gray-200 py-6 first:border-t-0 first:pt-0">
    <div className="mb-4 flex items-center gap-2"><Icon className="h-4 w-4 text-gray-500" /><h2 className="text-sm font-semibold text-gray-950">{title}</h2></div>
    {children}
  </section>;
}

export default function ClosingSummary({ summary, countedCash = '', cashCount = {}, onCashCountChange, interactive = false }) {
  const [showCash, setShowCash] = React.useState(false);
  const expected = Number(summary?.cash?.expected_cash || 0);
  const hasCount = countedCash !== '' && countedCash != null;
  const difference = hasCount ? Number(countedCash) - expected : null;
  const state = difference == null ? null : Math.abs(difference) < 0.005 ? 'MATCHED' : difference < 0 ? 'SHORT' : 'OVER';
  const sales = summary?.sales || {};
  const collections = summary?.collections || {};
  const breakdown = summary?.cash?.breakdown || {};
  const savedCashCount = summary?.reconciliation?.cash_count || null;

  return <div className="space-y-0">
    <Section icon={ReceiptText} title="Sales summary">
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
        <Metric label="Gross Billed Sales" value={sales.gross_sales} tone="positive" /><Metric label="Discounts" value={sales.discounts} />
        <Metric label="Sales Before Returns" value={sales.sales_before_returns} tone="positive" /><Metric label="Net Sales After Refunds" value={sales.net_sales} tone={Number(sales.net_sales) < 0 ? 'negative' : 'positive'} /><Metric label="VAT / Tax" value={sales.tax} />
        <Metric label="Service Charge" value={sales.service_charge} /><Metric label="Refunds" value={sales.refunds} />
        <Metric label="Voided Bill Value" value={sales.voided_bill_value} /><Metric label="Finalized Bills" value={sales.completed_bills} money={false} />
        <Metric label="Orders Completed" value={summary?.orders?.completed} money={false} /><Metric label="Average Net Bill" value={sales.average_bill} tone="positive" />
        <Metric label="Items Sold" value={sales.items_sold} money={false} />
      </div>
      {!!sales.channels?.length && <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-gray-100 pt-4">
        {sales.channels.map((row) => <span key={row.channel} className="text-sm text-gray-600"><strong className="capitalize text-gray-900">{String(row.channel).replaceAll('_', ' ')}</strong> <span className="font-semibold text-emerald-700">{amount(row.amount)} net</span>{Number(row.refunds||0)>0 && <> (<span className="text-emerald-700">{amount(row.gross_amount)} gross</span> - <span className="text-rose-700">{amount(row.refunds)} refunded</span>)</>}</span>)}
      </div>}
    </Section>

    <Section icon={CreditCard} title="Payment collection summary">
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
        <Metric label="Cash Collected" value={collections.cash} /><Metric label="Online / QR" value={collections.qr} tone="positive" />
        <Metric label="Card" value={collections.card} tone="positive" /><Metric label="Bank Transfer" value={collections.bank} tone="positive" />
        <Metric label="Credit Sales" value={collections.credit_sales} tone="positive" /><Metric label="Gross Collected" value={collections.total_collected} />
        <Metric label="Refunds Returned" value={collections.refunds} /><Metric label="Void Returns" value={collections.void_returns} />
        <Metric label="Net Collected" value={collections.net_collected} />
      </div>
    </Section>

    <section className="border-y-2 border-gray-950 bg-gray-950 px-3 py-4 text-white sm:px-5 lg:px-6">
      <div className="mb-3 flex items-center gap-2"><Banknote className="h-4 w-4" /><h2 className="text-sm font-semibold">Cash reconciliation</h2></div>
      <div className="grid items-stretch gap-3 lg:grid-cols-2">
        <div className="min-w-0 border border-white/20 bg-white/5 p-4">
          <p className="text-[11px] font-semibold uppercase text-gray-400">Expected Cash</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{amount(expected)}</p>
          <button type="button" onClick={() => setShowCash((value) => !value)} className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-gray-300 hover:text-white">
            {showCash ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />} Cash calculation
          </button>
        </div>
        <div className="min-w-0 border border-white/20 bg-white p-4 text-gray-950">
          {interactive
            ? <CashCounter cashCount={cashCount} countedCash={countedCash} difference={difference} state={state} onChange={onCashCountChange} />
            : <SavedCashCount countedCash={summary?.reconciliation?.counted_cash ?? summary?.business_day?.counted_cash} cashCount={savedCashCount} difference={difference} state={state} />}
        </div>
      </div>
      {showCash && <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2.5 border-t border-white/20 pt-3 text-xs sm:grid-cols-3 lg:grid-cols-5">
        <CashLine label="Opening Cash" value={breakdown.opening_cash} />
        <CashLine label="Cash Collections" value={breakdown.cash_collections} sign="+" />
        <CashLine label="Credit Collections" value={breakdown.credit_collections} sign="+" />
        <CashLine label="Other Cash In" value={breakdown.cash_in} sign="+" />
        <CashLine label="Cash Expenses" value={breakdown.cash_expenses} sign="-" />
        <CashLine label="Cash Refunds" value={breakdown.cash_refunds} sign="-" />
        <CashLine label="Void Returns" value={breakdown.void_returns} sign="-" />
        <CashLine label="Supplier Payments" value={breakdown.supplier_payments} sign="-" />
        <CashLine label="Other Cash Out" value={breakdown.other_cash_out} sign="-" />
      </div>}
    </section>

    <Section icon={CreditCard} title="Online and bank reconciliation">
      {summary?.online?.length ? <div className="divide-y divide-gray-100 border-y border-gray-100">
        {summary.online.map((row) => <div key={row.code} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 py-3 text-sm"><span className="font-medium text-gray-900">{row.name}</span><span className="font-medium text-emerald-700">In {amount(row.inflow)}</span><span className="font-medium text-rose-700">Out {amount(row.outflow)}</span><strong className={`tabular-nums ${Number(row.net) > 0 ? 'text-emerald-700' : Number(row.net) < 0 ? 'text-rose-700' : 'text-gray-950'}`}>Net {amount(row.net)}</strong></div>)}
      </div> : <p className="text-sm text-gray-500">No online or bank movement in this business day.</p>}
    </Section>

    <Section icon={Banknote} title="Outflows">
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-5"><Metric label="Operating Expenses" value={summary?.outflows?.operating_expenses} /><Metric label="Cash Expenses" value={summary?.outflows?.cash_expenses} /><Metric label="Online Expenses" value={summary?.outflows?.online_expenses} /><Metric label="Refunds" value={summary?.outflows?.refunds} /><Metric label="Void Value" value={summary?.outflows?.voided_value} /></div>
    </Section>

    <Section icon={Utensils} title="Orders, kitchen and floor">
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 lg:grid-cols-8"><Metric label="Orders Created" value={summary?.orders?.created} money={false} /><Metric label="Completed" value={summary?.orders?.completed} money={false} /><Metric label="Open Orders" value={summary?.orders?.open} money={false} /><Metric label="Cancelled" value={summary?.orders?.cancelled} money={false} /><Metric label="KOTs Generated" value={summary?.kots?.generated} money={false} /><Metric label="KOTs Completed" value={summary?.kots?.completed} money={false} /><Metric label="Active KOTs" value={summary?.kots?.active} money={false} /><Metric label="Tables Served" value={summary?.operations?.tables_served} money={false} /></div>
      {!!summary?.operations?.top_items?.length && <div className="mt-5 border-t border-gray-100 pt-4"><p className="mb-2 text-xs font-semibold uppercase text-gray-500">Top-selling items</p><div className="flex flex-wrap gap-x-6 gap-y-2">{summary.operations.top_items.map((item) => <span key={item.name} className="text-sm"><strong>{item.name}</strong> <span className="text-gray-500">{count(item.quantity)} sold</span></span>)}</div></div>}
    </Section>

    <Section icon={summary?.blockers?.canCloseNormally ? CircleCheck : AlertTriangle} title="Issues before closing">
      {summary?.blockers?.canCloseNormally ? <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"><CircleCheck className="h-4 w-4" />No unresolved operational records.</div>
        : <div className="border border-rose-200 bg-rose-50"><div className="border-b border-rose-200 px-4 py-3 text-sm font-semibold text-rose-900">Cannot close normally</div><div className="divide-y divide-rose-100">{summary?.blockers?.items?.map((item) => <Link key={item.key} href={item.href} className="flex items-center justify-between px-4 py-3 text-sm text-rose-800 hover:bg-rose-100"><span>{item.count} {item.label}</span><span className="font-semibold">View</span></Link>)}</div></div>}
    </Section>
  </div>;
}

function CashLine({ label, value, sign = '' }) {
  const tone = sign === '+' ? 'text-emerald-400' : sign === '-' ? 'text-rose-400' : 'text-white';
  return <div><p className="text-xs text-gray-400">{label}</p><p className={`mt-0.5 font-semibold tabular-nums ${tone}`}>{sign} {amount(value)}</p></div>;
}

function CashCounter({ cashCount, countedCash, difference, state, onChange }) {
  const updateCount = (denomination, nextValue) => {
    if (!/^\d*$/.test(nextValue)) return;
    const next = { ...cashCount };
    if (nextValue === '') delete next[String(denomination)];
    else next[String(denomination)] = nextValue.slice(0, 6);
    onChange(next);
  };

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-gray-950 pb-2">
      <div><p className="text-[11px] font-semibold uppercase text-gray-500">Counted Cash</p><p className="mt-1 text-2xl font-bold tabular-nums">{countedCash === '' ? 'Rs 0.00' : amount(countedCash)}</p></div>
      <button type="button" onClick={() => onChange({})} disabled={!Object.keys(cashCount).length} className="min-h-9 px-2 text-xs font-semibold text-gray-600 underline decoration-gray-300 underline-offset-4 hover:text-gray-950 disabled:cursor-not-allowed disabled:opacity-40">Clear count</button>
    </div>
    <p className="mt-2 text-xs text-gray-600">Enter the number of notes or coins in each denomination. The total is calculated automatically.</p>
    <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
      {CASH_DENOMINATIONS.map((denomination) => {
        const quantity = cashCount[String(denomination)] ?? '';
        const lineTotal = denomination * Number(quantity || 0);
        return <label key={denomination} className="grid min-w-0 grid-cols-[auto_minmax(2.5rem,1fr)_auto] items-center gap-1.5 border border-gray-200 bg-gray-50 px-2 py-1.5">
          <span className="whitespace-nowrap text-xs font-semibold">Rs {denomination.toLocaleString('en-IN')} ×</span>
          <input aria-label={`Number of Rs ${denomination.toLocaleString('en-IN')} notes or coins`} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6} autoComplete="off" value={quantity} onChange={(event) => updateCount(denomination, event.target.value)} placeholder="0" className="h-9 min-w-0 border-b border-gray-300 bg-white px-1 text-center text-sm font-semibold tabular-nums text-gray-950 outline-none focus:border-gray-950" />
          <span className="min-w-[4.5rem] text-right text-xs font-medium tabular-nums text-gray-600">= {amount(lineTotal)}</span>
        </label>;
      })}
    </div>
    <DifferenceSummary difference={difference} state={state} />
  </div>;
}

function SavedCashCount({ countedCash, cashCount, difference, state }) {
  return <div>
    <p className="text-[11px] font-semibold uppercase text-gray-500">Counted Cash</p>
    <p className="mt-1 text-2xl font-bold tabular-nums">{amount(countedCash)}</p>
    {cashCount && <CashDenominationTable cashCount={cashCount} total={countedCash} title={null} className="mt-3" />}
    <DifferenceSummary difference={difference} state={state} />
  </div>;
}

function DifferenceSummary({ difference, state }) {
  const tone = state === 'SHORT' ? 'border-rose-600 text-rose-700'
    : state === 'OVER' ? 'border-amber-500 text-amber-700'
      : state === 'MATCHED' ? 'border-emerald-600 text-emerald-700'
        : 'border-gray-300 text-gray-500';
  return <div className={`mt-3 border-t-2 pt-2 ${tone}`} role="status" aria-live="polite">
    <p className="text-[11px] font-bold uppercase">{state || 'Difference'}</p>
    <p className="mt-0.5 text-base font-bold tabular-nums">{difference == null ? 'Enter counted cash' : state === 'MATCHED' ? amount(0) : `${state === 'SHORT' ? '-' : '+'} ${amount(Math.abs(difference))}`}</p>
  </div>;
}
