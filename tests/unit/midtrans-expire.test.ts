import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/env', () => ({
  env: {
    midtransIsProduction: () => false,
    midtransApiBaseUrl: () => 'https://api.sandbox.midtrans.com',
    midtransServerKey: () => 'SB-Mid-server-test-key',
    midtransClientKey: () => 'SB-Mid-client-test-key',
  },
}))

vi.mock('@/lib/logger', () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}))

import { expireTransaction } from '@/lib/midtrans'

describe('midtrans expireTransaction status_code handling', () => {
  const originalFetch = globalThis.fetch

  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('returns true on HTTP 200 with status_code 200 or 407', async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status_code: '200', transaction_status: 'expire' }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status_code: '407', transaction_status: 'expire' }), {
          status: 200,
        }),
      ) as typeof fetch

    await expect(expireTransaction('ORD-1')).resolves.toBe(true)
    await expect(expireTransaction('ORD-2')).resolves.toBe(true)
  })

  it('returns false on 404 HTTP or application status_code 404', async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response('Not found', { status: 404 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status_code: '404' }), { status: 200 }),
      ) as typeof fetch

    await expect(expireTransaction('ORD-404-HTTP')).resolves.toBe(false)
    await expect(expireTransaction('ORD-404-JSON')).resolves.toBe(false)
  })

  it('throws on HTTP 200 with status_code 412 (already paid / cannot expire)', async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status_code: '412',
          status_message: 'Merchant cannot modify the status of the transaction',
        }),
        { status: 200 },
      ),
    ) as typeof fetch

    await expect(expireTransaction('ORD-PAID')).rejects.toThrow(/412/)
  })
})
