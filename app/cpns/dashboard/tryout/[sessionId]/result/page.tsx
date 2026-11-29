import { createV2Client } from '@/lib/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Target, Trophy, XCircle } from 'lucide-react'
import ResultReviewClient from '@/components/practice/ResultReviewClient'
import ResultXPWrapper from '@/components/practice/ResultXPWrapper'
import { practiceResultService } from '@/src/services/practice-result.service'
import { gamificationService } from '@/src/services/gamification.service'
import { cn } from '@/lib/utils'
import TrackedLink from '@/components/analytics/TrackedLink'
import PageHeader from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'

function formatDuration(
  startedAt: string | null,
  submittedAt: string | null,
  durationUsedSeconds?: number | null,
) {
  let seconds: number | null = null
  if (
    typeof durationUsedSeconds === 'number' &&
    Number.isFinite(durationUsedSeconds) &&
    durationUsedSeconds >= 0
  ) {
    seconds = Math.floor(durationUsedSeconds)
  } else if (startedAt && submittedAt) {
    seconds = Math.max(0, Math.floor((Date.parse(submittedAt) - Date.parse(startedAt)) / 1000))
  }
  if (seconds === null) return '-'
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes} menit ${rest} detik`
}

function resolveBackTarget(kind: string | null, from?: string, accessContext?: string | null) {
  if (accessContext === 'organization' || from === 'organization')
    return { href: '/cpns/dashboard/assignments', label: 'assignment' }
  if (from === 'riwayat') return { href: '/cpns/dashboard/riwayat', label: 'riwayat' }
  if (from === 'event' || kind === 'event') return { href: '/cpns/dashboard/event', label: 'event' }
  if (from === 'drilling-materi' || kind === 'drill')
    return { href: '/cpns/dashboard/drilling-materi', label: 'Latihan Fokus' }
  if (from === 'mini-tryout' || kind === 'mini_tryout')
    return { href: '/cpns/dashboard/mini-tryout', label: 'mini tryout' }
  return { href: '/cpns/dashboard/tryout', label: 'tryout' }
}

export default async function PracticeResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>
  searchParams: Promise<{ from?: string; completed?: string }>
}) {
  const { sessionId } = await params
  const { from, completed } = await searchParams
  const supabase = await createV2Client()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user)
    redirect(`/login?returnTo=${encodeURIComponent(`/cpns/dashboard/tryout/${sessionId}/result`)}`)

  const result = await practiceResultService.getResult(user.id, sessionId)
  if (!result) redirect('/cpns/dashboard/tryout')
  if (!['completed', 'COMPLETED', 'submitted', 'SUBMITTED'].includes(result.status)) {
    redirect(`/cpns/dashboard/tryout/${sessionId}`)
  }
  const xpInfo =
    completed === '1'
      ? await gamificationService.getAttemptReward(user.id, {
          score: result.totalScore,
          practiceKind: result.practiceKind,
        })
      : null

  const back = resolveBackTarget(result.practiceKind, from, result.accessContext)
  const answeredCount = result.answers.filter((answer) => Boolean(answer.option_id)).length
  const needsImprovement = result.passed === false
  const weakestSubject = [...result.subjectResults]
    .filter((subject) => subject.passed === false)
    .sort((a, b) => a.score / Math.max(1, a.maxScore) - b.score / Math.max(1, b.maxScore))[0]
  const nextPracticeHref = weakestSubject
    ? `/cpns/dashboard/drilling-materi#focused-${weakestSubject.code.toLowerCase()}`
    : '/cpns/dashboard/drilling-materi'
  const nextPracticeLabel = weakestSubject ? `Perkuat ${weakestSubject.code}` : 'Latihan Fokus'

  return (
    <ResultXPWrapper rewardKey={sessionId} xpInfo={xpInfo} showReward={completed === '1'}>
      <div
        data-experience-mode="learning"
        data-program="cpns"
        className="st-product space-y-6 font-body text-foreground"
      >
        <div className="space-y-6">
          <TrackedLink
            href={back.href}
            eventName="px_result_action"
            eventProperties={{
              program: 'cpns',
              surface: 'result',
              cta: `back_${back.label.replace(/\s+/g, '_')}`,
            }}
            className="st-focus inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground"
          >
            <ArrowLeft size={17} /> Kembali ke {back.label}
          </TrackedLink>

          <section className="st-card-md grid gap-6 bg-card p-5 sm:p-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
            <div>
              <PageHeader
                eyebrow={
                  <>
                    <Trophy size={15} aria-hidden="true" /> Hasil belajarmu
                  </>
                }
                title={
                  needsImprovement
                    ? 'Hasilnya sudah jelas. Sekarang perbaiki bagian yang lemah.'
                    : 'Sesi selesai. Gunakan hasil ini untuk langkah berikutnya.'
                }
                description="Lihat skor, rincian tiap bagian, lalu buka pembahasan untuk menentukan fokus latihan berikutnya."
              />
              {/* Keep one supportive cue; the score and recommendations remain the focus. */}
              <p className="mt-3 text-sm text-muted-foreground">
                Santai — hasil ini titik awal, bukan garis akhir. Satu perbaikan kecil hari ini
                sudah berarti.
              </p>
            </div>
            <div className="st-card flex flex-col items-center justify-center bg-muted/50 p-5 text-center">
              <div className="text-xs font-medium text-muted-foreground">Total skor</div>
              <div className="mt-1 text-4xl font-semibold tabular-nums text-foreground">
                {result.totalScore}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {result.percentage === null ? 'Persentase belum tersedia' : `${result.percentage}%`}
              </div>
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric
              icon={<Target size={18} />}
              label="Terjawab"
              value={`${answeredCount}/${result.answers.length}`}
            />
            <Metric
              icon={<Clock size={18} />}
              label="Waktu pengerjaan"
              value={formatDuration(
                result.startedAt,
                result.submittedAt,
                result.durationUsedSeconds,
              )}
            />
            <div className="st-card p-4 sm:col-span-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                {needsImprovement ? <XCircle size={18} /> : <CheckCircle2 size={18} />} Status
              </div>
              <div
                className={cn(
                  'mt-2 text-xl font-semibold sm:text-2xl',
                  needsImprovement
                    ? 'text-danger'
                    : result.passed === true
                      ? 'text-success'
                      : 'text-foreground',
                )}
              >
                {result.passed === null
                  ? 'Hasil tersimpan'
                  : result.passed
                    ? 'Target tercapai'
                    : 'Masih perlu diperkuat'}
              </div>
            </div>
          </section>

          {result.subjectResults.length > 0 && (
            <section aria-labelledby="section-results-title" className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Rincian hasil</p>
                <h2
                  id="section-results-title"
                  className="mt-1 text-lg font-semibold text-foreground sm:text-xl"
                >
                  Lihat bagian mana yang perlu perhatian.
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {result.subjectResults.map((subject) => (
                  <article key={subject.subjectId} className="st-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-semibold">{subject.code}</span>
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-1 text-xs font-medium',
                          subject.passed === false
                            ? 'bg-danger-muted text-danger'
                            : subject.passed === true
                              ? 'bg-success-muted text-success'
                              : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {subject.passed === null
                          ? 'Hasil tersimpan'
                          : subject.passed
                            ? 'Target tercapai'
                            : 'Perlu diperkuat'}
                      </span>
                    </div>
                    <div className="mt-4 text-2xl font-semibold tabular-nums">
                      {subject.score}
                      <span className="text-sm font-normal text-muted-foreground">
                        {' '}
                        / {subject.maxScore}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                      <Row label="Benar" value={subject.correctCount} />
                      <Row label="Salah" value={subject.wrongCount} />
                      <Row label="Belum dijawab" value={subject.unansweredCount} />
                      <Row label="Target minimum" value={subject.passingScore ?? '-'} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Langkah berikutnya</p>
              <h2 className="mt-1 text-lg font-semibold text-foreground sm:text-xl">
                Pilih satu fokus latihan berikutnya.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Jika ada bagian yang masih lemah, lanjutkan ke Latihan Fokus. Jika hasilmu sudah
                stabil, gunakan Mini Tryout atau Full Tryout berikutnya untuk mengukur ulang.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="lg">
                <TrackedLink
                  href={nextPracticeHref}
                  eventName="px_result_action"
                  eventProperties={{ program: 'cpns', surface: 'result', cta: 'focused_practice' }}
                >
                  {nextPracticeLabel} <ArrowRight size={17} />
                </TrackedLink>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/cpns/dashboard/mini-tryout">Mini Tryout</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/cpns/dashboard/riwayat">Lihat semua hasil</Link>
              </Button>
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Pembahasan</p>
              <h2 className="mt-1 text-lg font-semibold text-foreground sm:text-xl">
                Pahami jawabanmu satu per satu.
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Bandingkan jawabanmu dengan kunci dan pelajari pembahasan yang tersedia.
              </p>
            </div>
            {result.answers.length > 0 ? (
              <ResultReviewClient answers={result.answers} />
            ) : (
              <div className="st-card p-6 text-center text-muted-foreground">
                Belum ada soal yang bisa ditinjau dari sesi ini.
              </div>
            )}
          </section>
        </div>
      </div>
    </ResultXPWrapper>
  )
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="st-card p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-xl font-semibold tabular-nums text-foreground sm:text-2xl">
        {value}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span>{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}
