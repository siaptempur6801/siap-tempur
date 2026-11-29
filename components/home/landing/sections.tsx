import Link from 'next/link'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Menu,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { Mascot, MascotPair } from '@/components/brand/Mascot'
import { Doodle, MascotBubble, Sticker } from '@/components/brand/playful'
import HeroBoardPreview from '@/components/home/landing/HeroBoardPreview'
import LandingNav from '@/components/home/landing/LandingNav'
import InPageLink from '@/components/marketing/InPageLink'
import {
  accountPoints,
  audienceCards,
  benefitCards,
  cycleItems,
  faqs,
  featureCards,
  learningSteps,
  navItems,
  productCards,
  quickStartSteps,
} from './content'

/**
 * Seksi landing page utama (`/`).
 *
 * Sebagian besar seksi tetap server component agar ringan; hanya navigasi aktif (`LandingNav`)
 * dan preview rapor interaktif di hero (`HeroBoardPreview`) yang memakai state klien.
 * Ornamen playful hanya dipakai di mode marketing dan tidak pernah menutupi CTA.
 */

type CtaProps = { primaryHref: string; primaryLabel: string }

export function LandingHeader({ user, primaryHref, primaryLabel }: CtaProps & { user: boolean }) {
  return (
    <header className="sticky top-0 z-50 px-4 py-3 md:px-8 md:py-4">
      <div className="relative mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 rounded-2xl border-2 border-(--st-ink) bg-white/95 px-4 st-shadow-sm backdrop-blur-md supports-backdrop-filter:bg-white/85 md:px-5">
        <Link
          href="/"
          className="st-focus shrink-0 font-script text-2xl font-black tracking-tight md:text-3xl"
        >
          Siap
          <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-2">
            Tempur
          </span>
          .
        </Link>

        <nav
          className="hidden items-center gap-1 text-sm font-black lg:flex"
          aria-label="Navigasi utama"
        >
          <LandingNav items={navItems} />
        </nav>

        <div className="flex items-center gap-2">
          {/*
                        Tombol "Dashboard" sengaja TIDAK ditampilkan di landing utama.
                        Halaman ini adalah halaman pengenalan: satu-satunya jalan masuk
                        adalah lewat "Pilih program", yang mengantar ke onboarding untuk
                        memilih CPNS atau TKA. Menyediakan pintasan langsung ke dashboard
                        CPNS membuat pengguna TKA diarahkan ke program yang salah.
                    */}
          {!user && (
            <Link
              href="/login?returnTo=%2F"
              className="st-focus hidden min-h-11 items-center rounded-xl border border-transparent px-3.5 text-sm font-black text-gray-700 transition-colors hover:border-(--st-ink)/20 hover:bg-(--st-yellow-soft) sm:inline-flex"
            >
              Masuk
            </Link>
          )}

          <InPageLink
            href={primaryHref}
            className="st-button hidden min-h-11 items-center justify-center bg-blue-600 px-4 py-2 text-sm font-black text-white sm:inline-flex"
          >
            {primaryLabel}
          </InPageLink>

          <details className="group relative lg:hidden">
            <summary
              className="st-focus flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border-2 border-(--st-ink) bg-white marker:hidden"
              aria-label="Buka navigasi"
            >
              <Menu size={20} />
            </summary>
            <div className="absolute right-0 top-full mt-3 max-h-[calc(100dvh-6rem)] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border-2 border-(--st-ink) bg-white p-3 st-shadow-md">
              <nav className="grid gap-1 text-sm font-black" aria-label="Navigasi mobile">
                <LandingNav items={navItems} variant="mobile" />
              </nav>
              <div className="mt-2 grid gap-2 border-t border-gray-200 pt-3 sm:hidden">
                {!user && (
                  <Link
                    href="/login?returnTo=%2F"
                    className="st-focus flex min-h-11 items-center justify-center rounded-xl font-black hover:bg-(--st-yellow-soft)"
                  >
                    Masuk
                  </Link>
                )}
                <InPageLink
                  href={primaryHref}
                  className="st-button flex min-h-11 items-center justify-center bg-blue-600 px-4 py-2 text-sm font-black text-white"
                >
                  {primaryLabel}
                </InPageLink>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}

export function LandingHero({ primaryHref, primaryLabel }: CtaProps) {
  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-10 md:px-8 md:pb-20 md:pt-14">
      <div
        aria-hidden="true"
        className="st-grid-paper pointer-events-none absolute inset-x-0 top-0 h-136 mask-b-from-55%"
      />
      <div
        className="pointer-events-none absolute -left-24 top-24 h-56 w-56 rounded-full border-2 border-dashed border-amber-400 bg-(--st-yellow-soft)"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 top-6 h-52 w-44 rotate-12 rounded-st-2xl border-2 border-dashed border-blue-300 bg-(--st-blue-soft)"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="st-kicker">
              <Sparkles size={15} /> Satu akun · CPNS & TKA
            </div>
            <Sticker tone="amber" rotate="right" className="hover-wiggle">
              Gratis buat mulai
            </Sticker>
          </div>
          <h1 className="st-heading-display mt-6 max-w-4xl text-5xl sm:text-6xl md:text-7xl">
            Jangan cuma tahu skormu.{' '}
            <span className="st-marker text-blue-700">Tahu apa yang harus diperbaiki.</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Doodle variant="squiggle" className="hidden md:block" />
            <span className="font-script text-lg font-bold text-gray-600 md:text-xl">
              Latihan terarah, bukan asal banyak soal.
            </span>
          </div>
          <p className="st-muted mt-5 max-w-2xl text-lg font-semibold leading-relaxed md:text-xl">
            Untuk CPNS maupun TKA SD, SMP, dan SMA, SiapTempur menghubungkan latihan, tryout,
            pembahasan, analisis hasil, dan latihan ulang menjadi satu siklus belajar yang lebih
            terarah.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <InPageLink
              href={primaryHref}
              className="st-button inline-flex min-h-12 items-center gap-2 bg-blue-600 px-5 py-3 font-black text-white"
            >
              {primaryLabel} <ArrowRight size={18} />
            </InPageLink>
            <InPageLink
              href="#produk"
              className="st-focus inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-(--st-ink) bg-white px-4 py-3 font-black text-(--st-ink) transition-colors hover:bg-(--st-yellow-soft)"
            >
              Lihat program <ChevronDown size={18} />
            </InPageLink>
            <Doodle variant="star" className="hidden -rotate-12 md:block" />
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-gray-700">
            {['Satu akun untuk semua jalur', 'Progres belajar tersimpan', 'Belajar dari hasil'].map(
              (item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-600" /> {item}
                </span>
              ),
            )}
          </div>

          {/* Maskot brand menyapa langsung — hanya di layar ≥ tablet agar hero mobile fokus ke CTA. */}
          <div className="mt-9 hidden items-end gap-4 sm:flex">
            <MascotBubble name="tama" size="sm" bubbleTone="blue" priority className="flex-1">
              Hai, aku <b>Tama</b> — ini <b>Tara</b>. Mulai dari latihan singkat dulu, ya. Nanti
              kita lihat bareng bagian mana yang paling perlu diperkuat.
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

        <HeroBoardPreview />
      </div>
    </section>
  )
}

