'use client';

import React from 'react';

export const CASH_DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 1];

const amount = (value) => `Rs ${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const count = (value) => Number(value || 0).toLocaleString('en-IN');

/** Sum a { denomination: quantity } map into its cash value. */
export function cashCountTotal(cashCount) {
  return Object.entries(cashCount || {}).reduce(
    (total, [denomination, quantity]) => total + Number(denomination) * Number(quantity || 0),
    0
  );
}

/**
 * The counted-cash denomination breakdown, rendered identically everywhere it
 * appears — day-close summary, Reports → Finance and Analytics — so the drawer
 * count always reads the same way.
 *
 * `cashCount` is the stored { denomination: quantity } map. Denominations that
 * were not counted stay visible but muted, so a reader can tell "none of these"
 * from "this row was never part of the count".
 */
export default function CashDenominationTable({
  cashCount,
  total = null,
  title = 'Counted Cash',
  emptyLabel = 'No denomination count was recorded.',
  className = '',
}) {
  if (!cashCount) return <p className={`text-xs text-gray-500 ${className}`}>{emptyLabel}</p>;
  const rows = CASH_DENOMINATIONS.map((denomination) => {
    const quantity = Number(cashCount[String(denomination)] || 0);
    return { denomination, quantity, value: denomination * quantity };
  });
  const grandTotal = total == null ? cashCountTotal(cashCount) : Number(total);

  return <div className={`overflow-x-auto ${className}`}>
    <table className="w-full text-sm">
      {title && <caption className="mb-2 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">{title}</caption>}
      <thead>
        <tr className="border-b border-gray-300 text-left text-[11px] uppercase tracking-wide text-gray-500">
          <th scope="col" className="py-1.5 pr-3 font-semibold">Name</th>
          <th scope="col" className="py-1.5 pr-3 text-right font-semibold">Count</th>
          <th scope="col" className="py-1.5 text-right font-semibold">Value</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {rows.map((row) => <tr key={row.denomination} className={row.quantity ? '' : 'text-gray-400'}>
          <td className="py-1.5 pr-3 font-medium tabular-nums">{count(row.denomination)}</td>
          <td className="py-1.5 pr-3 text-right tabular-nums">{count(row.quantity)}</td>
          <td className="py-1.5 text-right font-semibold tabular-nums">{amount(row.value)}</td>
        </tr>)}
      </tbody>
      <tfoot>
        <tr className="border-t-2 border-gray-950">
          <th scope="row" className="py-2 pr-3 text-left text-[11px] font-bold uppercase tracking-wide">Total</th>
          <td className="py-2 pr-3 text-right tabular-nums text-gray-500">{count(rows.reduce((sum, row) => sum + row.quantity, 0))}</td>
          <td className="py-2 text-right text-base font-bold tabular-nums">{amount(grandTotal)}</td>
        </tr>
      </tfoot>
    </table>
  </div>;
}
