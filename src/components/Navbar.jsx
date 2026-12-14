import { Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Sparkles, UserPlus } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const { user, signOut, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DDD0] bg-[#FAF7F2]/90 backdrop-blur-md">
      {!isSupabaseConfigured && (
        <div className="bg-[#4D0F1C] px-4 py-1.5 text-center text-[11px] text-[#FAF4EC]">
          Mode Pratinjau Lokal aktif. Salin <code className="underline">sqema.sql</code> ke Supabase &amp; isi <code className="underline">.env</code> untuk penyimpanan cloud permanen.
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4D0F1C] text-[#C9A45C] shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <span
              className="block text-lg font-bold tracking-tight text-[#2B1418]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              NovaPage
            </span>
            <span className="block -mt-1 text-[10px] uppercase tracking-[0.2em] text-[#7B5A5F]">
              Undangan Digital
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A3337]">
          <a href="/#templates" className="hover:text-[#4D0F1C] transition">
            Template Gratis
          </a>
          <a href="/#fitur" className="hover:text-[#4D0F1C] transition">
            Fitur
          </a>
          <a href="/#alur" className="hover:text-[#4D0F1C] transition">
            Cara Kerja
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#4D0F1C] px-4 py-2 text-xs font-semibold text-[#FAF4EC] hover:bg-[#3A0A14] transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C7B4] px-3.5 py-2 text-xs font-medium text-[#4A3337] hover:bg-[#EFE7DC] transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth?mode=login"
                className="rounded-full px-4 py-2 text-xs font-semibold text-[#4D0F1C] hover:bg-[#EFE7DC] transition"
              >
                Masuk
              </Link>
              <Link
                to="/auth?mode=register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4D0F1C] px-4 py-2 text-xs font-semibold text-[#FAF4EC] shadow-sm hover:bg-[#3A0A14] transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Daftar Gratis
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
