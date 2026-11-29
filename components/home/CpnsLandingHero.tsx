import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import TrackedLink from '@/components/analytics/TrackedLink'
import { Mascot } from '@/components/brand/Mascot'
import { Doodle, MascotBubble, Sticker } from '@/components/brand/playful'
import CpnsHeroPreview from '@/components/home/CpnsHeroPreview'
import InPageLink from '@/components/marketing/InPageLink'

type CpnsLandingHeroProps = {
  primaryAccountHref: string
  drillHref: string
  isLoggedIn: boolean
}

export default function CpnsLandingHero({
  primaryAccountHref,
  drillHref,
  isLoggedIn,
}: CpnsLandingHeroProps) {
  return (
    <section
      id="hero-cpns"
      className="relative overflow-hidden px-4 pb-12 pt-8 md:px-8 md:pb-20 md:pt-14 lg:pb-24"
    >
      <div
        aria-hidden="true"
        className="st-grid-paper pointer-events-none absolute inset-x-0 top-0 h-136 mask-b-from-55%"
      />
      <div
        className="pointer-events-none absolute -left-28 top-24 h-56 w-56 rounded-full border-2 border-dashed border-amber-400 bg-(--st-yellow-soft)"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 top-4 h-52 w-44 rotate-12 rounded-st-2xl border-2 border-dashed border-blue-300 bg-(--st-blue-soft)"
        aria-hidden="true"
      />

      <div className="px-container-marketing relative grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="st-kicker">
              <Sparkles size={15} /> Persiapan SKD · TWK · TIU · TKP
            </div>
            <Sticker tone="amber" rotate="right" className="hover-wiggle">
              Gratis buat mulai
            </Sticker>
          </div>
          <h1 className="st-heading-display mt-5 max-w-4xl text-[2.55rem] sm:text-6xl md:text-7xl">
            Bukan cuma latihan SKD.{' '}
            <span className="st-marker text-blue-700">Tahu bagian mana yang harus kamu kejar.</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Doodle variant="squiggle" className="hidden md:block" />
            <span className="font-script text-lg font-bold text-gray-600 md:text-xl">
              Bukan asal kerjakan soal, tapi tepat sasaran.
            </span>
          </div>
          <p className="st-muted mt-5 max-w-2xl text-base font-semibold leading-relaxed sm:text-lg md:text-xl">
            Ukur kemampuan lewat Drill, Mini Tryout, atau Full Tryout. Baca hasilnya, pelajari
            pembahasan, lalu kembali ke materi yang memang masih lemah.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <TrackedLink
                href={primaryAccountHref}
                eventName="px_landing_cta"
                eventProperties={{ program: 'cpns', surface: 'landing', cta: 'primary_start' }}
              >
                {isLoggedIn ? 'Lanjutkan belajar' : 'Mulai belajar CPNS'} <ArrowRight size={18} />
              </TrackedLink>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <InPageLink href="#mulai-dari-mana">Aku mulai dari mana?</InPageLink>
            </Button>
            <Doodle variant="star" className="hidden -rotate-12 md:block" />
          </div>

          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-3 text-sm font-bold text-gray-700 sm:flex sm:flex-wrap sm:gap-x-5">
            {['Drill per materi', 'Mini & Full Tryout', 'Pembahasan', 'Soal salah & remedial'].map(
              (item) => (
                <span key={item} className="inline-flex items-start gap-2">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" /> {item}
                </span>
              ),
            )}
          </div>

          <div className="mt-8 hidden items-end gap-4 sm:flex">
            <MascotBubble name="tama" size="sm" bubbleTone="blue" priority className="flex-1">
              Hai! Aku <b>Tama</b> — ini <b>Tara</b>. Kita cek dulu bagian mana yang paling perlu
              dikejar, ya, biar latihannya nggak acak.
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

        <CpnsHeroPreview drillHref={drillHref} />
      </div>
    </section>
  )
}
