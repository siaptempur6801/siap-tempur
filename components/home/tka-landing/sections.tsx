import Link from 'next/link'
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  School,
  Sparkles,
} from 'lucide-react'
import { Mascot, MascotPair } from '@/components/brand/Mascot'
import { Doodle, MascotBubble, Sticker, WashiTape } from '@/components/brand/playful'
import { LandingFooter } from '@/components/home/landing/sections'
import TkaHeroPreview from '@/components/home/tka-landing/TkaHeroPreview'
import TkaSurfaceLink from '@/components/tka/TkaSurfaceLink'
import InPageLink from '@/components/marketing/InPageLink'
import { isTkaLevelAvailable } from '@/src/tka/context'
import {
  tkaBenefitCards,
  tkaChecks,
  tkaCycleRibbon,
  tkaCycleSteps,
  tkaFaqs,
  tkaSubjectCards,
} from './content'

/**
 * Seksi landing publik `/tka`.
 *
 * Mengikuti bahasa visual landing utama (`/`): brand navy/blue/amber/peach/emerald, Poppins,
 * maskot Tama & Tara, dan primitif playful — dengan isi yang khusus TKA.
 */

/**
 * Tautan CTA landing TKA. Tujuan di dalam `/tka` (mis. dashboard TKA) harus berupa navigasi
 * dokumen penuh karena permukaan marketing dan aplikasi memakai layout yang sama — lihat
 * `components/tka/TkaSurfaceLink.tsx`.
 */
function CtaLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
}) {
  if (href.startsWith('/tka')) {
    return (
      <TkaSurfaceLink href={href} className={className}>
        {children}
      </TkaSurfaceLink>
    )
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

type TkaCtaProps = {
  primaryHref: string
  /** Label utama — hanya dipakai hero. */
  primaryLabel: string
  /** Label untuk seksi tanya jawab. */
  altLabel: string
  /** Label untuk kartu CTA penutup. */
  finalLabel: string
}

export function TkaHero({ primaryHref, primaryLabel }: TkaCtaProps) {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-32 md:px-8 md:pb-24 md:pt-36">
      <div
        aria-hidden="true"
        className="st-grid-paper pointer-events-none absolute inset-x-0 top-0 h-152 mask-b-from-55%"
      />
      <div
        className="pointer-events-none absolute -left-24 top-40 h-52 w-52 rounded-full border-2 border-dashed border-amber-400 bg-(--st-yellow-soft)"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 top-24 h-56 w-48 rotate-12 rounded-st-2xl border-2 border-dashed border-emerald-300 bg-(--st-green-soft)"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="st-kicker">
              <GraduationCap size={15} /> Jalur Sekolah · SD · SMP · SMA
            </div>
            <Sticker tone="amber" rotate="right" className="hover-wiggle">
              Gratis buat mulai
            </Sticker>
          </div>
          <h1 className="st-heading-display mt-6 max-w-4xl text-5xl sm:text-6xl md:text-7xl">
            Persiapan TKA untuk{' '}
            <span className="st-marker text-blue-700">setiap jenjang belajar.</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Doodle variant="squiggle" className="hidden md:block" />
            <span className="font-script text-lg font-bold text-gray-600 md:text-xl">
              Dari fondasi dasar sampai siap ujian sekolah.
            </span>
          </div>
          <p className="st-muted mt-5 max-w-2xl text-lg font-semibold leading-relaxed md:text-xl">
            Mulai dari SD, lanjut ke SMP, hingga SMA dalam satu lingkungan belajar. Kerjakan latihan
            dan tryout, pahami hasilnya, lalu perbaiki bagian yang masih lemah.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CtaLink
              href={primaryHref}
              className="st-button inline-flex min-h-12 items-center gap-2 bg-blue-600 px-5 py-3 font-black text-white"
            >
              {primaryLabel} <ArrowRight size={18} />
            </CtaLink>
            <InPageLink
              href="#jenjang-tka"
              className="st-focus inline-flex min-h-12 items-center rounded-xl border-2 border-(--st-ink) bg-white px-4 py-3 font-black text-(--st-ink) transition-colors hover:bg-(--st-yellow-soft)"
            >
              Pilih jenjang
            </InPageLink>
            <Doodle variant="star" className="hidden -rotate-12 md:block" />
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-gray-700">
            {tkaChecks.map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" /> {item}
              </span>
            ))}
          </div>

          <div className="mt-9 hidden items-end gap-4 sm:flex">
            <MascotBubble name="tama" size="sm" bubbleTone="blue" priority className="flex-1">
              Hai! Aku <b>Tama</b> — ini <b>Tara</b>. Kita latih bagian yang paling perlu dulu, ya:
              pelan-pelan tapi konsisten.
            </MascotBubble>
            <Mascot
              name="tara"
              size="sm"
              tone="plain"
              priority
              className="hidden shrink-0 md:inline-flex animate-bob"
            />
          </div>
        </div>

        <TkaHeroPreview />
      </div>
    </section>
  )
}

