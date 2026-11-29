import {
  AdminCard,
  AdminEmptyState,
  AdminPage,
  AdminPageHeader,
  AdminRowActions,
  AdminSectionHeading,
  AdminStatusBadge,
  AdminTh,
  adminSecondaryButtonClass,
  adminTableActionClass,
  adminTableHeadClass,
} from '@/components/admin/AdminUi'
import { AdminDataTable } from '@/components/admin/data-display/AdminDataTable'
import { AdminBreadcrumbs } from '@/components/admin/navigation/AdminBreadcrumbs'
import { PERMISSIONS } from '@/src/auth/permissions'
import { cpnsContentAudit } from '@/src/services/admin-content-readiness.service'
import { authorizationService } from '@/src/services/authorization.service'
import Link from '@/components/admin/navigation/AdminLink'
export const dynamic = 'force-dynamic'
export default async function ContentReadinessPage() {
  const actor = await authorizationService.requireAuthenticated()
  if (
    !actor.permissions.some((p) =>
      (
        [
          PERMISSIONS.QUESTION_MANAGE,
          PERMISSIONS.CONTENT_REVIEW,
          PERMISSIONS.PRODUCT_MANAGE,
          PERMISSIONS.EXAM_MANAGE,
        ] as string[]
      ).includes(p),
    )
  )
    return (
      <AdminPage>
        <AdminPageHeader title="Kesiapan konten" />
        <AdminCard>
          <AdminEmptyState
            title="Akses tidak tersedia"
            description="Akun ini tidak memiliki permission kesiapan konten."
          />
        </AdminCard>
      </AdminPage>
    )
  const audit = await cpnsContentAudit()
  return (
    <AdminPage>
      <AdminBreadcrumbs items={[{ label: 'Konten' }, { label: 'Kesiapan konten CPNS' }]} />
      <AdminPageHeader
        title="Kesiapan konten"
        description={`Snapshot audit production CPNS · ${audit.date}. Angka ini berasal dari manifest review, bukan katalog live pada environment saat ini.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {actor.permissions.includes(PERMISSIONS.QUESTION_MANAGE) ? (
              <Link
                className={adminSecondaryButtonClass}
                href="/admin/content/questions?program=CPNS&track=SKD"
              >
                Bank soal
              </Link>
            ) : null}
            {actor.permissions.includes(PERMISSIONS.CONTENT_REVIEW) ? (
              <Link
                className={adminSecondaryButtonClass}
                href="/admin/content/review?program=CPNS&track=SKD"
              >
                Review
              </Link>
            ) : null}
            {actor.permissions.includes(PERMISSIONS.EXAM_MANAGE) ? (
              <Link
                className={adminSecondaryButtonClass}
                href="/admin/assessments?program=CPNS&track=SKD"
              >
                Assessment
              </Link>
            ) : null}
          </div>
        }
      />
      <AdminCard className="overflow-hidden">
        <div className="border-b border-border p-5">
          <AdminSectionHeading title="Assessment" />
        </div>
        <AdminDataTable className="w-full min-w-[650px] text-sm">
          <thead className={adminTableHeadClass}>
            <tr>
              {[
                'Assessment',
                'Disetujui',
                'Aset terblokir',
                'Perlu review',
                'Kesiapan',
                'Aksi',
              ].map((c) => (
                <AdminTh key={c}>{c}</AdminTh>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {audit.assessments.map((a) => (
              <tr key={a.name}>
                <td className="px-5 py-4 font-semibold">{a.name}</td>
                <td className="px-4">
                  {a.approved} / {a.total}
                </td>
                <td className="px-4">{a.blockedAsset}</td>
                <td className="px-4">{a.needsReview}</td>
                <td className="px-4">
                  <AdminStatusBadge
                    status={a.approved === a.total && a.frozen ? 'ready' : 'unavailable'}
                    label={a.approved === a.total && a.frozen ? 'READY' : 'HOLD'}
                  />
                </td>
                <td className="px-5">
                  {actor.permissions.includes(PERMISSIONS.EXAM_MANAGE) ? (
                    <AdminRowActions>
                      <Link
                        className={adminTableActionClass}
                        href={`/admin/assessments?${new URLSearchParams({ program: 'CPNS', track: 'SKD', search: a.name })}`}
                      >
                        Lihat Assessment
                      </Link>
                    </AdminRowActions>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </AdminDataTable>
        <p className="border-t border-border p-5 text-sm text-muted-foreground">
          READY menunjukkan manifest konten siap. Aktivasi assessment dan produk tetap memerlukan
          konfigurasi, Technical QA, dan uji peserta yang disetujui.
        </p>
      </AdminCard>
      <AdminCard className="overflow-hidden">
        <div className="border-b border-border p-5">
          <AdminSectionHeading
            title={`Drill · ${audit.readyNodes} / ${audit.totalNodes} materi siap`}
            description={`${audit.totalNodes - audit.nodes.length} materi lainnya belum memiliki manifest kesiapan dan belum dapat dinyatakan siap. Materi parsial tersedia sebagai konten terbatas. Cakupan drill tetap HOLD sampai seluruh materi memenuhi gate.`}
          />
        </div>
        <AdminDataTable className="w-full min-w-[650px] text-sm">
          <thead className={adminTableHeadClass}>
            <tr>
              {['Materi', 'Disetujui', 'Status', 'Langkah berikutnya', 'Aksi'].map((c) => (
                <AdminTh key={c}>{c}</AdminTh>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {audit.nodes.map((n) => (
              <tr key={n.node_code}>
                <td className="px-5 py-4 font-semibold">{n.node_name}</td>
                <td className="px-4">{n.approved_unique_questions} / 30</td>
                <td className="px-4">
                  <AdminStatusBadge
                    status={n.state === 'FROZEN_V1_READY' ? 'ready' : 'unavailable'}
                    label={n.state === 'FROZEN_V1_READY' ? 'READY' : 'UNAVAILABLE'}
                  />
                </td>
                <td className="px-4 text-xs text-muted-foreground">
                  {n.state === 'FROZEN_V1_READY'
                    ? 'Konfigurasi assessment dan validasi uji peserta.'
                    : 'Lengkapi konten dan review sebelum digunakan.'}
                </td>
                <td className="px-5">
                  {actor.permissions.includes(PERMISSIONS.CONTENT_REVIEW) ? (
                    <AdminRowActions>
                      <Link
                        className={adminTableActionClass}
                        href="/admin/content/review?program=CPNS&track=SKD"
                      >
                        Buka Review
                      </Link>
                    </AdminRowActions>
                  ) : actor.permissions.includes(PERMISSIONS.QUESTION_MANAGE) ? (
                    <AdminRowActions>
                      <Link
                        className={adminTableActionClass}
                        href="/admin/content/questions?program=CPNS&track=SKD"
                      >
                        Bank Soal
                      </Link>
                    </AdminRowActions>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </AdminDataTable>
        <p className="border-t border-border p-5 text-sm text-warning">
          Aset terblokir: aset belum tersedia untuk production. Perbaiki aset melalui alur review,
          kemudian verifikasi versi konten.
        </p>
      </AdminCard>
    </AdminPage>
  )
}