/** Siklus belajar + empat manfaat yang langsung terasa. */
export function LandingBenefits() {
  return (
    <section className="px-4 pb-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="st-grid-dark rounded-2xl border-2 border-(--st-ink) bg-(--brand-ink) px-4 py-4 text-white st-shadow-md md:px-6">
          <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-(--brand-amber)/50 bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-widest text-(--brand-ink)">
              Satu siklus belajar
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {cycleItems.map((item, index) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-black text-white">
                    <span className="font-mono text-[10px] text-(--brand-amber-300)">
                      0{index + 1}
                    </span>
                    {item}
                  </span>
                  {index < cycleItems.length - 1 && (
                    <ArrowRight size={14} className="hidden text-blue-200/70 md:block" />
                  )}
                </div>
              ))}
            </div>
            <span className="hidden items-center gap-1.5 font-script text-sm font-bold text-(--brand-amber-200) xl:inline-flex">
              <RotateCcw size={14} /> Ulangi sampai siap
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-white p-6 st-shadow-md md:p-8">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-2 border-dashed border-blue-200 bg-(--st-blue-soft)"
            aria-hidden="true"
          />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="grid gap-4 sm:grid-cols-2">
              {benefitCards.map(({ number, icon: Icon, title, text, surface }) => (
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
            <MascotBubble
              name="tara"
              size="sm"
              side="right"
              bubbleTone="peach"
              className="hidden lg:flex"
              bubbleClassName="max-w-52"
            >
              Nggak harus langsung panjang, kok. Cukup mulai.
            </MascotBubble>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Jalur cepat "mulai dalam 1 menit" — menurunkan keraguan sebelum mendaftar. */
export function LandingQuickStart({ primaryHref, primaryLabel }: CtaProps) {
  return (
    <section className="px-4 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="st-grid-paper relative overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-peach-50) p-6 st-shadow-md md:p-10">
          <div className="relative grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="st-kicker bg-white">Mulai tanpa ribet</div>
                <Sticker tone="blue" rotate="left" className="hover-wiggle">
                  ± 1 menit
                </Sticker>
              </div>
              <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
                Tiga langkah kecil, lalu kamu sudah latihan.
              </h2>
              <p className="st-muted mt-4 max-w-xl font-semibold leading-relaxed">
                Tidak perlu menyiapkan apa pun dulu. Bikin akun, pilih jalur, dan kerjakan satu sesi
                pendek untuk melihat titik mulai.
              </p>
              <InPageLink
                href={primaryHref}
                className="st-button mt-6 inline-flex min-h-12 items-center gap-2 bg-blue-600 px-5 py-3 font-black text-white"
              >
                {primaryLabel} <ArrowRight size={18} />
              </InPageLink>
            </div>

            <div className="relative space-y-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-16 left-9 top-8 hidden border-l-2 border-dashed border-(--st-ink)/25 sm:block"
              />
              {quickStartSteps.map(({ number, duration, title, text }) => (
                <div
                  key={number}
                  className="st-card-hover relative flex items-start gap-4 rounded-2xl border-2 border-(--st-ink) bg-white p-4 st-shadow-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-(--st-ink) bg-(--st-yellow) font-display text-lg font-black">
                    {number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-black text-(--st-ink)">{title}</p>
                      <span className="rounded-full border border-(--st-ink)/20 bg-(--st-paper) px-2.5 py-0.5 font-mono text-[11px] font-bold text-gray-600">
                        {duration}
                      </span>
                    </div>
                    <p className="st-muted mt-1 text-sm font-semibold">{text}</p>
                  </div>
                </div>
              ))}
              <MascotBubble
                name="tama"
                size="xs"
                bubbleTone="paper"
                className="pt-1"
                bubbleClassName="max-w-none"
              >
                Kalau bingung mau mulai dari mana, pilih tes diagnostik dulu — itu paling aman.
              </MascotBubble>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingPrograms() {
  return (
    <section id="produk" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <div className="st-kicker">Pilih program</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
            Satu tempat belajar, dua tujuan berbeda.
          </h2>
          <p className="st-muted mt-4 text-lg font-semibold leading-relaxed">
            Pilih jalur yang sedang kamu persiapkan. Akunnya tetap satu, pengalaman belajarnya
            menyesuaikan targetmu.
          </p>
          <p className="mt-3 font-script text-xl font-bold text-blue-700">
            Pilih jalur belajarmu di bawah ↓
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {productCards.map((product, index) => {
            const Icon = product.icon
            return (
              <Link
                key={product.code}
                href={product.href}
                data-testid={`program-card-${product.testId}`}
                className={`st-card-lg st-focus group relative flex flex-col overflow-hidden bg-white transition-all hover:rotate-0 hover:-translate-y-1.5 ${index === 0 ? 'lg:rotate-[-0.6deg]' : 'lg:rotate-[0.6deg]'}`}
              >
                <div
                  className={`st-grid-dark relative flex flex-wrap items-center justify-between gap-3 border-b-2 border-(--st-ink) px-6 py-4 ${product.headerTone}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-white text-(--st-ink) shadow-[2px_2px_0_var(--st-ink)]">
                      <Icon size={22} />
                    </div>
                    <span className="text-xs font-black uppercase tracking-[0.08em] text-white/95">
                      {product.arenaNote}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/35 bg-white/15 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-white">
                    {product.code}
                  </span>
                </div>

                <div className="relative flex flex-1 flex-col p-6 md:p-8">
                  <div
                    className={`pointer-events-none absolute right-6 top-6 h-28 w-28 rounded-full border-2 border-dashed border-(--st-ink)/15 ${product.surface}`}
                    aria-hidden="true"
                  />

                  <div className="relative">
                    <Sticker tone={product.stickerTone} rotate={index === 0 ? 'left' : 'right'}>
                      {product.badge}
                    </Sticker>

                    <h3 className="st-heading-display mt-4 text-4xl md:text-5xl">
                      {product.title}
                    </h3>
                    <p className="st-muted mt-3 max-w-xl font-semibold leading-relaxed">
                      {product.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {product.topics.map((topic) => (
                        <span key={topic} className={`st-pill ${product.surface}`}>
                          {topic}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 grid gap-2 sm:grid-cols-3">
                      {product.features.map((feature) => (
                        <span
                          key={feature}
                          className="flex items-start gap-2 rounded-xl border border-(--st-ink)/15 bg-(--st-paper) px-3 py-2.5 text-sm font-bold text-gray-800"
                        >
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />{' '}
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-7 flex items-center justify-between rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-4 py-3 font-black text-(--st-ink) transition-colors group-hover:bg-(--st-yellow)">
                    <span>{product.cta}</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function LandingCompare() {
  return (
    <section id="beda" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-white st-shadow-md">
        <div className="grid lg:grid-cols-[0.86fr_1.14fr]">
          <div className="st-grid-dark relative flex flex-col justify-between bg-(--brand-ink) p-6 text-white md:p-10 lg:p-12">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-(--brand-amber) bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-[0.08em] text-(--brand-ink)">
                Bukan cuma tryout
              </div>
              <h2 className="mt-5 font-display text-4xl font-black leading-[1.04] tracking-tight text-white md:text-6xl">
                Tryout bukan akhir sesi belajar.
              </h2>
              <p className="mt-4 max-w-xl text-lg font-semibold leading-relaxed text-blue-100">
                Nilai baru berguna ketika kamu tahu harus melakukan apa setelah melihatnya. Itu yang
                ingin dihubungkan SiapTempur.
              </p>
            </div>
            <div className="mt-8 flex items-end justify-between gap-4 border-t border-white/15 pt-5">
              <p className="font-script text-xl font-bold text-(--brand-amber-200)">
                Skor itu awal strategi, bukan garis finis.
              </p>
              <Doodle variant="dots" className="hidden text-white/30 lg:block" />
            </div>
          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2 md:p-10 lg:p-12">
            <div className="relative flex flex-col justify-between rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-5">
              <div>
                <Sticker tone="paper" rotate="left">
                  Kalau berhenti di skor
                </Sticker>
                <div className="mt-5 space-y-3 text-sm font-bold text-gray-600">
                  {[
                    'Kerjakan soal',
                    'Lihat nilai',
                    'Selesai dan mulai lagi tanpa arah yang jelas',
                  ].map((item, index) => (
                    <div key={item} className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-200 font-mono text-xs font-bold">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 border-t border-dashed border-gray-300 pt-3 text-xs font-bold text-gray-500">
                <XCircle size={15} className="shrink-0 text-gray-400" /> Rentan mengulang pola salah
                yang sama
              </p>
            </div>

            <div className="relative flex flex-col justify-between rounded-2xl border-2 border-(--st-ink) bg-(--st-yellow-soft) p-5 st-shadow-sm">
              <div>
                <Sticker tone="amber" rotate="right">
                  Alur SiapTempur
                </Sticker>
                <div className="relative mt-5 space-y-3 text-sm font-black text-gray-800">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 top-3 border-l-2 border-dashed border-(--st-ink)/25"
                  />
                  {[
                    'Kerjakan & ukur kemampuan',
                    'Baca hasil dan pembahasan',
                    'Temukan bagian yang perlu diperbaiki',
                    'Drill / remedial lalu ukur lagi',
                  ].map((item, index) => (
                    <div key={item} className="relative flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-(--st-ink) bg-white font-mono text-xs font-bold">
                        {index + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-6 inline-flex items-center gap-2 border-t border-(--st-ink)/15 pt-3 text-xs font-black text-emerald-800">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" /> Terukur & terus
                bergerak di tiap sesi
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingAudience() {
  return (
    <section className="px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <div className="st-kicker">Untuk siapa?</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
            Kalau salah satunya terasa familiar, SiapTempur dibuat untuk masalah itu.
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {audienceCards.map(({ title, text, icon: Icon, sticker, tone, topBar, nextAction }) => (
            <article
              key={title}
              className="st-card-hover group relative flex flex-col overflow-hidden rounded-2xl border-2 border-(--st-ink) bg-white st-shadow-sm"
            >
              <div className={`h-2 w-full border-b-2 border-(--st-ink) ${topBar}`} />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-blue-soft) text-blue-700">
                      <Icon size={22} />
                    </div>
                    <Sticker tone={tone} rotate="left">
                      {sticker}
                    </Sticker>
                  </div>
                  <h3 className="mt-5 text-xl font-black text-(--st-ink)">{title}</h3>
                  <p className="st-muted mt-2 font-semibold leading-relaxed">{text}</p>
                </div>
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-dashed border-(--st-ink)/20 pt-3.5 text-xs font-black text-blue-700">
                  <span>Fokus solusi</span>
                  <span className="rounded-lg bg-(--st-blue-soft) px-2.5 py-1 text-(--st-ink)">
                    {nextAction}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function LandingSteps({ primaryHref, primaryLabel }: CtaProps) {
  return (
    <section id="cara-belajar" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-wrap items-center gap-3">
              <div className="st-kicker">Lihat cara kerjanya</div>
              <Sticker tone="blue" rotate="left" className="hover-wiggle">
                4 langkah
              </Sticker>
            </div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Belajar → ukur → perbaiki → ukur lagi.
            </h2>
            <p className="mt-3 font-script text-xl font-bold text-blue-700">
              Satu putaran = satu langkah lebih siap.
            </p>
            <p className="st-muted mt-3 max-w-xl text-lg font-semibold leading-relaxed">
              Empat langkah ini menjadi cerita utama produk. Kamu tidak harus menebak apa yang harus
              dilakukan setelah selesai mengerjakan soal.
            </p>
            <InPageLink
              href={primaryHref}
              className="st-focus mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-(--st-ink) bg-white px-4 py-2.5 font-black text-(--st-ink) st-shadow-sm transition-colors hover:bg-(--st-yellow)"
            >
              {primaryLabel} <ArrowRight size={17} />
            </InPageLink>
          </div>

          <div className="relative space-y-4">
            <div
              className="pointer-events-none absolute left-13 top-6 hidden h-[calc(100%-3rem)] border-l-2 border-dashed border-(--st-ink)/25 md:block"
              aria-hidden="true"
            />
            {learningSteps.map(({ number, phase, title, text, icon: Icon, surface }) => (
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

export function LandingFeatures() {
  return (
    <section id="fitur" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <div className="st-kicker">Yang kamu dapat</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
            Fitur yang menyambung satu sama lain, bukan kumpulan menu.
          </h2>
          <p className="st-muted mt-4 text-lg font-semibold leading-relaxed">
            Ketersediaan fitur menyesuaikan jalur dan program, tetapi semuanya diarahkan untuk
            membuat sesi belajar berikutnya lebih jelas.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featureCards.map(({ step, role, icon: Icon, title, description, surface }) => (
            <article
              key={title}
              className="st-card-hover group rounded-2xl border-2 border-(--st-ink) bg-white p-5 st-shadow-sm md:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-(--st-ink) shadow-[2px_2px_0_var(--st-ink)] ${surface}`}
                >
                  <Icon size={23} />
                </div>
                <span className="rounded-full border border-(--st-ink)/20 bg-(--st-paper) px-2.5 py-1 font-mono text-[11px] font-bold text-gray-700">
                  {step} · {role}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-black text-(--st-ink)">{title}</h3>
              <p className="st-muted mt-2 font-semibold leading-relaxed">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function LandingAccount() {
  return (
    <section className="px-4 py-16 md:px-8 md:py-24">
      <div className="st-grid-paper mx-auto max-w-7xl rounded-st-2xl border-2 border-(--st-ink) bg-(--st-blue-soft) p-6 st-shadow-md md:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <div className="st-kicker bg-white">Satu akun</div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
              Pindah target tanpa bikin akun baru.
            </h2>
            <p className="st-muted mt-4 font-semibold leading-relaxed">
              Akun yang sama bisa digunakan untuk persiapan CPNS serta TKA SD, SMP, dan SMA. Jalur
              belajarnya tetap terpisah supaya setiap progres tidak bercampur.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border-2 border-(--st-ink) bg-white px-3.5 py-2.5 st-shadow-sm">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Akses 1 akun
                </span>
                <span className="rounded-lg bg-(--st-blue-soft) px-2 py-0.5 text-xs font-black text-blue-800">
                  CPNS / SKD
                </span>
                <span className="rounded-lg bg-(--st-green-soft) px-2 py-0.5 text-xs font-black text-emerald-900">
                  TKA SD · SMP · SMA
                </span>
              </div>
              <MascotPair size="xs" tone="plain" className="hidden sm:inline-flex" />
            </div>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {accountPoints.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="st-card-hover rounded-2xl border-2 border-(--st-ink) bg-white p-4 st-shadow-sm"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-yellow-soft) text-blue-700">
                  <Icon size={18} />
                </div>
                <p className="mt-3 font-black text-(--st-ink)">{title}</p>
                <p className="st-muted mt-1 text-sm font-semibold leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingFaq({ primaryHref, primaryLabel }: CtaProps) {
  return (
    <section id="tanya" className="scroll-mt-28 px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <div className="st-kicker">Pertanyaan sebelum mulai</div>
          <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
            Biar tidak ada yang bikin ragu untuk mencoba.
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {faqs.map(({ question, answer }, index) => (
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
            Masih ada yang mau ditanyakan? Mulai dari akun dulu — nanti kamu bisa pilih jalurnya
            sambil jalan.
          </MascotBubble>
          <InPageLink
            href={primaryHref}
            className="st-focus inline-flex min-h-11 items-center gap-2 font-black text-blue-700 hover:underline"
          >
            {primaryLabel} <ArrowRight size={17} />
          </InPageLink>
        </div>
      </div>
    </section>
  )
}

export function LandingCta({ primaryHref, primaryLabel }: CtaProps) {
  return (
    <section className="px-4 pb-20 pt-10 md:px-8 md:pb-28">
      <div className="st-grid-dark relative mx-auto max-w-7xl overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-ink) px-6 py-10 text-white st-shadow-lg md:px-10 md:py-14">
        <Doodle variant="dots" className="absolute right-8 top-6 hidden text-white/30 md:block" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-(--brand-amber) bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-widest text-(--brand-ink)">
              <Sparkles size={14} /> Mulai dari targetmu
            </div>
            <h2 className="mt-5 max-w-3xl font-display text-4xl font-black leading-tight text-white md:text-6xl">
              Ujianmu boleh berat.{' '}
              <span className="text-(--brand-amber-300)">
                Cara belajarnya jangan dibuat lebih rumit.
              </span>
            </h2>
            <p className="mt-4 max-w-2xl font-semibold leading-relaxed text-blue-100">
              Buat akun, pilih CPNS atau TKA, lalu gunakan setiap hasil untuk menentukan apa yang
              harus dipelajari berikutnya.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-(--brand-amber) bg-white p-5 text-(--st-ink)">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <MascotPair size="xs" tone="plain" className="hidden shrink-0 sm:inline-flex" />
              <p className="font-script text-lg font-bold text-gray-700">Siap mulai hari ini?</p>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <InPageLink
                href={primaryHref}
                className="st-button inline-flex min-h-12 items-center justify-center gap-2 bg-blue-600 px-5 py-3 font-black text-white"
              >
                {primaryLabel} <ArrowRight size={18} />
              </InPageLink>
              <InPageLink
                href="#produk"
                className="st-focus inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-5 py-2.5 text-sm font-black text-(--st-ink) transition-colors hover:bg-(--st-yellow-soft)"
              >
                Lihat program
              </InPageLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="border-t-2 border-(--st-ink) bg-white px-4 py-8 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <MascotPair size="xs" tone="plain" className="hidden shrink-0 sm:inline-flex" />
          <div>
            <Link href="/" className="st-focus font-script text-2xl font-black">
              Siap
              <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-2">
                Tempur
              </span>
              .
            </Link>
            <p className="st-muted mt-1 text-sm font-semibold">
              Belajar lebih terarah untuk menghadapi ujian dengan lebih siap.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-gray-700">
          <Link href="/cpns" className="st-focus rounded-md hover:text-blue-700">
            CPNS
          </Link>
          <Link href="/tka?landing=1" className="st-focus rounded-md hover:text-blue-700">
            TKA
          </Link>
          <Link href="/blog" className="st-focus rounded-md hover:text-blue-700">
            Artikel
          </Link>
          <Link href="/syarat-ketentuan" className="st-focus rounded-md hover:text-blue-700">
            Syarat & Ketentuan
          </Link>
          <Link href="/kebijakan-privasi" className="st-focus rounded-md hover:text-blue-700">
            Privasi
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-7xl flex-col gap-2 border-t border-gray-200 pt-5 text-xs font-semibold text-gray-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© SiapTempur Indonesia</span>
        <span className="font-script text-sm font-bold text-gray-600">
          Belajar lebih terarah. Hadapi ujian lebih siap.
        </span>
      </div>
    </footer>
  )
}
