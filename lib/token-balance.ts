/** Tipe dompet token yang aktif di platform (legacy `exam_token` sudah dipensiunkan). */
export const ACTIVE_TOKEN_WALLET_TYPES = ['exam_token_cpns', 'exam_token_tka'] as const

type ActiveTokenWalletType = (typeof ACTIVE_TOKEN_WALLET_TYPES)[number]

const WALLET_TYPE_LABELS: Record<ActiveTokenWalletType, string> = {
  exam_token_cpns: 'Token CPNS',
  exam_token_tka: 'Token TKA',
}

export function isActiveTokenWalletType(
  code: string | null | undefined,
): code is ActiveTokenWalletType {
  return code === 'exam_token_cpns' || code === 'exam_token_tka'
}

export function walletTypeLabel(code: string) {
  return isActiveTokenWalletType(code) ? WALLET_TYPE_LABELS[code] : code
}

/**
 * Saldo token bisa negatif setelah refund/chargeback untuk token yang sudah terpakai
 * (audit A-10, keputusan pemilik 2026-11-17). Peserta perlu tahu alasannya.
 */
export function negativeTokenBalanceNote(balance: number | null | undefined) {
  if (typeof balance !== 'number' || balance >= 0) return null
  return 'Saldo minus karena dana pembelian dikembalikan setelah tokennya terpakai. Pembelian berikutnya menutup selisih ini lebih dulu.'
}