export function TkaBenefits() {
  return (
    <section id="manfaat-tka" className="scroll-mt-28 px-4 pb-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="st-grid-dark rounded-2xl border-2 border-(--st-ink) bg-(--brand-ink) px-4 py-4 text-white st-shadow-md md:px-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-(--brand-amber)/50 bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-widest text-(--brand-ink)">
              Alur belajar lintas jenjang
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {tkaCycleRibbon.map((item, index) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-black text-white">
                    <span className="font-mono text-[10px] text-(--brand-amber-300)">
                      0{index + 1}
                    </span>
                    {item}
                  </span>
                  {index < tkaCycleRibbon.length - 1 && (
                    <ArrowRight size={14} className="hidden text-blue-200/70 md:block" />
                  )}
                </div>
              ))}
            </div>
            <span className="hidden items-center gap-1.5 font-script text-sm font-bold text-(--brand-amber-200) xl:inline-flex">
              <RotateCcw size={14} /> Ulangi tiap topik
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-white p-6 st-shadow-md md:p-8">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-2 border-dashed border-blue-200 bg-(--st-blue-soft)"
            aria-hidden="true"
          />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="st-kicker">Kenapa di SiapTempur</div>
              <h2 className="st-heading-display mt-4 text-3xl md:text-4xl">
                Belajar yang menyesuaikan tingkatmu, bukan sebaliknya.
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {tkaBenefitCards.map(({ number, icon: Icon, title, text, surface }) => (
                  <article
                    key={title}
                    className="st-card-hover rounded-2xl border-2 border-(--st-ink)/15 bg-(--st-paper) p-4 hover:bg-white md:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 border-(--st-ink) shadow-[2px_2px_0_var(--st-ink)] ${surface}`}
                      >
                        <Icon size={19} />
                      </div>
                      <span className="font-mono text-xs font-bold text-gray-500">{number}</span>
                    </div>
                    <h3 className="mt-3.5 font-black text-(--st-ink)">{title}</h3>
                    <p className="st-muted mt-1 text-sm font-semibold leading-relaxed">{text}</p>
                  </article>
                ))}
              </div>
            </div>
            <MascotBubble
              name="tara"
              size="sm"
              side="right"
              bubbleTone="peach"
              className="hidden lg:flex"
              bubbleClassName="max-w-52"
            >
              Nggak perlu nunggu siap. Mulai dari satu sesi pendek dulu.
            </MascotBubble>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Kartu jenjang — mempertahankan kontrak spec: teks `TKA SD`/`TKA SMP`/`TKA SMA` persis satu kali,
 * dan tautan `TKA SD/SMP/SMA … Buka jenjang` → `/tka/sd|smp|sma`.
 */
export function TkaLevels() {
  return (
    <section
      id="jenjang-tka"
      className="st-grid-paper scroll-mt-28 border-y-2 border-(--st-ink) bg-white px-4 py-16 md:px-8 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <div className="st-kicker">Pilih jenjang</div>
            <Sticker tone="green" rotate="left" className="hover-wiggle">
              3 jenjang aktif
            </Sticker>
          </div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
            Satu fondasi belajar, tiga tahap perjalanan.
          </h2>
          <p className="st-muted mt-4 text-lg font-semibold leading-relaxed">
            Setiap jenjang memiliki jalur belajar tersendiri agar materi, hasil, dan progres tetap
            sesuai kebutuhanmu.
          </p>
          <p className="mt-3 font-script text-xl font-bold text-blue-700">
            Klik kartu jenjang untuk langsung masuk ↓
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <PublicLevelCard
            href="/tka/sd"
            level="SD"
            title="TKA SD"
            description="Bangun fondasi literasi dan numerasi melalui latihan yang terarah sejak jenjang dasar."
            highlights={['Literasi Dasar', 'Numerasi']}
            icon={<School size={24} />}
            tone="amber"
            available={isTkaLevelAvailable('SD')}
            rotate="lg:rotate-[-0.6deg]"
          />
          <PublicLevelCard
            href="/tka/smp"
            level="SMP"
            title="TKA SMP"
            description="Perkuat Bahasa Indonesia dan Matematika lewat latihan, tryout, serta pembahasan."
            highlights={['Bahasa Indonesia', 'Matematika']}
            icon={<BookOpenCheck size={24} />}
            tone="blue"
            available={isTkaLevelAvailable('SMP')}
            rotate="lg:rotate-[0.6deg]"
          />
          <PublicLevelCard
            href="/tka/sma"
            level="SMA"
            title="TKA SMA"
            description="Siapkan kemampuan akademik sesuai jenjang dan pilihan mata pelajaran yang tersedia."
            highlights={['Mapel Akademik', 'Penalaran']}
            icon={<GraduationCap size={24} />}
            tone="green"
            available={isTkaLevelAvailable('SMA')}
            rotate="lg:rotate-[-0.6deg]"
          />
        </div>
      </div>
    </section>
  )
}

export function TkaFlow({ primaryHref }: TkaCtaProps) {
  return (
    <section id="alur-tka" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-wrap items-center gap-3">
              <div className="st-kicker">Cara kerjanya</div>
              <Sticker tone="blue" rotate="left" className="hover-wiggle">
                4 langkah
              </Sticker>
            </div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Dari latihan pertama sampai perbaikan.
            </h2>
            <p className="mt-3 font-script text-xl font-bold text-blue-700">
              Pelan-pelan, terukur, makin percaya diri.
            </p>
            <p className="st-muted mt-3 max-w-xl text-lg font-semibold leading-relaxed">
              Kamu tidak perlu menebak harus mulai dari mana, dan tidak berhenti bingung setelah
              melihat hasil.
            </p>
            <CtaLink
              href={primaryHref}
              className="st-focus mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-(--st-ink) bg-white px-4 py-2.5 font-black text-(--st-ink) st-shadow-sm transition-colors hover:bg-(--st-yellow)"
            >
              Mulai dari langkah pertama <ArrowRight size={17} />
            </CtaLink>
          </div>

          <div className="relative space-y-4">
            <div
              className="pointer-events-none absolute left-13 top-6 hidden h-[calc(100%-3rem)] border-l-2 border-dashed border-(--st-ink)/25 md:block"
              aria-hidden="true"
            />
            {tkaCycleSteps.map(({ number, phase, title, text, icon: Icon, surface }) => (
              <article
                key={number}
                className={`st-card-hover relative rounded-2xl border-2 border-(--st-ink) p-5 st-shadow-sm md:p-6 ${surface}`}
              >
                <div className="flex gap-4 md:gap-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-(--st-ink) bg-white font-mono text-xl font-black shadow-[2px_2px_0_var(--st-ink)]">
                    {number}
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon size={20} className="shrink-0" />
                        <h3 className="text-xl font-black md:text-2xl">{title}</h3>
                      </div>
                      <span className="rounded-full border border-(--st-ink)/25 bg-white px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[0.08em] text-(--st-ink)">
                        {phase}
                      </span>
                    </div>
                    <p className="st-muted mt-2 font-semibold leading-relaxed">{text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function TkaSubjects() {
  return (
    <section id="kompetensi-tka" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="st-grid-paper mx-auto max-w-7xl rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-peach-50) p-6 st-shadow-md md:p-10 lg:p-12">
        <div className="max-w-3xl">
          <div className="st-kicker bg-white">Yang dilatih</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
            Kompetensi yang tumbuh seiring jenjang.
          </h2>
          <p className="st-muted mt-4 font-semibold leading-relaxed">
            Setiap jenjang punya fokus berbeda. Materi disusun mengikuti kemampuan yang memang diuji
            pada tingkat itu.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {tkaSubjectCards.map(
            ({ level, title, text, icon: Icon, surface, sticker, tone, topBar, focusTag }) => (
              <article
                key={title}
                className="st-card-hover relative flex flex-col overflow-hidden rounded-2xl border-2 border-(--st-ink) bg-white st-shadow-sm"
              >
                <div className={`h-2 w-full border-b-2 border-(--st-ink) ${topBar}`} />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 border-(--st-ink) ${surface}`}
                      >
                        <Icon size={22} />
                      </div>
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-gray-500">
                        {level}
                      </span>
                    </div>
                    <Sticker tone={tone} rotate="left" className="mt-5">
                      {sticker}
                    </Sticker>
                    <h3 className="mt-4 text-xl font-black text-(--st-ink)">{title}</h3>
                    <p className="st-muted mt-2 font-semibold leading-relaxed">{text}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-dashed border-(--st-ink)/20 pt-3.5 text-xs font-black text-gray-700">
                    <span className="text-blue-700">Fokus</span>
                    <span className="rounded-lg bg-(--st-paper) px-2.5 py-1 text-(--st-ink)">
                      {focusTag}
                    </span>
                  </div>
                </div>
              </article>
            ),
          )}
        </div>

        <p className="st-muted mt-6 text-sm font-semibold">
          Ketersediaan kompetensi dan mata pelajaran mengikuti jenjang serta program yang sedang
          aktif.
        </p>
      </div>
    </section>
  )
}

export function TkaFaq({ primaryHref, altLabel }: TkaCtaProps) {
  return (
    <section id="tanya-tka" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div className="st-kicker">Pertanyaan orang tua & siswa</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
            Hal yang biasanya ditanyakan sebelum mulai.
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {tkaFaqs.map(({ question, answer }, index) => (
            <details
              key={question}
              className="group rounded-2xl border-2 border-(--st-ink)/20 bg-white p-5 transition-all hover:border-(--st-ink) open:border-(--st-ink) open:bg-(--st-yellow-soft) open:st-shadow-sm"
            >
              <summary className="st-focus flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-black marker:hidden">
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-blue-700">0{index + 1}</span>
                  <span>{question}</span>
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-(--st-ink) bg-white text-lg transition-transform group-open:rotate-45 group-open:bg-(--brand-amber)">
                  +
                </span>
              </summary>
              <p className="st-muted mt-3 max-w-3xl pl-8 pr-6 font-semibold leading-relaxed">
                {answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <MascotBubble
            name="tara"
            size="sm"
            side="right"
            bubbleTone="peach"
            className="mx-auto w-fit"
            bubbleClassName="max-w-md"
          >
            Masih ragu pilih jenjang? Mulai dari akun dulu — jenjangnya bisa dipilih sambil jalan.
          </MascotBubble>
          <CtaLink
            href={primaryHref}
            className="st-focus inline-flex min-h-11 items-center gap-2 font-black text-blue-700 hover:underline"
          >
            {altLabel} <ArrowRight size={17} />
          </CtaLink>
        </div>
      </div>
    </section>
  )
}

export function TkaCta({ primaryHref, finalLabel }: TkaCtaProps) {
  return (
    <section className="px-4 pb-20 pt-6 md:px-8 md:pb-28">
      <div className="st-grid-dark relative mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-ink) px-6 py-10 text-white st-shadow-lg lg:grid-cols-[1.15fr_0.85fr] md:px-10 md:py-12">
        <Doodle variant="dots" className="absolute right-8 top-6 hidden text-white/30 md:block" />
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-(--brand-amber) bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-widest text-(--brand-ink)">
            <Sparkles size={14} /> Mulai dari jenjangmu
          </div>
          <h2 className="mt-5 font-display text-4xl font-black leading-tight text-white md:text-5xl">
            Mulai dari jenjangmu <span className="text-(--brand-amber-300)">hari ini.</span>
          </h2>
          <p className="mt-3 max-w-2xl font-semibold leading-relaxed text-blue-100">
            Satu akun menyimpan perjalanan belajar dari SD, SMP, hingga SMA agar progres tidak
            pernah tercecer.
          </p>
        </div>
        <div className="rounded-2xl border-2 border-(--brand-amber) bg-white p-5 text-(--st-ink)">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MascotPair size="xs" tone="plain" className="hidden shrink-0 sm:inline-flex" />
            <p className="font-script text-lg font-bold text-gray-700">
              Siap mulai dari jenjangmu?
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2.5">
            <CtaLink
              href={primaryHref}
              className="st-button inline-flex min-h-12 items-center justify-center gap-2 bg-blue-600 px-5 py-3 font-black text-white"
            >
              {finalLabel} <ArrowRight size={18} />
            </CtaLink>
            <InPageLink
              href="#jenjang-tka"
              className="st-focus inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-5 py-2.5 text-sm font-black text-(--st-ink) transition-colors hover:bg-(--st-yellow-soft)"
            >
              Lihat jenjang
            </InPageLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export function TkaFooter() {
  return <LandingFooter />
}

function PublicLevelCard({
  href,
  level,
  title,
  description,
  highlights,
  icon,
  tone,
  available = false,
  rotate,
}: {
  href: string
  level: string
  title: string
  description: string
  highlights: readonly string[]
  icon: React.ReactNode
  tone: 'amber' | 'blue' | 'green'
  available?: boolean
  rotate?: string
}) {
  const headerTone =
    tone === 'amber'
      ? 'bg-(--brand-amber) text-(--brand-ink)'
      : tone === 'green'
        ? 'bg-emerald-700 text-white'
        : 'bg-blue-600 text-white'

  const chipSurface =
    tone === 'amber'
      ? 'bg-(--st-yellow-soft)'
      : tone === 'green'
        ? 'bg-(--st-green-soft)'
        : 'bg-(--st-blue-soft)'

  const content = (
    <>
      <div
        className={`st-grid-dark flex items-center justify-between gap-3 border-b-2 border-(--st-ink) px-5 py-4 ${headerTone}`}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-white text-(--st-ink) shadow-[2px_2px_0_var(--st-ink)]">
          {icon}
        </span>
        <span className="rounded-full border border-current/25 bg-black/10 px-3 py-1 font-mono text-xs font-black uppercase tracking-[0.08em]">
          {available ? `Jenjang ${level}` : 'Segera hadir'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="st-heading-display text-4xl">{title}</h3>
        <p className="st-muted mt-3 flex-1 font-semibold leading-relaxed">{description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {highlights.map((item) => (
            <span key={item} className={`st-pill ${chipSurface}`}>
              {item}
            </span>
          ))}
        </div>
        <div
          className={`mt-6 flex items-center justify-between rounded-xl border-2 border-(--st-ink) px-4 py-2.5 font-black transition-colors ${
            available
              ? 'bg-(--st-paper) text-(--st-ink) group-hover:bg-(--st-yellow)'
              : 'bg-slate-100 text-gray-400'
          }`}
        >
          <span>{available ? 'Buka jenjang' : 'Belum tersedia'}</span>
          {available && (
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          )}
        </div>
      </div>
    </>
  )

  if (!available) {
    // Kartu non-interaktif: status "Belum tersedia" sudah disampaikan lewat teks,
    // jadi `aria-disabled` tidak diperlukan (dan tidak valid pada role article).
    return (
      <article
        className={`st-card-md flex min-h-80 flex-col overflow-hidden bg-slate-50 transition-transform ${rotate ?? ''}`}
      >
        {content}
      </article>
    )
  }

  return (
    <TkaSurfaceLink
      href={href}
      className={`st-card-md st-focus group relative flex min-h-80 flex-col overflow-hidden bg-white transition-all hover:rotate-0 hover:-translate-y-1.5 ${rotate ?? ''}`}
    >
      <WashiTape tone={tone === 'amber' ? 'amber' : 'blue'} className="-top-3 left-8" />
      {content}
    </TkaSurfaceLink>
  )
}
