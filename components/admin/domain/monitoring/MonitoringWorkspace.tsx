import AdminMonitoringTable from '@/components/admin/AdminMonitoringTable'
import AdminPagination from '@/components/admin/AdminPagination'
import AdminTableToolbar from '@/components/admin/AdminTableToolbar'
import {
  AdminCard,
  AdminEmptyState,
  AdminMetric,
  AdminPage,
  AdminPageHeader,
  AdminSectionHeading,
  AdminStatusBadge,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '@/components/admin/AdminUi'
import AdminWorkspaceTabs from '@/components/admin/AdminWorkspaceTabs'
import MonitoringAssignmentScope from '@/components/admin/domain/monitoring/MonitoringAssignmentScope'
import { AdminErrorState } from '@/components/admin/feedback/AdminErrorState'
import { AdminBreadcrumbs } from '@/components/admin/navigation/AdminBreadcrumbs'
import Link from '@/components/admin/navigation/AdminLink'
import { formatDateTime } from '@/lib/admin-format'
import { adminPageSummary } from '@/lib/admin-pagination'
import { adminReturnUrl } from '@/lib/admin-return-url'
import { cn } from '@/lib/utils'
import { PERMISSIONS } from '@/src/auth/permissions'
import {
  getAdminMonitoring,
  listMonitoringTargets,
  type MonitoringParams,
} from '@/src/services/admin-monitoring.service'
import { authorizationService } from '@/src/services/authorization.service'

export default async function MonitoringPage({
  searchParams,
}: {
  searchParams: Promise<MonitoringParams>
}) {
  const params = await searchParams
  const actor = await authorizationService.requireAuthenticated()
  const canEvent = actor.permissions.includes(PERMISSIONS.EVENT_MANAGE)
  const canOrg = actor.permissions.includes(PERMISSIONS.ORGANIZATION_MANAGE)
  const canReport = actor.permissions.includes(PERMISSIONS.REPORT_READ)

  if (
    (params.event && !canEvent) ||
    (params.org && !canOrg) ||
    (!canEvent && !canOrg && !canReport)
  ) {
    return (
      <AdminPage>
        <AdminPageHeader
          title="Monitoring"
          description="Ringkasan aktivitas dan pantau progres distribusi."
        />
        <AdminCard>
          <AdminEmptyState
            title="Akses tidak tersedia"
            description="Hubungi pengelola untuk akses monitoring distribusi."
          />
        </AdminCard>
      </AdminPage>
    )
  }

  if (!canEvent && !canOrg) {
    return (
      <AdminPage>
        <AdminBreadcrumbs items={[{ label: 'Monitoring' }]} />
        <AdminPageHeader
          title="Monitoring"
          description="Ringkasan aktivitas dan laporan operasional."
        />
        <AdminWorkspaceTabs workspace="monitoring" permissions={actor.permissions} />
        <AdminCard>
          <AdminEmptyState
            title="Buka laporan"
            description="Lihat ringkasan aktivitas dan transaksi sesuai akses akun."
            action={
              <Link className={adminSecondaryButtonClass} href="/admin/monitoring/reports">
                Lihat laporan
              </Link>
            }
          />
        </AdminCard>
      </AdminPage>
    )
  }

  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value)
  }
  const self = `/admin/monitoring?${query}`

  if (!params.event && !(params.org && params.batch)) {
    const targets = await listMonitoringTargets({
      canEvent,
      canOrg,
      examId: params.exam,
    })
    const hasQuickTargets = targets.events.length > 0 || targets.batches.length > 0
    return (
      <AdminPage>
        <AdminBreadcrumbs items={[{ label: 'Monitoring' }]} />
        <AdminPageHeader
          title="Monitoring"
          description="Pilih event atau batch instansi langsung di bawah, atau buka Laporan untuk ringkasan lintas modul."
        />
        <AdminWorkspaceTabs workspace="monitoring" permissions={actor.permissions} />
        {hasQuickTargets ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {canEvent ? (
              <AdminCard className="p-5">
                <AdminSectionHeading
                  title="Event terbaru"
                  description="Buka monitoring peserta langsung dari event aktif atau terjadwal."
                  action={
                    <Link
                      className={adminSecondaryButtonClass}
                      href={params.exam ? `/admin/events?exam=${params.exam}` : '/admin/events'}
                    >
                      Event
                    </Link>
                  }
                />
                {targets.events.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Belum ada event aktif yang siap dipantau.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border">
                    {targets.events.map((ev) => (
                      <Link
                        key={ev.id}
                        href={`/admin/monitoring?event=${ev.id}${params.exam ? `&exam=${params.exam}` : ''}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-muted/70"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {ev.title}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {ev.starts_at ? formatDateTime(ev.starts_at) : 'Jadwal belum diatur'}
                          </div>
                        </div>
                        <AdminStatusBadge status={ev.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </AdminCard>
            ) : null}

            {canOrg ? (
              <AdminCard className="p-5">
                <AdminSectionHeading
                  title="Batch instansi terbaru"
                  description="Pilih batch untuk memantau progres peserta dan unduh XLSX."
                  action={
                    <Link
                      className={adminSecondaryButtonClass}
                      href={
                        params.exam
                          ? `/admin/organizations?exam=${params.exam}`
                          : '/admin/organizations'
                      }
                    >
                      Instansi
                    </Link>
                  }
                />
                {targets.batches.length === 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Belum ada batch instansi yang siap dipantau.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-border overflow-hidden rounded-lg border border-border">
                    {targets.batches.map((b) => (
                      <Link
                        key={b.id}
                        href={`/admin/monitoring?org=${b.organization_id}&batch=${b.id}${params.exam ? `&exam=${params.exam}` : ''}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-muted/70"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {b.organization_name} · {b.name}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            <span className="font-mono">{b.code}</span> · {b.participant_count}{' '}
                            peserta
                          </div>
                        </div>
                        <AdminStatusBadge status={b.status} />
                      </Link>
                    ))}
                  </div>
                )}
              </AdminCard>
            ) : null}
          </div>
        ) : (
          <AdminCard>
            <AdminEmptyState
              title="Pilih Event atau Instansi"
              description="Buka workspace distribusi, lalu pilih Pantau Peserta. Ringkasan tersedia di tab Laporan."
              action={
                <div className="flex flex-wrap gap-3">
                  {canEvent ? (
                    <Link
                      className={adminSecondaryButtonClass}
                      href={params.exam ? `/admin/events?exam=${params.exam}` : '/admin/events'}
                    >
                      Event
                    </Link>
                  ) : null}
                  {canOrg ? (
                    <Link
                      className={adminSecondaryButtonClass}
                      href={
                        params.exam
                          ? `/admin/organizations?exam=${params.exam}`
                          : '/admin/organizations'
                      }
                    >
                      Instansi
                    </Link>
                  ) : null}
                </div>
              }
            />
          </AdminCard>
        )}
      </AdminPage>
    )
  }

  let data
  try {
    data = await getAdminMonitoring(params)
  } catch {
    return <AdminErrorState noun="monitoring" retryHref={self} />
  }

  const context = data.context
  const hasNoBatchAssignments = Boolean(context.batch && context.assignments.length === 0)
  const back = adminReturnUrl(
    params.returnTo,
    context.event
      ? `/admin/events?event=${context.event.id}`
      : `/admin/organizations?org=${context.organization!.id}&batch=${context.batch!.id}&tab=assignments`,
  )
  const breadcrumbs = context.event
    ? [
        { label: 'Event', href: '/admin/events' },
        { label: context.event.title, href: back },
      ]
    : [
        { label: 'Instansi', href: '/admin/organizations' },
        {
          label: context.organization!.name,
          href: `/admin/organizations?org=${context.organization!.id}`,
        },
        { label: context.batch!.name, href: back },
        ...(context.assignment
          ? [{ label: context.assignment.exam_title || 'Penugasan', href: back }]
          : []),
      ]
  const metrics = [
    [
      context.event ? 'Peserta event' : context.assignment ? 'Peserta ditugaskan' : 'Peserta batch',
      data.summary.total,
      '',
    ],
    ['Belum Mulai', data.summary.notStarted, 'not_started'],
    ['Sedang Mengerjakan', data.summary.inProgress, 'in_progress'],
    ['Selesai', data.summary.completed, 'completed'],
  ] as const
  const activeStatus = params.status || ''
  function statusFilterHref(targetStatus: string) {
    const next = new URLSearchParams(query)
    next.delete('page')
    if (targetStatus) next.set('status', targetStatus)
    else next.delete('status')
    return `/admin/monitoring?${next}`
  }
  const queryParams = Object.fromEntries(query)

  return (
    <AdminPage>
      <AdminBreadcrumbs items={[...breadcrumbs, { label: 'Monitoring' }]} />
      <AdminPageHeader
        title="Monitoring Peserta"
        description={`${context.title}${context.batch ? ` · ${context.batch.name}` : ''}${context.assignment ? ` · ${context.assignment.exam_title}` : ''}`}
        action={
          <Link className={adminSecondaryButtonClass} href={self}>
            Perbarui
          </Link>
        }
      />
      <AdminWorkspaceTabs workspace="monitoring" permissions={actor.permissions} />

      {context.batch && context.assignments.length > 0 ? (
        <MonitoringAssignmentScope
          pathname="/admin/monitoring"
          params={params}
          assignments={context.assignments}
          returnTo={back}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {context.batch ? (
          <Link
            prefetch={false}
            className={adminSecondaryButtonClass}
            href={`/admin/organizations/export?org=${context.organization!.id}&batch=${context.batch.id}`}
          >
            Unduh XLSX
          </Link>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Diperbarui saat halaman dimuat. Pilih Perbarui untuk progres terbaru.
        </p>
      </div>

      {hasNoBatchAssignments ? (
        <AdminCard>
          <AdminEmptyState
            title="Belum ada penugasan assessment"
            description="Tugaskan assessment ke batch ini sebelum memantau progres peserta."
            action={
              <Link
                className={adminPrimaryButtonClass}
                href={`/admin/organizations/${context.organization!.id}/batches/${context.batch!.id}/assignments`}
              >
                Tugaskan assessment
              </Link>
            }
          />
        </AdminCard>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(([label, value, targetStatus]) => {
              const isSelected = activeStatus === targetStatus
              return (
                <Link key={label} href={statusFilterHref(targetStatus)} className="block">
                  <AdminMetric
                    label={label}
                    value={value}
                    className={cn(
                      'transition',
                      isSelected
                        ? 'border-primary bg-info-muted/30'
                        : 'hover:border-border/80 hover:bg-muted/40',
                    )}
                  />
                </Link>
              )
            })}
          </div>

          <AdminTableToolbar
            pathname="/admin/monitoring"
            search={params.q || ''}
            status={params.status}
            placeholder="Cari peserta..."
            statusOptions={[
              { value: 'not_started', label: 'Belum Mulai' },
              { value: 'in_progress', label: 'Sedang Mengerjakan' },
              { value: 'completed', label: 'Selesai' },
            ]}
            hiddenFields={{
              event: params.event,
              org: params.org,
              batch: params.batch,
              assignment: params.assignment,
              exam: params.exam,
              returnTo: back,
            }}
            resultCount={data.total}
          />

          <AdminCard>
            {data.rows.length ? (
              <AdminMonitoringTable data={data} params={queryParams} returnTo={self} />
            ) : (
              <AdminEmptyState
                title="Belum ada peserta yang cocok"
                description="Ubah filter, atau buka distribusi untuk mengelola peserta."
                action={
                  <Link className={adminSecondaryButtonClass} href={back}>
                    Kelola distribusi
                  </Link>
                }
              />
            )}
            {data.total > 0 ? (
              <AdminPagination
                pathname="/admin/monitoring"
                params={queryParams}
                summary={adminPageSummary(data.page, data.rows.length, data.total)}
                noun="peserta"
              />
            ) : null}
          </AdminCard>
        </>
      )}
    </AdminPage>
  )
}
