import fs from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AdminDurationSecondsInput from '@/components/admin/AdminDurationSecondsInput'
import { AdminFeedbackBanner, AdminMetric } from '@/components/admin/AdminUi'
import { resolveAdminPageContext } from '@/lib/admin-nav'

function readRepoFile(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8')
}

describe('Admin UI flows audit', () => {
  it('resolveAdminPageContext memetakan program/track secara valid', () => {
    expect(resolveAdminPageContext('TKA', undefined)).toEqual({ program: 'TKA', track: 'SMP' })
    expect(resolveAdminPageContext('CPNS', undefined)).toEqual({ program: 'CPNS', track: 'SKD' })
    expect(resolveAdminPageContext('TKA', 'SKD')).toEqual({ program: 'TKA', track: 'SMP' })
    expect(resolveAdminPageContext('TKA', 'SMA')).toEqual({ program: 'TKA', track: 'SMA' })
    expect(resolveAdminPageContext(undefined, undefined, { program: 'TKA', track: 'SMP' })).toEqual(
      {
        program: 'TKA',
        track: 'SMP',
      },
    )
  })

  it('AdminFeedbackBanner memakai warna semantic yang tepat dan AdminMetric mendukung className', () => {
    const okHtml = renderToStaticMarkup(<AdminFeedbackBanner ok="Tersimpan" />)
    expect(okHtml).toContain('text-success')
    expect(okHtml).not.toContain('text-muted-foreground')
    expect(okHtml).toContain('role="status"')

    const errHtml = renderToStaticMarkup(<AdminFeedbackBanner error="Gagal" />)
    expect(errHtml).toContain('text-danger')
    expect(errHtml).toContain('role="alert"')

    const metricHtml = renderToStaticMarkup(
      <AdminMetric label="Total" value={42} className="border-primary bg-info-muted/30" />,
    )
    expect(metricHtml).toContain('border-primary')
    expect(metricHtml).toContain('42')
  })

  it('AdminDurationSecondsInput menampilkan konversi menit/jam dan preset cepat', () => {
    const html = renderToStaticMarkup(
      <AdminDurationSecondsInput defaultValue={5400} placeholder="5400" />,
    )
    expect(html).toContain('= 1 jam 30 menit')
    expect(html).toContain('15 mnt')
    expect(html).toContain('60 mnt')
    expect(html).toContain('110 mnt')
  })

  it('AccessWorkspace memakai LIST_PAGE_SIZE untuk pagination, tabs section, bebas typo, dan punya breadcrumbs', () => {
    const source = readRepoFile('components/admin/domain/users/AccessWorkspace.tsx')
    expect(source).toContain('AdminBreadcrumbs')
    expect(source).toContain('AdminTabs')
    expect(source).toContain("activeSection === 'wallets'")
    expect(source).toContain("activeSection === 'vouchers'")
    expect(source).toContain("activeSection === 'entitlements'")
    expect(source).toMatch(/wallets\.total,\s*LIST_PAGE_SIZE/)
    expect(source).toMatch(/entitlements\.total,\s*LIST_PAGE_SIZE/)
    expect(source).not.toContain('mem bolehkannya')
  })

  it('app/admin/error.tsx mencocokkan route spesifik hasil sebelum /monitoring', () => {
    const source = readRepoFile('app/admin/error.tsx')
    const resultsIndex = source.indexOf("'/monitoring/results'")
    const monitoringIndex = source.indexOf("'/monitoring'")
    expect(resultsIndex).toBeGreaterThan(-1)
    expect(monitoringIndex).toBeGreaterThan(resultsIndex)
  })

  it('ReviewQuestionWorkspace mendukung klaim dan review langsung 1-klik (auto_claim)', () => {
    const source = readRepoFile('components/admin/domain/content/ReviewQuestionWorkspace.tsx')
    const actionSource = readRepoFile('app/actions/content-review.ts')
    expect(source).toContain('canClaim')
    expect(source).not.toContain('canClaim && !canAssignOthers')
    expect(source).toContain('autoClaim={!canReview && canClaim}')
    expect(actionSource).toContain("text(form, 'auto_claim') === '1'")
  })

  it('MonitoringWorkspace menyediakan quick picker tanpa menghilangkan tautan Event/Instansi', () => {
    const source = readRepoFile('components/admin/domain/monitoring/MonitoringWorkspace.tsx')
    expect(source).toContain('listMonitoringTargets')
    expect(source).toMatch(/>\s*Event\s*</)
    expect(source).toMatch(/>\s*Instansi\s*</)
  })

  it('QuestionOptionsEditor menormalkan multi-kunci saat beralih ke single_choice', () => {
    const source = readRepoFile('components/admin/QuestionOptionsEditor.tsx')
    expect(source).toContain("questionType !== 'single_choice'")
    expect(source).toContain('onChangeRef.current')
  })

  it('Form admin utama sudah disederhanakan tanpa wizard bertahap, review gate, atau view read-only ganda', () => {
    const eventForm = readRepoFile('components/admin/EventWorkflowForm.tsx')
    expect(eventForm).not.toContain('Tahapan pembuatan event')
    expect(eventForm).not.toContain('activeStep')

    const batchExamPanel = readRepoFile('components/admin/BatchExamPanel.tsx')
    expect(batchExamPanel).not.toContain('Review Penugasan')
    expect(batchExamPanel).toContain('Jadwalkan assessment')

    const assessmentForm = readRepoFile('components/admin/domain/assessment/AssessmentForm.tsx')
    expect(assessmentForm).not.toContain('Edit konfigurasi')

    const settings = readRepoFile('components/admin/domain/settings/SettingsWorkspace.tsx')
    expect(settings).toContain('upsertFeatureFlagAction')
    expect(settings).toContain('Pengaturan baru')
    expect(settings).toContain('Katalog fitur (rujukan)')

    const overview = readRepoFile('app/admin/AdminOverview.tsx')
    expect(overview).toContain('Aksi cepat')
  })

  it('Perbaikan bug & konsistensi UI admin (anti duplikat aksi, tabs, border, perataan, dan warna semantik)', () => {
    const questionsPanel = readRepoFile('components/admin/AdminQuestionsPanel.tsx')
    expect(questionsPanel.match(/aria-label=\{`Ubah soal \$\{code\}`\}/g)?.length).toBe(2)
    expect(questionsPanel.match(/href=\{editHref\('questions', id\)\}/g)?.length).toBe(2)

    const workspaceTabs = readRepoFile('components/admin/AdminWorkspaceTabs.tsx')
    expect(workspaceTabs).not.toMatch(/'q',\s*\r?\n?\s*'status',\s*\r?\n?\s*'page'/)

    const adminUi = readRepoFile('components/admin/AdminUi.tsx')
    expect(adminUi).toContain('rounded-lg border border-border bg-card')
    expect(adminUi).toContain("align = 'left'")

    const globalsCss = readRepoFile('app/globals.css')
    expect(globalsCss).not.toMatch(
      /\.admin-data-table \.admin-table-row-actions\s*\{[^}]*justify-content:\s*flex-start/,
    )

    const orderDetail = readRepoFile('app/admin/commerce/orders/[orderId]/page.tsx')
    expect(orderDetail).toContain('adminStatusLabel(syncStatus)')

    for (const file of [
      'components/admin/ReviewBatchPanel.tsx',
      'components/admin/QuestionBankForm.tsx',
      'components/admin/QuestionOptionsEditor.tsx',
      'components/admin/ParticipantImportPanel.tsx',
      'components/admin/domain/content/ReviewQuestionWorkspace.tsx',
      'components/admin/domain/monitoring/ReportsWorkspace.tsx',
      'components/admin/domain/organization/OrganizationWorkspace.tsx',
      'components/admin/domain/settings/SettingsWorkspace.tsx',
    ]) {
      const src = readRepoFile(file)
      expect(src, file).not.toMatch(
        /\b(text-blue-900|text-blue-950|text-amber-900|text-red-900|text-emerald-900|from-blue-50|bg-slate-200)\b/,
      )
    }
  })
})
