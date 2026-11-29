import fs from 'node:fs'
import path from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
}))

vi.mock('@/lib/utils/supabase/server', () => ({
  createClient: async () => ({ rpc: mocks.rpc }),
}))

import {
  ACTIVE_TOKEN_WALLET_TYPES,
  isActiveTokenWalletType,
  walletTypeLabel,
} from '@/lib/token-balance'
import { adminPlatformService } from '@/src/services/admin-platform.service'

function readRepoFile(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8')
}

function makeWalletRow(
  id: string,
  walletType: 'exam_token_cpns' | 'exam_token_tka',
  balance: number,
  updatedAt: string,
) {
  return {
    id,
    user_id: `user-${id}`,
    wallet_type: walletType,
    balance,
    full_name: `Pengguna ${id}`,
    email: `${id}@example.invalid`,
    updated_at: updatedAt,
  }
}

beforeEach(() => {
  mocks.rpc.mockReset()
})

describe('Penghapusan token legacy (exam_token)', () => {
  it('hanya mengizinkan dompet token aktif (CPNS & TKA) tanpa label Token (legacy)', () => {
    expect(ACTIVE_TOKEN_WALLET_TYPES).toEqual(['exam_token_cpns', 'exam_token_tka'])
    expect(isActiveTokenWalletType('exam_token_cpns')).toBe(true)
    expect(isActiveTokenWalletType('exam_token_tka')).toBe(true)
    expect(isActiveTokenWalletType('exam_token')).toBe(false)
    expect(isActiveTokenWalletType('')).toBe(false)
    expect(isActiveTokenWalletType(null)).toBe(false)

    expect(walletTypeLabel('exam_token_cpns')).toBe('Token CPNS')
    expect(walletTypeLabel('exam_token_tka')).toBe('Token TKA')
    expect(walletTypeLabel('exam_token')).toBe('exam_token')
  })

  it('getEntitlementOverview menyaring baris exam_token legacy', async () => {
    mocks.rpc.mockResolvedValueOnce({
      data: {
        wallets: [
          { wallet_type: 'exam_token', wallets: 426, balance: 0 },
          { wallet_type: 'exam_token_cpns', wallets: 426, balance: 5087 },
          { wallet_type: 'exam_token_tka', wallets: 12, balance: 30 },
        ],
        transactions_total: 87,
        transactions_30d: 10,
        vouchers_total: 6,
        vouchers_active: 4,
        voucher_claims: 307,
        entitlements_total: 15,
        entitlements_active: 10,
      },
      error: null,
    })

    const overview = await adminPlatformService.getEntitlementOverview()
    expect(overview.wallets).toEqual([
      { wallet_type: 'exam_token_cpns', wallets: 426, balance: 5087 },
      { wallet_type: 'exam_token_tka', wallets: 12, balance: 30 },
    ])
  })

  it('listWallets menggabungkan hanya CPNS & TKA, mengurutkan saldo lalu updated_at, dan mengembalikan kosong untuk exam_token', async () => {
    expect(await adminPlatformService.listWallets({ walletType: 'exam_token' })).toEqual({
      wallets: [],
      total: 0,
    })
    expect(mocks.rpc).not.toHaveBeenCalled()

    mocks.rpc.mockImplementation(async (fn: string, params: Record<string, unknown>) => {
      expect(fn).toBe('admin_list_wallets')
      if (params.p_wallet_type === 'exam_token_cpns') {
        return {
          data: {
            wallets: [
              makeWalletRow('cpns-low', 'exam_token_cpns', 5, '2026-11-01T10:00:00Z'),
              makeWalletRow('cpns-high', 'exam_token_cpns', 20, '2026-11-01T08:00:00Z'),
            ],
            total: 2,
          },
          error: null,
        }
      }
      if (params.p_wallet_type === 'exam_token_tka') {
        return {
          data: {
            wallets: [makeWalletRow('tka-mid', 'exam_token_tka', 20, '2026-11-01T12:00:00Z')],
            total: 1,
          },
          error: null,
        }
      }
      throw new Error(`Unexpected wallet type query: ${String(params.p_wallet_type)}`)
    })

    const result = await adminPlatformService.listWallets({ limit: 50, offset: 0 })
    expect(result.total).toBe(3)
    expect(result.wallets.map((w) => w.id)).toEqual(['tka-mid', 'cpns-high', 'cpns-low'])
    expect(mocks.rpc).toHaveBeenCalledTimes(2)
  })

  it('listWallets menangani deep pagination (offset = 200, limit = 50) di atas 200 baris', async () => {
    const cpnsAll = Array.from({ length: 210 }, (_, idx) =>
      makeWalletRow(`c-${idx}`, 'exam_token_cpns', 1000 - idx, '2026-11-01T10:00:00Z'),
    )
    const tkaAll = Array.from({ length: 60 }, (_, idx) =>
      makeWalletRow(`t-${idx}`, 'exam_token_tka', 990 - idx * 2, '2026-11-01T11:00:00Z'),
    )

    mocks.rpc.mockImplementation(async (_fn: string, params: Record<string, unknown>) => {
      const source = params.p_wallet_type === 'exam_token_cpns' ? cpnsAll : tkaAll
      const offset = Number(params.p_offset ?? 0)
      const limit = Number(params.p_limit ?? 50)
      return {
        data: {
          wallets: source.slice(offset, offset + limit),
          total: source.length,
        },
        error: null,
      }
    })

    const expected = [...cpnsAll, ...tkaAll]
      .sort((a, b) => {
        if (a.balance !== b.balance) return b.balance - a.balance
        return Date.parse(b.updated_at) - Date.parse(a.updated_at) || a.id.localeCompare(b.id)
      })
      .slice(200, 250)
      .map((w) => w.id)

    const page = await adminPlatformService.listWallets({ offset: 200, limit: 50 })
    expect(page.total).toBe(270)
    expect(page.wallets.map((w) => w.id)).toEqual(expected)
  })

  it('listWalletTransactions menolak exam_token tanpa memanggil RPC', async () => {
    const result = await adminPlatformService.listWalletTransactions({
      userId: 'user-1',
      walletType: 'exam_token',
    })
    expect(result).toEqual({ transactions: [], total: 0 })
    expect(mocks.rpc).not.toHaveBeenCalled()
  })

  it('audit sumber memastikan UI admin dan action tidak lagi menawarkan atau menerima token legacy', () => {
    for (const file of [
      'src/services/admin-platform.service.ts',
      'components/admin/domain/users/AccessWorkspace.tsx',
      'components/admin/domain/users/UserWorkspace.tsx',
    ]) {
      const content = readRepoFile(file)
      expect(content, file).not.toContain('Token (legacy)')
      expect(content, file).not.toMatch(/['"]exam_token['"]/)
    }

    const actions = readRepoFile('app/actions/admin-platform.ts')
    expect(actions).toContain('isActiveTokenWalletType')
    expect(actions).not.toMatch(/['"]exam_token['"]/)
  })
})
