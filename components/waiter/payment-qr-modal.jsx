'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2, QrCode, X } from 'lucide-react'

/** The uploaded codes present in a settings object, in the order they're offered. */
function codesFrom(source) {
  return [
    source?.esewa_qr_image && { key: 'esewa', label: 'eSewa / Fonepay', image: source.esewa_qr_image },
    source?.bank_qr_image && { key: 'bank', label: 'Bank QR', image: source.bank_qr_image },
  ].filter(Boolean)
}

/**
 * The payment QR the admin uploaded in Settings, shown full-screen so a waiter
 * can hold the tablet out to a guest instead of walking them to the counter.
 *
 * Pass a `bill` to make it bill-specific. The QR image itself is still the
 * static merchant code — nothing in this deployment issues a dynamic,
 * amount-encoded QR — so the amount is displayed beside it, large, for the
 * guest to type in. That is the part a printed placard cannot do: the guest
 * sees which bill they are paying and exactly how much is left on it, instead
 * of the waiter reciting a number from memory.
 *
 * Read-only either way. Nothing here records a payment; the cashier still
 * settles the bill once the guest shows their confirmation.
 */
export default function PaymentQrModal({ request, onClose, bill = null, settings = null }) {
  // The caller may already hold settings (the Bills page loads them for
  // printing), in which case there is nothing to wait for and the guest sees
  // the code immediately. An empty object means the caller's own settings have
  // not arrived yet rather than a deployment with no QR, so that falls back to
  // fetching instead of flashing "no QR uploaded".
  const hasProvided = Boolean(settings && Object.keys(settings).length)
  const provided = useMemo(
    () => (hasProvided ? { loading: false, error: '', codes: codesFrom(settings), restaurant: settings.restaurant_name || '' } : null),
    [hasProvided, settings]
  )
  const [fetched, setFetched] = useState({ loading: true, error: '', codes: [], restaurant: '' })
  const [active, setActive] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const state = provided || fetched

  useEffect(() => {
    if (hasProvided) return undefined
    let cancelled = false
    ;(async () => {
      try {
        const res = await request('/api/admin/settings')
        const body = await res.json()
        // GET /api/admin/settings answers { settings: { … } } — reading the
        // keys off the envelope found nothing and reported "no QR uploaded"
        // even when one was.
        const data = body.settings || body || {}
        if (cancelled) return
        setFetched({ loading: false, error: '', codes: codesFrom(data), restaurant: data.restaurant_name || '' })
      } catch {
        if (cancelled) return
        setFetched({ loading: false, error: 'Could not load the payment QR. Check the connection and try again.', codes: [], restaurant: '' })
      }
    })()
    return () => { cancelled = true }
  }, [request, attempt, hasProvided])

  // Escape closes, matching the other waiter sheets.
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const current = state.codes[active] || null
  // Only quote a figure when the caller actually knows one. Screens that hold
  // the bill's outstanding balance pass it; screens that don't show the code
  // alone rather than a number that might be stale or already part-paid.
  const raw = bill ? bill.balance ?? bill.total : null
  const amount = raw == null ? null : Number(raw)
  const settled = amount != null && amount <= 0

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Payment QR">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-slate-900">Scan to pay</p>
          {bill ? (
            <p className="truncate text-xs text-slate-500">
              {bill.billNumber || bill.orderNumber}
              {bill.tableNumber ? ` · Table ${bill.tableNumber}` : ''}
            </p>
          ) : (
            state.restaurant && <p className="truncate text-xs text-slate-500">{state.restaurant}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700"
          aria-label="Close payment QR"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/*
       * The number the guest has to key in, set above the code where they will
       * be looking anyway. Kept out of the QR because the QR does not carry it.
       */}
      {amount != null && (
        <div className={`px-4 py-3 text-center ${settled ? 'bg-emerald-50' : 'bg-slate-900'}`}>
          {settled ? (
            <p className="text-sm font-semibold text-emerald-800">This bill is already settled — nothing left to pay.</p>
          ) : (
            <>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-300">Amount to enter</p>
              <p className="text-3xl font-bold tabular-nums text-white">Rs {amount.toFixed(2)}</p>
              {bill.balance != null && bill.total != null && Number(bill.total) !== amount && (
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Balance on a bill of Rs {Number(bill.total || 0).toFixed(2)}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {state.codes.length > 1 && (
        <div className="flex gap-2 px-4 pt-3">
          {state.codes.map((code, index) => (
            <button
              key={code.key}
              type="button"
              onClick={() => setActive(index)}
              className={`h-10 flex-1 rounded-xl text-sm font-semibold ${index === active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {code.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col items-center justify-center p-4">
        {state.loading ? (
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        ) : state.error ? (
          <div className="text-center">
            <p className="text-sm text-rose-700">{state.error}</p>
            <button type="button" onClick={() => { setFetched((s) => ({ ...s, loading: true, error: '' })); setAttempt((n) => n + 1) }} className="mt-3 h-11 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white">Try again</button>
          </div>
        ) : !current ? (
          <div className="max-w-sm text-center">
            <QrCode className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No payment QR has been uploaded yet.</p>
            <p className="mt-1 text-xs text-slate-500">An admin adds it in Settings → Payment QR. Until then, use the printed code.</p>
          </div>
        ) : (
          <>
            {/* Sized to fill a tablet screen — a guest scans this from arm's length. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image}
              alt={current.label}
              className={`w-auto max-w-full rounded-2xl border border-slate-200 object-contain p-2 ${amount != null ? 'max-h-[54vh]' : 'max-h-[70vh]'}`}
            />
            <p className="mt-4 text-sm font-semibold text-slate-900">{current.label}</p>
            <p className="mt-1 max-w-sm text-center text-xs text-slate-500">
              {amount != null
                ? 'The guest enters the amount above themselves. Check their payment confirmation before the cashier closes this bill.'
                : 'The guest enters the amount themselves. Check their payment confirmation before the cashier closes the bill.'}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
