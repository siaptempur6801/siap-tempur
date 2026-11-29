'use client'

import { adjustWalletAction } from '@/app/actions/admin-platform'
import AdminSubmitButton from '@/components/admin/AdminSubmitButton'
import { adminInputClass } from '@/components/admin/AdminUi'
import { Coins } from 'lucide-react'
import { useState, type ReactNode } from 'react'

const AMOUNT_PRESETS = [1, 5, 10, -1]
const REASON_PRESETS = ['Kompensasi gangguan', 'Bonus event', 'Koreksi saldo']

export default function WalletAdjustForm({
  userId,
  defaultWalletType = 'exam_token_cpns',
  walletOptions,
  returnTo,
  hiddenFields,
  className = 'mt-4 grid gap-3 rounded-lg border border-border bg-card p-4 xl:grid-cols-[1fr_1fr_1.6fr_auto]',
}: {
  userId: string
  defaultWalletType?: string
  walletOptions: ReadonlyArray<{ value: string; label: string }>
  returnTo?: string
  hiddenFields?: ReactNode
  className?: string
}) {
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')

  return (
    <form action={adjustWalletAction} className={className}>
      {hiddenFields}
      {returnTo ? <input type="hidden" name="return_to" value={returnTo} /> : null}
      <input type="hidden" name="user_id" value={userId} />
      <div className="space-y-1.5">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Jumlah
          </span>
          <input
            className={adminInputClass}
            name="amount"
            type="number"
            step="1"
            min="-1000000"
            max="1000000"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="mis. 10 atau -5"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {AMOUNT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${
                amount === String(preset)
                  ? 'border-primary bg-info-muted text-info'
                  : 'border-border bg-muted text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
            >
              {preset > 0 ? `+${preset}` : preset}
            </button>
          ))}
        </div>
        <span className="block text-[11px] font-medium text-muted-foreground">
          Positif menambah, negatif mengurangi. Maks 1.000.000.
        </span>
      </div>
      <label className="space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Tipe dompet
        </span>
        <select className={adminInputClass} name="wallet_type" defaultValue={defaultWalletType}>
          {walletOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className="space-y-1.5">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Alasan (wajib)
          </span>
          <input
            className={adminInputClass}
            name="reason"
            required
            minLength={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="mis. kompensasi gangguan tryout"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {REASON_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setReason(preset)}
              className="rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-start xl:pt-5">
        <AdminSubmitButton pendingLabel="Menyesuaikan...">
          <Coins size={16} />
          Sesuaikan
        </AdminSubmitButton>
      </div>
    </form>
  )
}
