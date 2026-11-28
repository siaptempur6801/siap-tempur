import { describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(),
}))

vi.mock('@/lib/env', () => ({
  env: {
    supabaseUrl: () => 'https://example.supabase.co',
    supabaseAnonKey: () => 'anon-key',
  },
}))

import { GET, serializeInlineJs } from '@/app/auth/callback/route'

describe('/auth/callback HTML & script injection guard', () => {
  it('escapes <, >, & and line separators in serialized inline JS', () => {
    const escaped = serializeInlineJs('</script><meta http-equiv="refresh">&\u2028\u2029')
    expect(escaped).not.toContain('</script>')
    expect(escaped).not.toContain('<')
    expect(escaped).not.toContain('>')
    expect(escaped).toContain('\\u003c/script\\u003e')
    expect(escaped).toContain('\\u0026')
  })

  it('prevents </script> breakout from next query parameter in callback HTML shell', async () => {
    const payload = '/cpns?x=</script><meta http-equiv="refresh" content="0;url=https://evil.com">'
    const request = new NextRequest(
      `https://siaptempur.local/auth/callback?next=${encodeURIComponent(payload)}`,
    )

    const response = await GET(request)
    const html = await response.text()

    expect(response.status).toBe(200)
    expect(html).not.toContain('</script><meta')
    expect(html).toContain('\\u003c/script\\u003e\\u003cmeta')
  })
})
