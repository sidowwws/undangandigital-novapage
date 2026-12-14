import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Lock, Mail, Sparkles, User } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { createInvitation } from '../lib/invitationService'

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'login' ? 'login' : 'register'
  const templateParam = searchParams.get('template')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const { user, signIn, signUp, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  const switchMode = (nextMode) => {
    const next = new URLSearchParams(searchParams)
    next.set('mode', nextMode)
    setSearchParams(next)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)

    try {
      if (mode === 'register') {
        const res = await signUp({ email, password, fullName })
        if (res.needsEmailConfirmation) {
          setNotice(
            'Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk konfirmasi sebelum masuk.'
          )
          setLoading(false)
          return
        }
        if (templateParam && res.user) {
          const created = await createInvitation({
            userId: res.user.id,
            templateId: templateParam,
          })
          navigate(`/editor/${created.id}`, { replace: true })
          return
        }
        navigate('/dashboard', { replace: true })
      } else {
        const res = await signIn({ email, password })
        if (templateParam && res.user) {
          const created = await createInvitation({
            userId: res.user.id,
            templateId: templateParam,
          })
          navigate(`/editor/${created.id}`, { replace: true })
          return
        }
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan autentikasi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#FAF7F2]">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#4D0F1C] p-12 text-[#FAF4EC]">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C9A45C] text-[#2B1418]">
            <Sparkles className="h-5 w-5" />
          </div>
          <span
            className="text-2xl font-bold"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            NovaPage
          </span>
        </Link>

        <div>
          <span className="inline-block rounded-full border border-[#C9A45C]/40 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#E5C77B]">
            Gratis Tanpa Batas
          </span>
          <h1
            className="mt-5 text-4xl font-semibold leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Mulai Rancang Undangan Impian Anda
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#EADFD5]/80">
            Setelah masuk, Anda otomatis mendapatkan akses gratis ke semua template premium, editor tipografi &amp; foto, musik auto-play, serta fitur publish &amp; share link.
          </p>

          <ul className="mt-8 space-y-3 text-xs text-[#EADFD5]/90">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#E5C77B]" />
              Akses penuh 4 template editorial &amp; luxury
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#E5C77B]" />
              Bebas ganti font, foto background, dan musik latar
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#E5C77B]" />
              Buku tamu RSVP &amp; ucapan doa tersimpan aman
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#EADFD5]/55">NovaPage Digital Invitation Studio</p>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md rounded-3xl border border-[#E5D7C6] bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-xs font-semibold text-[#7B5A5F] hover:text-[#4D0F1C]">
              &larr; Kembali ke Beranda
            </Link>
            {!isSupabaseConfigured && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                Mode Lokal
              </span>
            )}
          </div>

          <h2
            className="mt-6 text-2xl font-bold text-[#2B1418]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {mode === 'register' ? 'Buat Akun Gratis' : 'Masuk ke Akun Anda'}
          </h2>
          <p className="mt-1 text-xs text-[#6D4B52]">
            {mode === 'register'
              ? 'Daftar sekarang untuk menggunakan semua template undangan secara gratis.'
              : 'Lanjutkan mengedit dan membagikan undangan digital Anda.'}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-2xl bg-[#F3ECE2] p-1">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#2B1418] shadow-sm' : 'text-[#6D4B52]'
              }`}
            >
              Daftar Baru
            </button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#2B1418] shadow-sm' : 'text-[#6D4B52]'
              }`}
            >
              Masuk
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#4A3337] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#8A6D72]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Rangga Wijaya"
                    className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#4D0F1C]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4A3337] mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#8A6D72]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#4D0F1C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A3337] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#8A6D72]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#4D0F1C]"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            {notice && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-700">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4D0F1C] py-3 text-sm font-semibold text-[#FAF4EC] hover:bg-[#380A13] transition cursor-pointer disabled:opacity-60"
            >
              {loading
                ? 'Memproses...'
                : mode === 'register'
                ? 'Daftar & Akses Gratis'
                : 'Masuk ke Studio'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
