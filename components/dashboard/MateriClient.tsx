'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, Scale, Shield, Star, Target } from 'lucide-react'
import { PageAnimateContainer, PageAnimateItem } from '@/components/ui/PageAnimate'
import PageHeader from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { SUBJECTS, PASSING_GRADES } from '@/lib/constants'

interface SubTopic {
  title: string
  description: string
  items?: string[]
}

interface SectionData {
  key: keyof typeof SUBJECTS
  icon: React.ReactNode
  softClass: string
  textClass: string
  subTopics: SubTopic[]
}

const materiData: SectionData[] = [
  {
    key: 'TWK',
    icon: <Shield className="h-5 w-5" />,
    softClass: 'bg-red-50 border-red-200',
    textClass: 'text-red-700',
    subTopics: [
      {
        title: 'Nasionalisme',
        description:
          'Mampu mewujudkan kepentingan nasional melalui cita-cita dan tujuan yang sama dengan tetap mempertahankan identitas nasional.',
      },
      {
        title: 'Integritas',
        description:
          'Mampu menjunjung tinggi kejujuran, ketangguhan, komitmen dan konsistensi sebagai satu kesatuan sikap untuk mencapai tujuan nasional.',
      },
      {
        title: 'Bela Negara',
        description: 'Mampu berperan aktif dalam mempertahankan eksistensi bangsa dan negara.',
      },
      {
        title: 'Pilar Negara',
        description:
          'Mampu membentuk karakter positif melalui pemahaman dan pengamalan nilai-nilai dalam Pancasila, UUD 1945, NKRI dan Bhinneka Tunggal Ika.',
      },
      {
        title: 'Bahasa Negara',
        description:
          'Mampu menggunakan bahasa Indonesia sebagai bahasa persatuan dalam kehidupan bermasyarakat, berbangsa, dan bernegara.',
      },
    ],
  },
  {
    key: 'TIU',
    icon: <Target className="h-5 w-5" />,
    softClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-800',
    subTopics: [
      {
        title: 'Kemampuan Verbal',
        description: 'Mengukur kemampuan bernalar dan menganalisis informasi berbasis kata.',
        items: [
          'Analogi — bernalar melalui perbandingan dua konsep kata.',
          'Silogisme — menarik kesimpulan dari dua pernyataan.',
          'Analitis — menganalisis informasi dan menarik kesimpulan.',
        ],
      },
      {
        title: 'Kemampuan Numerik',
        description: 'Mengukur kemampuan berhitung dan menganalisis data kuantitatif.',
        items: [
          'Berhitung — kemampuan hitung sederhana.',
          'Deret Angka — melihat pola hubungan angka.',
          'Perbandingan Kuantitatif — menarik kesimpulan dari data kuantitatif.',
          'Soal Cerita — menganalisis informasi kuantitatif dalam konteks cerita.',
        ],
      },
      {
        title: 'Kemampuan Figural',
        description: 'Mengukur kemampuan bernalar melalui pola dan gambar.',
        items: [
          'Analogi — bernalar melalui perbandingan gambar.',
          'Ketidaksamaan — melihat perbedaan beberapa gambar.',
          'Serial — melihat pola hubungan dalam bentuk gambar.',
        ],
      },
    ],
  },
  {
    key: 'TKP',
    icon: <Star className="h-5 w-5" />,
    softClass: 'bg-blue-50 border-blue-200',
    textClass: 'text-blue-700',
    subTopics: [
      {
        title: 'Pelayanan Publik',
        description:
          'Mampu menampilkan perilaku pelayanan yang efektif sesuai tugas dan wewenang yang dimiliki.',
      },
      {
        title: 'Jejaring Kerja',
        description:
          'Mampu membangun hubungan, bekerja sama, berbagi informasi, dan berkolaborasi dengan orang lain secara efektif.',
      },
      {
        title: 'Sosial Budaya',
        description: 'Mampu beradaptasi dan bekerja secara efektif dalam masyarakat yang majemuk.',
      },
      {
        title: 'Teknologi Informasi (TIK)',
        description:
          'Mampu memanfaatkan teknologi informasi secara efektif untuk meningkatkan kinerja.',
      },
      {
        title: 'Profesionalisme',
        description: 'Mampu melaksanakan tugas dan fungsi sesuai tuntutan jabatan.',
      },
      {
        title: 'Anti Radikalisme',
        description:
          'Mengukur pengetahuan, sikap, dan respons terhadap situasi yang berkaitan dengan anti radikalisme.',
      },
    ],
  },
]

