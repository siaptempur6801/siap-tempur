import { describe, expect, it } from 'vitest'
import { resolveEffectiveAssignmentWindow } from '@/src/services/organization-participant-assignment.service'

describe('resolveEffectiveAssignmentWindow', () => {
  it('mengambil irisan waktu mulai paling akhir dan batas akhir paling awal', () => {
    const result = resolveEffectiveAssignmentWindow({
      batchStartsAt: '2026-10-10T00:00:00.000Z',
      batchEndsAt: '2026-10-20T00:00:00.000Z',
      assignmentStartsAt: '2026-10-05T00:00:00.000Z',
      assignmentDueAt: '2026-10-25T00:00:00.000Z',
    })

    expect(result).toEqual({
      startsAt: '2026-10-10T00:00:00.000Z',
      dueAt: '2026-10-20T00:00:00.000Z',
    })
  })

  it('memakai jadwal assignment bila lebih ketat daripada jadwal batch', () => {
    const result = resolveEffectiveAssignmentWindow({
      batchStartsAt: '2026-10-01T00:00:00.000Z',
      batchEndsAt: '2026-10-30T00:00:00.000Z',
      assignmentStartsAt: '2026-10-05T00:00:00.000Z',
      assignmentDueAt: '2026-10-15T00:00:00.000Z',
    })

    expect(result).toEqual({
      startsAt: '2026-10-05T00:00:00.000Z',
      dueAt: '2026-10-15T00:00:00.000Z',
    })
  })

  it('menggunakan salah satu nilai jika pasangan lainnya null', () => {
    expect(
      resolveEffectiveAssignmentWindow({
        batchStartsAt: '2026-10-01T00:00:00.000Z',
        batchEndsAt: null,
        assignmentStartsAt: null,
        assignmentDueAt: '2026-10-15T00:00:00.000Z',
      }),
    ).toEqual({
      startsAt: '2026-10-01T00:00:00.000Z',
      dueAt: '2026-10-15T00:00:00.000Z',
    })
  })
})
