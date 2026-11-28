import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const migrationsDir = resolve(__dirname, '../../supabase/migrations')

function normalize(sql: string) {
  return sql
    .replace(/--[^\n]*/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
}

describe('kontrak SQL bugfix 2026-11-29', () => {
  it('fulfill_paid_order mengganti order_id dan session_id saat registrasi lama berstatus cancelled', () => {
    const raw = readFileSync(
      resolve(migrationsDir, '20261129090000_fix_fulfill_paid_order_cancelled_registration.sql'),
      'utf8',
    )
    const sql = normalize(raw)
    expect(sql).toContain(
      "when lower(public.event_registrations.status) = 'cancelled' then excluded.order_id",
    )
    expect(sql).toContain(
      "when lower(public.event_registrations.status) = 'cancelled' then excluded.session_id",
    )
    expect(sql).toContain(
      'revoke all on function public.fulfill_paid_order (uuid, text, text, text, text, numeric, jsonb) from public, anon, authenticated;',
    )
    expect(sql).toContain(
      'grant execute on function public.fulfill_paid_order (uuid, text, text, text, text, numeric, jsonb) to service_role;',
    )
  })

  it('recalculate_event_rankings menyinkronkan event_registrations.status menjadi completed', () => {
    const raw = readFileSync(
      resolve(migrationsDir, '20261129091000_sync_event_registration_completed_in_ranking.sql'),
      'utf8',
    )
    const sql = normalize(raw)
    expect(sql).toContain("update public.event_registrations reg set status = 'completed'")
    expect(sql).toContain("not in ('completed', 'cancelled')")
    expect(sql).toContain(
      'revoke all on function public.recalculate_event_rankings (uuid) from authenticated;',
    )
    expect(sql).toContain(
      'grant execute on function public.recalculate_event_rankings (uuid) to service_role;',
    )
  })

  it('recalculate_leaderboard menghapus baris user saat v_ranked kosong dan p_user_id diisi', () => {
    const raw = readFileSync(
      resolve(migrationsDir, '20261129092000_fix_recalculate_leaderboard_user_prune.sql'),
      'utf8',
    )
    const sql = normalize(raw)
    expect(sql).toContain(
      'if p_user_id is null then return; end if; delete from public.leaderboard_entries le',
    )
    expect(sql).toContain(
      'revoke all on function public.recalculate_leaderboard (uuid, uuid) from authenticated;',
    )
    expect(sql).toContain(
      'grant execute on function public.recalculate_leaderboard (uuid, uuid) to service_role;',
    )
  })
})
