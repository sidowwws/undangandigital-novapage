import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  Plus,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import ShareModal from '../components/ShareModal'
import { useAuth } from '../context/useAuth'
import { getTemplateById, TEMPLATES } from '../data/templates'
import {
  createInvitation,
  deleteInvitation,
  listUserInvitations,
  updateInvitation,
} from '../lib/invitationService'

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showTemplatePicker, setShowTemplatePicker] = useState(false)
  const [shareTarget, setShareTarget] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let mounted = true
    listUserInvitations(user.id)
      .then((list) => {
        if (!mounted) return
        setInvitations(list)
        setLoading(false)
      })
      .catch((err) => {
        if (!mounted) return
        setError(err.message || 'Gagal memuat daftar undangan.')
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [user])

  const handleCreate = async (templateId) => {
    if (!user) return
    setCreating(true)
    setError('')
    try {
      const created = await createInvitation({ userId: user.id, templateId })
      navigate(`/editor/${created.id}`)
    } catch (err) {
      setError(err.message || 'Gagal membuat undangan.')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus undangan ini?')) return
    try {
      await deleteInvitation(id)
      setInvitations((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setError(err.message || 'Gagal menghapus undangan.')
    }
  }

  const handleTogglePublish = async (invitation, nextState) => {
    try {
      const updated = await updateInvitation(invitation.id, { is_published: nextState })
      setInvitations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      if (shareTarget?.id === updated.id) {
        setShareTarget(updated)
      }
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status publikasi.')
    }
  }

  const publishedCount = invitations.filter((i) => i.is_published).length
  const totalViews = invitations.reduce((acc, i) => acc + (i.views_count || 0), 0)

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B1418]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4D0F1C]/10 px-3 py-1 text-[11px] font-semibold text-[#4D0F1C]">
              <Sparkles className="h-3 w-3" />
              Akun Gratis Aktif
            </span>
            <h1
              className="mt-2 text-3xl font-bold text-[#2B1418]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Studio Undangan Saya
            </h1>
            <p className="mt-1 text-xs text-[#6D4B52]">
              Halo, {user?.user_metadata?.full_name || user?.email}. Semua template gratis siap digunakan dan dibagikan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowTemplatePicker(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#4D0F1C] px-6 py-3 text-xs font-semibold text-[#FAF4EC] shadow-md hover:bg-[#380A13] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Buat Undangan Baru
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
            <p className="text-xs text-[#7B5A5F]">Total Undangan</p>
            <p className="mt-1 text-2xl font-bold">{invitations.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
            <p className="text-xs text-[#7B5A5F]">Sudah Dipublikasikan</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{publishedCount}</p>
          </div>
          <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5">
            <p className="text-xs text-[#7B5A5F]">Total Kunjungan Tamu</p>
            <p className="mt-1 text-2xl font-bold text-[#4D0F1C]">{totalViews}</p>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-12 text-center text-sm text-[#7B5A5F]">Memuat undangan Anda...</div>
        ) : invitations.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#D8C7B4] bg-white p-12 text-center">
            <h3
              className="text-xl font-bold text-[#2B1418]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Belum Ada Undangan Digital
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#6D4B52]">
              Pilih salah satu dari 4 template gratis kami, isi data mempelai, unggah foto &amp; musik favorit, lalu publikasikan dalam hitungan menit.
            </p>
            <button
              type="button"
              onClick={() => setShowTemplatePicker(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4D0F1C] px-6 py-3 text-xs font-semibold text-[#FAF4EC] hover:bg-[#380A13] transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Pilih Template Gratis
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {invitations.map((inv) => {
              const tpl = getTemplateById(inv.template_id)
              return (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5D7C6] bg-white shadow-sm"
                >
                  <div>
                    <div
                      className="flex items-center justify-between px-5 py-4"
                      style={{ backgroundColor: tpl.palette.primary, color: tpl.palette.onPrimary }}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider opacity-85">
                        {tpl.name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          inv.is_published
                            ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                            : 'bg-white/15 text-white/85'
                        }`}
                      >
                        {inv.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3
                        className="text-xl font-bold text-[#2B1418]"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                      >
                        {inv.title}
                      </h3>
                      <p className="mt-1 truncate text-xs text-[#7B5A5F]">/u/{inv.slug}</p>

                      <div className="mt-4 flex items-center gap-4 text-xs text-[#6D4B52]">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {inv.views_count || 0} dilihat
                        </span>
                        <span>
                          Diperbarui{' '}
                          {new Intl.DateTimeFormat('id-ID', {
                            day: 'numeric',
                            month: 'short',
                          }).format(new Date(inv.updated_at))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#EFE7DC] bg-[#FAF7F2]/60 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/editor/${inv.id}`)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#4D0F1C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#370913] transition cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setShareTarget(inv)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D8C7B4] bg-white px-3.5 py-2 text-xs font-semibold text-[#2B1418] hover:bg-[#EFE7DC] transition cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Share
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTogglePublish(inv, !inv.is_published)}
                      title={inv.is_published ? 'Ubah ke Draft' : 'Publish'}
                      className="inline-flex items-center justify-center rounded-full border border-[#D8C7B4] bg-white p-2 text-[#2B1418] hover:bg-[#EFE7DC] transition cursor-pointer"
                    >
                      <Globe className="h-3.5 w-3.5" />
                    </button>

                    {inv.is_published && (
                      <a
                        href={`/u/${inv.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Lihat Halaman Publik"
                        className="inline-flex items-center justify-center rounded-full border border-[#D8C7B4] bg-white p-2 text-[#2B1418] hover:bg-[#EFE7DC] transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(inv.id)}
                      title="Hapus Undangan"
                      className="inline-flex items-center justify-center rounded-full border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {showTemplatePicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E5D7C6] bg-[#FAF7F2] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3
                  className="text-2xl font-bold text-[#2B1418]"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Pilih Template Gratis
                </h3>
                <p className="text-xs text-[#6D4B52]">
                  Anda tetap dapat mengubah template, font, dan foto nanti di dalam editor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTemplatePicker(false)}
                className="rounded-full border border-[#D8C7B4] px-3.5 py-1.5 text-xs font-semibold hover:bg-[#EFE7DC] cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={creating}
                  onClick={() => handleCreate(tpl.id)}
                  className="flex items-center gap-4 rounded-2xl border border-[#E5D7C6] bg-white p-4 text-left hover:border-[#4D0F1C] hover:shadow-md transition cursor-pointer"
                >
                  <div
                    className="flex h-20 w-16 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: tpl.palette.primary,
                      borderColor: tpl.palette.accent,
                      color: tpl.palette.onPrimary,
                    }}
                  >
                    <span
                      className="text-xl"
                      style={{ fontFamily: `'${tpl.defaultFonts.script}', cursive` }}
                    >
                      R&amp;C
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#2B1418]">{tpl.name}</p>
                    <p className="mt-1 text-xs text-[#6D4B52]">{tpl.tagline}</p>
                    <span className="mt-2 inline-block text-[11px] font-semibold text-[#4D0F1C]">
                      {creating ? 'Menyiapkan...' : 'Gunakan Template \u2192'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ShareModal
        invitation={shareTarget}
        onClose={() => setShareTarget(null)}
        onTogglePublish={(nextState) => handleTogglePublish(shareTarget, nextState)}
      />
    </div>
  )
}