export default function MateriClient() {
  return (
    <PageAnimateContainer className="space-y-6">
      <PageAnimateItem>
        <PageHeader
          eyebrow={
            <>
              <BookOpen size={14} aria-hidden="true" /> Kisi-kisi SKD
            </>
          }
          title="Pahami cakupan TWK, TIU, dan TKP."
          description="Gunakan halaman ini sebagai peta materi sebelum memilih Latihan Fokus, Mini Tryout, atau Full Tryout."
        />
      </PageAnimateItem>

      <PageAnimateItem>
        <div className="st-flat-card flex items-start gap-3 p-4 sm:p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
            <Scale className="h-5 w-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Nilai ambang batas</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              Mengacu pada KepmenPANRB Nomor 321 Tahun 2024 tentang Nilai Ambang Batas Seleksi
              Kompetensi Dasar Pengadaan Pegawai Negeri Sipil.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="st-pill bg-red-50 text-red-700">TWK {PASSING_GRADES.TWK}</span>
              <span className="st-pill bg-amber-50 text-amber-800">TIU {PASSING_GRADES.TIU}</span>
              <span className="st-pill bg-blue-50 text-blue-700">TKP {PASSING_GRADES.TKP}</span>
            </div>
          </div>
        </div>
      </PageAnimateItem>

      <PageAnimateItem className="grid gap-4 md:grid-cols-3">
        {materiData.map((section) => {
          const subject = SUBJECTS[section.key]
          const passing = PASSING_GRADES[section.key]
          return (
            <div key={section.key} className="st-flat-card p-5">
              <div className={`flex items-center gap-2 ${section.textClass}`}>
                {section.icon}
                <span className="text-xs font-semibold">{section.key}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-foreground">{subject.name}</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Jumlah soal</dt>
                  <dd className="font-medium tabular-nums text-foreground">
                    {subject.fullMark / 5}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Skor maksimal</dt>
                  <dd className="font-medium tabular-nums text-foreground">{subject.fullMark}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Nilai ambang</dt>
                  <dd className={`font-semibold tabular-nums ${section.textClass}`}>{passing}</dd>
                </div>
              </dl>
            </div>
          )
        })}
      </PageAnimateItem>

      {materiData.map((section) => {
        const subject = SUBJECTS[section.key]
        return (
          <PageAnimateItem key={section.key}>
            <section className="st-card-md p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
                <span className={`st-pill ${section.softClass} ${section.textClass}`}>
                  {section.key}
                </span>
                <h2 className="text-lg font-semibold text-foreground">{subject.name}</h2>
                <Link
                  href={`/cpns/dashboard/drilling-materi#focused-${section.key.toLowerCase()}`}
                  className="st-focus ml-auto inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Latihan {section.key} <ArrowRight size={15} />
                </Link>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {section.subTopics.map((subTopic) => (
                  <article
                    key={subTopic.title}
                    className="rounded-lg border border-border bg-muted/40 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${section.textClass}`} />
                      <div>
                        <h3 className="font-semibold text-foreground">{subTopic.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {subTopic.description}
                        </p>
                        {subTopic.items && subTopic.items.length > 0 && (
                          <ul className="mt-3 space-y-1.5 text-xs leading-5 text-slate-500">
                            {subTopic.items.map((item) => (
                              <li key={item}>• {item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </PageAnimateItem>
        )
      })}

      <PageAnimateItem>
        <section className="st-flat-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Langkah berikutnya</p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">
              Siap mulai berlatih per materi?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Uji pemahamanmu lewat Latihan Fokus per topik atau Mini Tryout per subtes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/cpns/dashboard/drilling-materi">
                Mulai Latihan Fokus <ArrowRight size={15} />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/cpns/dashboard/mini-tryout">Buka Mini Tryout</Link>
            </Button>
          </div>
        </section>
      </PageAnimateItem>
    </PageAnimateContainer>
  )
}
