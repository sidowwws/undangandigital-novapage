import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Heart,
  Image as ImageIcon,
  Music,
  Palette,
  Share2,
  Sparkles,
  Type,
  X,
} from 'lucide-react'
import InvitationRenderer from '../components/InvitationRenderer'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/useAuth'
import { createDefaultContent, TEMPLATES } from '../data/templates'
import { createInvitation } from '../lib/invitationService'

export default function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [previewTemplateId, setPreviewTemplateId] = useState(null)
  const [creatingId, setCreatingId] = useState(null)

  const handleUseTemplate = async (templateId) => {
    if (!user) {
      navigate(`/auth?mode=register&template=${templateId}`)
      return
    }
    setCreatingId(templateId)
    try {
      const created = await createInvitation({
        userId: user.id,
        templateId,
      })
      navigate(`/editor/${created.id}`)
    } finally {
      setCreatingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B1418]">
      <Navbar />

      <section className="relative overflow-hidden border-b border-[#E7DDD0] bg-gradient-to-b from-[#4D0F1C] via-[#3B0A14] to-[#26060C] text-[#FAF4EC]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 py-16 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#E5C77B]">
              <Sparkles className="h-3.5 w-3.5" />
              100% GRATIS SETELAH REGISTER &amp; LOGIN
            </span>

            <h1
              className="mt-6 text-4xl font-semibold leading-[1.12] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Rancang Undangan Digital{' '}
              <span className="italic font-normal text-[#E5C77B]">Mewah &amp; Personal</span>{' '}
              dalam Hitungan Menit
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#EADFD5]/85">
              Pilih template editorial bertema Burgundy Royal, Botanical Sage, Azure Porcelain, hingga Noir Luxury.
              Isi data mempelai, unggah foto &amp; background, atur font sesuka hati, tambahkan musik auto-play, lalu bagikan link undangan Anda secara gratis.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/auth?mode=register')}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C9A45C] px-7 py-3.5 text-sm font-bold text-[#2B1418] shadow-lg transition hover:bg-[#D9B66E] cursor-pointer"
              >
                {user ? 'Buka Dashboard Saya' : 'Buat Undangan Gratis Sekarang'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#templates"
                className="inline-flex items-center gap-2 rounded-full border border-[#FAF4EC]/30 px-6 py-3.5 text-sm font-semibold text-[#FAF4EC] hover:bg-white/10 transition"
              >
                Lihat Koleksi Template
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-7 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-[#E5C77B]">4+</p>
                <p className="text-xs text-[#EADFD5]/75">Template Kurasi</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#E5C77B]">Gratis</p>
                <p className="text-xs text-[#EADFD5]/75">Tanpa Watermark Berbayar</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#E5C77B]">Auto-Play</p>
                <p className="text-xs text-[#EADFD5]/75">Musik + Kontrol Stop</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[320px] rounded-[38px] border-[8px] border-[#1A080C] bg-[#FAF4EC] shadow-2xl overflow-hidden">
              <div className="h-[580px] overflow-y-auto no-scrollbar">
                <InvitationRenderer
                  templateId="burgundy-velvet"
                  content={createDefaultContent('burgundy-velvet')}
                  guestName="Bapak/Ibu Tamu Kehormatan"
                  previewMode={true}
                  forceOpened={false}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8D5B34]">
            Koleksi Template Gratis
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl font-semibold text-[#2B1418]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Pilih Gaya Visual Undangan Anda
          </h2>
          <p className="mt-3 text-sm text-[#6D4B52]">
            Semua template di bawah ini gratis digunakan setelah mendaftar. Anda dapat mengganti template, font, foto, maupun warna aksen kapan saja di editor.
          </p>
        </div>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5D7C6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div>
                <div
                  className="relative h-56 p-5 flex flex-col items-center justify-center text-center overflow-hidden"
                  style={{ backgroundColor: tpl.palette.primary, color: tpl.palette.onPrimary }}
                >
                  <span
                    className="absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: tpl.palette.accent, color: '#1B110D' }}
                  >
                    {tpl.badge}
                  </span>

                  <div
                    className="w-28 h-36 rounded-t-full border-2 flex flex-col items-center justify-center px-3"
                    style={{
                      borderColor: tpl.palette.accent,
                      backgroundColor: tpl.palette.surface,
                      color: tpl.palette.text,
                    }}
                  >
                    <span
                      className="text-2xl leading-none"
                      style={{ fontFamily: `'${tpl.defaultFonts.script}', cursive` }}
                    >
                      R &amp; C
                    </span>
                    <span
                      className="mt-2 text-[10px] uppercase tracking-widest opacity-70"
                      style={{ fontFamily: `'${tpl.defaultFonts.heading}', serif` }}
                    >
                      20 . 06 . 27
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3
                    className="text-lg font-bold text-[#2B1418]"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {tpl.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6D4B52]">{tpl.tagline}</p>
                  <div className="mt-3 flex items-center gap-1.5">
                    {[tpl.palette.primary, tpl.palette.surface, tpl.palette.accent].map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <span className="ml-1 text-[11px] text-[#7B5A5F]">
                      {tpl.defaultFonts.heading}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[#EFE7DC] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setPreviewTemplateId(tpl.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D8C7B4] py-2 text-xs font-semibold text-[#2B1418] hover:bg-[#F5EFE6] transition cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Pratinjau
                </button>
                <button
                  type="button"
                  disabled={creatingId === tpl.id}
                  onClick={() => handleUseTemplate(tpl.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#4D0F1C] py-2 text-xs font-semibold text-[#FAF4EC] hover:bg-[#370913] transition cursor-pointer disabled:opacity-60"
                >
                  {creatingId === tpl.id ? 'Membuat...' : 'Pakai Gratis'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="fitur" className="border-y border-[#E7DDD0] bg-[#F3ECE2] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8D5B34]">
              Fitur Studio Lengkap
            </p>
            <h2
              className="mt-2 text-3xl font-semibold text-[#2B1418]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Kendali Penuh di Tangan Anda
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Type,
                title: 'Pilih & Sesuaikan Font',
                desc: 'Kombinasikan font judul (Playfair, Cinzel, Cormorant), kaligrafi (Great Vibes, Alex Brush, Pinyon Script), dan ukuran teks dengan live preview.',
              },
              {
                icon: Music,
                title: 'Musik Auto-Play & Kontrol Stop',
                desc: 'Unggah file MP3 sendiri, tempel URL audio, atau gunakan melodi romantis bawaan. Musik otomatis berputar saat tamu membuka undangan dan bisa dijeda/dihentikan.',
              },
              {
                icon: ImageIcon,
                title: 'Foto & Background Bebas',
                desc: 'Unggah foto sampul, background, foto kedua mempelai, hingga galeri pre-wedding langsung ke Supabase Storage atau gunakan tautan foto.',
              },
              {
                icon: Palette,
                title: 'Kustomisasi Aksen Warna',
                desc: 'Sesuaikan warna aksen emas, sage, biru porselen, atau warna favorit Anda tanpa perlu menulis kode CSS.',
              },
              {
                icon: Heart,
                title: 'RSVP, Ucapan & Amplop Digital',
                desc: 'Tamu dapat mengonfirmasi kehadiran, menulis doa restu secara real-time, serta menyalin nomor rekening tanda kasih dengan satu klik.',
              },
              {
                icon: Share2,
                title: 'Publish & Share WhatsApp Personal',
                desc: 'Satu klik untuk publish ke URL unik Anda dan kirim undangan dengan nama tamu otomatis (?to=Nama+Tamu) langsung ke WhatsApp.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#E5D7C6] bg-[#FAF7F2] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4D0F1C] text-[#E5C77B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#2B1418]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6D4B52]">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="alur" className="mx-auto max-w-5xl px-4 sm:px-6 py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#8D5B34]">
            Alur Penggunaan
          </p>
          <h2
            className="mt-2 text-3xl font-semibold text-[#2B1418]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            4 Langkah Siap Sebar
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { step: '01', title: 'Daftar & Masuk', desc: 'Buat akun gratis dan langsung akses semua template.' },
            { step: '02', title: 'Pilih Template & Font', desc: 'Tentukan tema visual, pasangan font, dan warna aksen.' },
            { step: '03', title: 'Isi Form & Upload Media', desc: 'Lengkapi nama, jadwal, kisah cinta, foto background, serta musik.' },
            { step: '04', title: 'Publish & Bagikan', desc: 'Aktifkan tautan undangan dan kirim ke WhatsApp para tamu.' },
          ].map((flow) => (
            <div
              key={flow.step}
              className="rounded-3xl border border-[#E5D7C6] bg-white p-6 relative"
            >
              <span
                className="text-3xl font-bold text-[#C9A45C]/60"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {flow.step}
              </span>
              <h3 className="mt-3 text-sm font-bold text-[#2B1418]">{flow.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6D4B52]">{flow.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-[#4D0F1C] px-8 py-10 text-center text-[#FAF4EC]">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5C77B]">
            <CheckCircle2 className="h-4 w-4" />
            Siap Digunakan Sekarang
          </div>
          <h3
            className="mt-2 text-2xl sm:text-3xl font-semibold"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Mulai Buat Undangan Digital Pertama Anda
          </h3>
          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/auth?mode=register')}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#2B1418] hover:bg-[#D9B66E] transition cursor-pointer"
          >
            {user ? 'Ke Dashboard' : 'Daftar Gratis'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {previewTemplateId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-[36px] border-4 border-[#2B1418] bg-[#FAF4EC] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5D7C6] bg-white px-5 py-3">
              <span className="text-xs font-bold text-[#2B1418]">
                Pratinjau: {TEMPLATES.find((t) => t.id === previewTemplateId)?.name}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUseTemplate(previewTemplateId)}
                  className="rounded-full bg-[#4D0F1C] px-3.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Pakai Template
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTemplateId(null)}
                  className="rounded-full p-1.5 text-[#6D4B52] hover:bg-[#EFE7DC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <InvitationRenderer
                templateId={previewTemplateId}
                content={createDefaultContent(previewTemplateId)}
                guestName="Tamu Undangan"
                previewMode={true}
                forceOpened={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
