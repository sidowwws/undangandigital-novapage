import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Eye,
  Globe,
  Heart,
  Image as ImageIcon,
  Layers,
  Monitor,
  Music,
  Palette,
  Play,
  Plus,
  Save,
  Settings,
  Share2,
  Smartphone,
  Square,
  Trash2,
  Type,
  Upload,
  Users,
} from 'lucide-react'
import InvitationRenderer from '../components/InvitationRenderer'
import ShareModal from '../components/ShareModal'
import { useAuth } from '../context/useAuth'
import {
  BODY_FONTS,
  BUILT_IN_MUSIC,
  CURATED_PHOTOS,
  FONT_SCALES,
  HEADING_FONTS,
  SCRIPT_FONTS,
  TEMPLATES,
} from '../data/templates'
import {
  getInvitationById,
  slugifyText,
  updateInvitation,
  uploadInvitationMedia,
} from '../lib/invitationService'
import { musicEngine } from '../utils/musicPlayer'

const TABS = [
  { id: 'design', label: 'Template & Font', icon: Type },
  { id: 'couple', label: 'Mempelai & Acara', icon: Users },
  { id: 'media', label: 'Foto & Background', icon: ImageIcon },
  { id: 'story', label: 'Kisah & Hadiah', icon: Heart },
  { id: 'music', label: 'Musik & Audio', icon: Music },
  { id: 'settings', label: 'Link & Bagian', icon: Settings },
]

export default function EditorPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [invitation, setInvitation] = useState(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [templateId, setTemplateId] = useState('burgundy-velvet')
  const [content, setContent] = useState(null)
  const [activeTab, setActiveTab] = useState('design')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')
  const [error, setError] = useState('')
  const [uploadingField, setUploadingField] = useState('')

  const [previewDevice, setPreviewDevice] = useState('mobile')
  const [previewOpened, setPreviewOpened] = useState(true)
  const [mobileShowPreview, setMobileShowPreview] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [isTestingMusic, setIsTestingMusic] = useState(false)

  useEffect(() => {
    const unsub = musicEngine.subscribe((playing) => setIsTestingMusic(playing))
    return () => {
      unsub()
      musicEngine.stop(true)
    }
  }, [])

  useEffect(() => {
    let mounted = true
    getInvitationById(id)
      .then((data) => {
        if (!mounted) return
        if (!data) {
          setError('Undangan tidak ditemukan.')
          setLoading(false)
          return
        }
        if (user && data.user_id !== user.id) {
          setError('Anda tidak memiliki akses ke undangan ini.')
          setLoading(false)
          return
        }
        setInvitation(data)
        setTitle(data.title || '')
        setSlug(data.slug || '')
        setTemplateId(data.template_id || 'burgundy-velvet')
        setContent(data.content)
        setLoading(false)
      })
      .catch((err) => {
        if (!mounted) return
        setError(err.message || 'Gagal memuat undangan.')
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [id, user])

  const updateContentPath = (updater) => {
    setContent((prev) => {
      const next = structuredClone(prev)
      updater(next)
      return next
    })
  }

  const handleTemplateSwitch = (nextTplId) => {
    const tpl = TEMPLATES.find((t) => t.id === nextTplId)
    setTemplateId(nextTplId)
    if (tpl) {
      updateContentPath((draft) => {
        draft.typography = {
          ...draft.typography,
          headingFont: tpl.defaultFonts.heading,
          scriptFont: tpl.defaultFonts.script,
          bodyFont: tpl.defaultFonts.body,
          customAccentColor: '',
        }
      })
    }
  }

  const handleSave = async (overridePublish) => {
    if (!invitation || !content) return
    setSaving(true)
    setError('')
    setSavedNotice('')
    try {
      const cleanSlug = slugifyText(slug) || invitation.slug
      const nextPublished =
        typeof overridePublish === 'boolean' ? overridePublish : invitation.is_published
      const updated = await updateInvitation(invitation.id, {
        title: title.trim() || `${content.groom.nickname} & ${content.bride.nickname}`,
        slug: cleanSlug,
        template_id: templateId,
        is_published: nextPublished,
        content,
      })
      setInvitation(updated)
      setSlug(updated.slug)
      setSavedNotice(
        typeof overridePublish === 'boolean'
          ? nextPublished
            ? 'Undangan berhasil dipublikasikan!'
            : 'Undangan diubah ke Draft.'
          : 'Perubahan tersimpan.'
      )
      window.setTimeout(() => setSavedNotice(''), 3000)
    } catch (err) {
      setError(err.message || 'Gagal menyimpan perubahan.')
    } finally {
      setSaving(false)
    }
  }

  const handleFileUpload = async (file, fieldKey, folder, onUrl) => {
    if (!file || !user) return
    setUploadingField(fieldKey)
    setError('')
    try {
      const url = await uploadInvitationMedia({ userId: user.id, file, folder })
      onUrl(url)
    } catch (err) {
      setError(err.message || 'Gagal mengunggah file.')
    } finally {
      setUploadingField('')
    }
  }

  const handleTestMusic = () => {
    if (isTestingMusic) {
      musicEngine.stop(true)
    } else {
      musicEngine.start(content.music)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#6D4B52]">
        Memuat studio editor...
      </div>
    )
  }

  if (!invitation || !content) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FAF7F2] p-6 text-center">
        <p className="text-sm text-red-700">{error || 'Undangan tidak tersedia.'}</p>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="rounded-full bg-[#4D0F1C] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          Kembali ke Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-[#F5EFE6] text-[#2B1418] overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E0D2C0] bg-white px-3 sm:px-4 py-2.5 shrink-0">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D8C7B4] px-3 py-1.5 text-xs font-semibold text-[#4A3337] hover:bg-[#F5EFE6] transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul Undangan"
            className="min-w-0 flex-1 sm:flex-initial sm:w-56 rounded-lg border border-transparent px-2 py-1 text-sm font-bold text-[#2B1418] hover:border-[#DFD1C0] focus:border-[#4D0F1C] focus:outline-none"
            style={{ fontFamily: "'Playfair Display', serif" }}
          />

          <span
            className={`hidden md:inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
              invitation.is_published
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {invitation.is_published ? 'Published' : 'Draft'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {savedNotice && (
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              {savedNotice}
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileShowPreview(!mobileShowPreview)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-[#D8C7B4] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            {mobileShowPreview ? 'Edit Form' : 'Pratinjau'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4D0F1C] px-4 py-1.5 text-xs font-semibold text-[#4D0F1C] hover:bg-[#4D0F1C]/5 transition cursor-pointer disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(!invitation.is_published)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4D0F1C] px-4 py-1.5 text-xs font-semibold text-[#FAF4EC] hover:bg-[#360912] transition cursor-pointer disabled:opacity-60"
          >
            <Globe className="h-3.5 w-3.5" />
            {invitation.is_published ? 'Published' : 'Publish'}
          </button>

          <button
            type="button"
            onClick={async () => {
              await handleSave()
              setShowShareModal(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A45C] px-4 py-1.5 text-xs font-bold text-[#2B1418] hover:bg-[#D9B66E] transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            Bagikan
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs text-red-700 text-center">
          {error}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div
          className={`${
            mobileShowPreview ? 'hidden' : 'flex'
          } lg:flex w-full lg:w-[52%] xl:w-[48%] flex-col border-r border-[#E0D2C0] bg-[#FAF7F2] overflow-hidden`}
        >
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#E5D7C6] bg-white px-3 py-2.5 shrink-0 no-scrollbar">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#4D0F1C] text-[#FAF4EC]'
                      : 'text-[#6D4B52] hover:bg-[#F3ECE2]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {activeTab === 'design' && (
              <>
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#2B1418]">
                    <Layers className="h-4 w-4 text-[#4D0F1C]" />
                    Pilih Template Undangan
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleTemplateSwitch(tpl.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                          templateId === tpl.id
                            ? 'border-[#4D0F1C] bg-white ring-2 ring-[#4D0F1C]/20'
                            : 'border-[#E5D7C6] bg-white/70 hover:bg-white'
                        }`}
                      >
                        <div
                          className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border text-xs font-bold"
                          style={{
                            backgroundColor: tpl.palette.primary,
                            borderColor: tpl.palette.accent,
                            color: tpl.palette.onPrimary,
                            fontFamily: `'${tpl.defaultFonts.script}', cursive`,
                          }}
                        >
                          R&amp;C
                        </div>
                        <div>
                          <p className="text-xs font-bold">{tpl.name}</p>
                          <p className="text-[11px] text-[#7B5A5F]">{tpl.badge}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#2B1418]">
                    <Type className="h-4 w-4 text-[#4D0F1C]" />
                    Kustomisasi Font &amp; Tipografi
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4246] mb-1.5">
                      Font Kaligrafi Nama Mempelai
                    </label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {SCRIPT_FONTS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() =>
                            updateContentPath((d) => {
                              d.typography.scriptFont = f.id
                            })
                          }
                          className={`rounded-xl border p-3 text-center transition cursor-pointer ${
                            content.typography.scriptFont === f.id
                              ? 'border-[#4D0F1C] bg-[#4D0F1C]/5'
                              : 'border-[#E5D7C6] hover:bg-[#FAF7F2]'
                          }`}
                        >
                          <span className="block text-xl" style={{ fontFamily: f.style }}>
                            Rangga &amp; Cinta
                          </span>
                          <span className="block mt-1 text-[10px] font-medium text-[#7B5A5F]">
                            {f.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#5B4246] mb-1.5">
                      Font Judul &amp; Section
                    </label>
                    <select
                      value={content.typography.headingFont}
                      onChange={(e) =>
                        updateContentPath((d) => {
                          d.typography.headingFont = e.target.value
                        })
                      }
                      className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm outline-none"
                    >
                      {HEADING_FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label} — {f.vibe}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#5B4246] mb-1.5">
                        Font Teks Isi (Body)
                      </label>
                      <select
                        value={content.typography.bodyFont}
                        onChange={(e) =>
                          updateContentPath((d) => {
                            d.typography.bodyFont = e.target.value
                          })
                        }
                        className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm outline-none"
                      >
                        {BODY_FONTS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#5B4246] mb-1.5">
                        Ukuran Skala Font
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F3ECE2] p-1">
                        {FONT_SCALES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() =>
                              updateContentPath((d) => {
                                d.typography.fontScale = s.id
                              })
                            }
                            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                              content.typography.fontScale === s.id
                                ? 'bg-white text-[#2B1418] shadow-sm'
                                : 'text-[#6D4B52]'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-[#5B4246] mb-1.5">
                      <Palette className="h-3.5 w-3.5" />
                      Warna Aksen Kustom (Opsional)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={content.typography.customAccentColor || '#C9A45C'}
                        onChange={(e) =>
                          updateContentPath((d) => {
                            d.typography.customAccentColor = e.target.value
                          })
                        }
                        className="h-10 w-14 cursor-pointer rounded-lg border border-[#DFD1C0] bg-white p-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateContentPath((d) => {
                            d.typography.customAccentColor = ''
                          })
                        }
                        className="rounded-full border border-[#D8C7B4] px-3.5 py-1.5 text-xs font-medium hover:bg-[#F3ECE2] cursor-pointer"
                      >
                        Reset Warna Bawaan
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'couple' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold">Sambutan &amp; Kutipan</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FieldInput
                      label="Label Acara"
                      value={content.eventLabel}
                      onChange={(v) => updateContentPath((d) => (d.eventLabel = v))}
                    />
                    <FieldInput
                      label="Sumber Kutipan"
                      value={content.quoteSource}
                      onChange={(v) => updateContentPath((d) => (d.quoteSource = v))}
                    />
                  </div>
                  <FieldTextarea
                    label="Subjudul Sampul"
                    value={content.coverSubtitle}
                    onChange={(v) => updateContentPath((d) => (d.coverSubtitle = v))}
                  />
                  <FieldTextarea
                    label="Kutipan / Ayat Pembuka"
                    value={content.openingQuote}
                    onChange={(v) => updateContentPath((d) => (d.openingQuote = v))}
                  />
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold">Data Mempelai Pria</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FieldInput
                      label="Nama Panggilan"
                      value={content.groom.nickname}
                      onChange={(v) => updateContentPath((d) => (d.groom.nickname = v))}
                    />
                    <FieldInput
                      label="Instagram"
                      value={content.groom.instagram}
                      onChange={(v) => updateContentPath((d) => (d.groom.instagram = v))}
                    />
                  </div>
                  <FieldInput
                    label="Nama Lengkap & Gelar"
                    value={content.groom.fullName}
                    onChange={(v) => updateContentPath((d) => (d.groom.fullName = v))}
                  />
                  <FieldInput
                    label="Nama Kedua Orang Tua"
                    value={content.groom.parents}
                    onChange={(v) => updateContentPath((d) => (d.groom.parents = v))}
                  />
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold">Data Mempelai Wanita</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FieldInput
                      label="Nama Panggilan"
                      value={content.bride.nickname}
                      onChange={(v) => updateContentPath((d) => (d.bride.nickname = v))}
                    />
                    <FieldInput
                      label="Instagram"
                      value={content.bride.instagram}
                      onChange={(v) => updateContentPath((d) => (d.bride.instagram = v))}
                    />
                  </div>
                  <FieldInput
                    label="Nama Lengkap & Gelar"
                    value={content.bride.fullName}
                    onChange={(v) => updateContentPath((d) => (d.bride.fullName = v))}
                  />
                  <FieldInput
                    label="Nama Kedua Orang Tua"
                    value={content.bride.parents}
                    onChange={(v) => updateContentPath((d) => (d.bride.parents = v))}
                  />
                </div>

                {['akad', 'resepsi'].map((key) => (
                  <div key={key} className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                    <h3 className="text-sm font-bold">
                      Detail {key === 'akad' ? 'Acara Utama (Akad / Pemberkatan)' : 'Resepsi'}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <FieldInput
                        label="Nama Acara"
                        value={content.events[key].title}
                        onChange={(v) => updateContentPath((d) => (d.events[key].title = v))}
                      />
                      <FieldInput
                        label="Tanggal"
                        type="date"
                        value={content.events[key].date}
                        onChange={(v) => updateContentPath((d) => (d.events[key].date = v))}
                      />
                      <FieldInput
                        label="Waktu / Jam"
                        value={content.events[key].time}
                        onChange={(v) => updateContentPath((d) => (d.events[key].time = v))}
                      />
                      <FieldInput
                        label="Nama Tempat / Gedung"
                        value={content.events[key].venue}
                        onChange={(v) => updateContentPath((d) => (d.events[key].venue = v))}
                      />
                    </div>
                    <FieldInput
                      label="Alamat Lengkap"
                      value={content.events[key].address}
                      onChange={(v) => updateContentPath((d) => (d.events[key].address = v))}
                    />
                    <FieldInput
                      label="Link Google Maps"
                      value={content.events[key].mapsUrl}
                      onChange={(v) => updateContentPath((d) => (d.events[key].mapsUrl = v))}
                    />
                  </div>
                ))}

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <FieldInput
                    label="Dress Code (Opsional)"
                    value={content.events.dressCode}
                    onChange={(v) => updateContentPath((d) => (d.events.dressCode = v))}
                  />
                  <FieldTextarea
                    label="Pesan Penutup"
                    value={content.closingMessage}
                    onChange={(v) => updateContentPath((d) => (d.closingMessage = v))}
                  />
                </div>
              </div>
            )}

            {activeTab === 'media' && (
              <div className="space-y-5">
                <PhotoFieldCard
                  title="Foto Background Sampul"
                  value={content.media.coverPhotoUrl}
                  uploading={uploadingField === 'cover'}
                  presets={CURATED_PHOTOS.covers}
                  onChange={(url) => updateContentPath((d) => (d.media.coverPhotoUrl = url))}
                  onUpload={(file) =>
                    handleFileUpload(file, 'cover', 'images', (url) =>
                      updateContentPath((d) => (d.media.coverPhotoUrl = url))
                    )
                  }
                />

                <PhotoFieldCard
                  title="Foto Utama Pasangan (Hero)"
                  value={content.media.couplePhotoUrl}
                  uploading={uploadingField === 'couple'}
                  presets={CURATED_PHOTOS.covers}
                  onChange={(url) => updateContentPath((d) => (d.media.couplePhotoUrl = url))}
                  onUpload={(file) =>
                    handleFileUpload(file, 'couple', 'images', (url) =>
                      updateContentPath((d) => (d.media.couplePhotoUrl = url))
                    )
                  }
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <PhotoFieldCard
                    title="Foto Mempelai Pria"
                    value={content.groom.photoUrl}
                    uploading={uploadingField === 'groom'}
                    presets={CURATED_PHOTOS.grooms}
                    onChange={(url) => updateContentPath((d) => (d.groom.photoUrl = url))}
                    onUpload={(file) =>
                      handleFileUpload(file, 'groom', 'images', (url) =>
                        updateContentPath((d) => (d.groom.photoUrl = url))
                      )
                    }
                  />
                  <PhotoFieldCard
                    title="Foto Mempelai Wanita"
                    value={content.bride.photoUrl}
                    uploading={uploadingField === 'bride'}
                    presets={CURATED_PHOTOS.brides}
                    onChange={(url) => updateContentPath((d) => (d.bride.photoUrl = url))}
                    onUpload={(file) =>
                      handleFileUpload(file, 'bride', 'images', (url) =>
                        updateContentPath((d) => (d.bride.photoUrl = url))
                      )
                    }
                  />
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">Galeri Foto</h3>
                    <label className="inline-flex items-center gap-1.5 rounded-full bg-[#4D0F1C] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-[#370913]">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingField === 'gallery' ? 'Mengunggah...' : 'Upload Foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          handleFileUpload(file, 'gallery', 'gallery', (url) =>
                            updateContentPath((d) => d.media.gallery.push(url))
                          )
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    {content.media.gallery.map((url, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <img
                          src={url}
                          alt={`Galeri ${idx + 1}`}
                          className="h-11 w-11 shrink-0 rounded-lg object-cover border border-[#E5D7C6]"
                        />
                        <input
                          type="text"
                          value={url}
                          onChange={(e) =>
                            updateContentPath((d) => {
                              d.media.gallery[idx] = e.target.value
                            })
                          }
                          placeholder="https://..."
                          className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3 py-2 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateContentPath((d) => {
                              d.media.gallery.splice(idx, 1)
                            })
                          }
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateContentPath((d) =>
                        d.media.gallery.push(CURATED_PHOTOS.galleries[0])
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4D0F1C] hover:underline cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Slot Foto URL
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'story' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">Timeline Kisah Cinta</h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateContentPath((d) =>
                          d.loveStory.push({
                            year: '2026',
                            title: 'Momen Baru',
                            story: 'Ceritakan momen spesial Anda di sini.',
                          })
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#4D0F1C] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Kisah
                    </button>
                  </div>

                  <div className="space-y-4">
                    {content.loveStory.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#E5D7C6] bg-[#FAF7F2] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#4D0F1C]">
                            Kisah #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateContentPath((d) => d.loveStory.splice(idx, 1))
                            }
                            className="text-red-600 hover:underline text-xs cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          <FieldInput
                            label="Tahun"
                            value={item.year}
                            onChange={(v) =>
                              updateContentPath((d) => (d.loveStory[idx].year = v))
                            }
                          />
                          <div className="sm:col-span-2">
                            <FieldInput
                              label="Judul Momen"
                              value={item.title}
                              onChange={(v) =>
                                updateContentPath((d) => (d.loveStory[idx].title = v))
                              }
                            />
                          </div>
                        </div>
                        <FieldTextarea
                          label="Cerita Singkat"
                          value={item.story}
                          onChange={(v) =>
                            updateContentPath((d) => (d.loveStory[idx].story = v))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">Rekening &amp; Amplop Digital</h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateContentPath((d) =>
                          d.gifts.push({
                            bankName: 'Bank / E-Wallet',
                            accountNumber: '081234567890',
                            accountHolder: 'Nama Pemilik',
                          })
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#4D0F1C] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Rekening
                    </button>
                  </div>

                  <div className="space-y-3">
                    {content.gifts.map((gift, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#E5D7C6] bg-[#FAF7F2] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#4D0F1C]">
                            Rekening #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateContentPath((d) => d.gifts.splice(idx, 1))}
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                        <FieldInput
                          label="Nama Bank / E-Wallet"
                          value={gift.bankName}
                          onChange={(v) =>
                            updateContentPath((d) => (d.gifts[idx].bankName = v))
                          }
                        />
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <FieldInput
                            label="Nomor Rekening"
                            value={gift.accountNumber}
                            onChange={(v) =>
                              updateContentPath((d) => (d.gifts[idx].accountNumber = v))
                            }
                          />
                          <FieldInput
                            label="Atas Nama"
                            value={gift.accountHolder}
                            onChange={(v) =>
                              updateContentPath((d) => (d.gifts[idx].accountHolder = v))
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'music' && (
              <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold">Musik Latar Undangan</h3>
                    <p className="text-xs text-[#7B5A5F]">
                      Otomatis diputar saat tamu menekan &ldquo;Buka Undangan&rdquo; dan dilengkapi tombol Stop/Jeda.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={content.music.enabled}
                    onChange={(e) =>
                      updateContentPath((d) => {
                        d.music.enabled = e.target.checked
                      })
                    }
                    className="h-5 w-5 accent-[#4D0F1C] cursor-pointer"
                  />
                </div>

                {content.music.enabled && (
                  <>
                    <label className="flex items-center justify-between rounded-xl border border-[#E5D7C6] bg-[#FAF7F2] px-4 py-3 text-xs font-medium cursor-pointer">
                      <span>Putar otomatis saat undangan dibuka</span>
                      <input
                        type="checkbox"
                        checked={content.music.autoPlay !== false}
                        onChange={(e) =>
                          updateContentPath((d) => {
                            d.music.autoPlay = e.target.checked
                          })
                        }
                        className="h-4 w-4 accent-[#4D0F1C]"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F3ECE2] p-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateContentPath((d) => {
                            d.music.mode = 'preset'
                          })
                        }
                        className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                          content.music.mode !== 'custom'
                            ? 'bg-white text-[#2B1418] shadow-sm'
                            : 'text-[#6D4B52]'
                        }`}
                      >
                        Melodi Romantis Bawaan
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateContentPath((d) => {
                            d.music.mode = 'custom'
                          })
                        }
                        className={`rounded-xl py-2 text-xs font-semibold transition cursor-pointer ${
                          content.music.mode === 'custom'
                            ? 'bg-white text-[#2B1418] shadow-sm'
                            : 'text-[#6D4B52]'
                        }`}
                      >
                        Upload MP3 / URL Sendiri
                      </button>
                    </div>

                    {content.music.mode !== 'custom' ? (
                      <div className="space-y-2.5">
                        {BUILT_IN_MUSIC.map((track) => (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() =>
                              updateContentPath((d) => {
                                d.music.presetId = track.id
                              })
                            }
                            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition cursor-pointer ${
                              content.music.presetId === track.id
                                ? 'border-[#4D0F1C] bg-[#4D0F1C]/5'
                                : 'border-[#E5D7C6] hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <div>
                              <p className="text-xs font-bold text-[#2B1418]">{track.title}</p>
                              <p className="text-[11px] text-[#7B5A5F]">{track.artist}</p>
                            </div>
                            {content.music.presetId === track.id && (
                              <Check className="h-4 w-4 text-[#4D0F1C]" />
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <FieldInput
                          label="Judul Lagu"
                          value={content.music.customTitle}
                          onChange={(v) =>
                            updateContentPath((d) => (d.music.customTitle = v))
                          }
                        />
                        <FieldInput
                          label="URL Audio (.mp3 / .ogg / .wav)"
                          value={content.music.customUrl}
                          onChange={(v) =>
                            updateContentPath((d) => (d.music.customUrl = v))
                          }
                          placeholder="https://.../lagu-pernikahan.mp3"
                        />
                        <label className="inline-flex items-center gap-2 rounded-full border border-[#4D0F1C] px-4 py-2 text-xs font-semibold text-[#4D0F1C] hover:bg-[#4D0F1C]/5 cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingField === 'audio'
                            ? 'Mengunggah Audio...'
                            : 'Unggah File MP3 dari Perangkat'}
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              handleFileUpload(file, 'audio', 'audio', (url) =>
                                updateContentPath((d) => {
                                  d.music.customUrl = url
                                  d.music.customTitle = file.name.replace(/\.[^/.]+$/, '')
                                })
                              )
                              e.target.value = ''
                            }}
                          />
                        </label>
                      </div>
                    )}

                    <div className="flex items-center gap-2 border-t border-[#EFE7DC] pt-4">
                      <button
                        type="button"
                        onClick={handleTestMusic}
                        className="inline-flex items-center gap-2 rounded-full bg-[#2B1418] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4D0F1C] transition cursor-pointer"
                      >
                        {isTestingMusic ? (
                          <>
                            <Square className="h-3.5 w-3.5 fill-current" />
                            Hentikan Uji Audio
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Uji Putar Musik
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold">Alamat Link Undangan</h3>
                  <label className="block text-xs font-semibold text-[#5B4246]">
                    Custom Slug URL
                  </label>
                  <div className="flex items-center rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3 py-2 text-xs">
                    <span className="text-[#7B5A5F] shrink-0">
                      {window.location.origin}/u/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(slugifyText(e.target.value))}
                      className="w-full bg-transparent font-semibold text-[#2B1418] outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5D7C6] bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold">Tampilkan / Sembunyikan Bagian</h3>
                  {[
                    { key: 'countdown', label: 'Hitung Mundur Acara (Countdown)' },
                    { key: 'loveStory', label: 'Timeline Kisah Cinta' },
                    { key: 'gallery', label: 'Galeri Foto' },
                    { key: 'gift', label: 'Tanda Kasih / Rekening' },
                    { key: 'rsvp', label: 'RSVP & Buku Ucapan Tamu' },
                  ].map((sec) => (
                    <label
                      key={sec.key}
                      className="flex items-center justify-between rounded-xl border border-[#EFE7DC] px-4 py-2.5 text-xs font-medium cursor-pointer"
                    >
                      <span>{sec.label}</span>
                      <input
                        type="checkbox"
                        checked={content.sections?.[sec.key] !== false}
                        onChange={(e) =>
                          updateContentPath((d) => {
                            if (!d.sections) d.sections = {}
                            d.sections[sec.key] = e.target.checked
                          })
                        }
                        className="h-4 w-4 accent-[#4D0F1C]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className={`${
            mobileShowPreview ? 'flex' : 'hidden'
          } lg:flex flex-1 flex-col items-center bg-[#E8DFD3] overflow-hidden`}
        >
          <div className="flex w-full items-center justify-between border-b border-[#D8C7B4] bg-[#F3ECE2] px-4 py-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-[#2B1418] text-white'
                    : 'text-[#6D4B52] hover:bg-white/60'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-[#2B1418] text-white'
                    : 'text-[#6D4B52] hover:bg-white/60'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewOpened(false)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  !previewOpened ? 'bg-[#4D0F1C] text-white' : 'text-[#6D4B52] bg-white'
                }`}
              >
                Lihat Sampul
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpened(true)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                  previewOpened ? 'bg-[#4D0F1C] text-white' : 'text-[#6D4B52] bg-white'
                }`}
              >
                Lihat Isi
              </button>
            </div>
          </div>

          <div className="flex-1 w-full overflow-y-auto p-3 sm:p-6 flex justify-center">
            <div
              className={`overflow-y-auto bg-white shadow-2xl transition-all duration-300 ${
                previewDevice === 'mobile'
                  ? 'w-full max-w-[375px] rounded-[32px] sm:rounded-[38px] border-[6px] sm:border-[8px] border-[#1F1517] h-[640px] sm:h-[700px]'
                  : 'w-full max-w-4xl rounded-2xl border border-[#D8C7B4] h-full'
              }`}
            >
              <InvitationRenderer
                key={String(previewOpened)}
                templateId={templateId}
                content={content}
                guestName="Bapak/Ibu Tamu Kehormatan"
                previewMode={true}
                forceOpened={previewOpened}
              />
            </div>
          </div>
        </div>
      </div>

      <ShareModal
        invitation={showShareModal ? invitation : null}
        onClose={() => setShowShareModal(false)}
        onTogglePublish={(nextState) => handleSave(nextState)}
      />
    </div>
  )
}

function FieldInput({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#5B4246] mb-1">{label}</label>
      <input
        type={type}
        value={value || ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#2B1418] outline-none focus:border-[#4D0F1C]"
      />
    </div>
  )
}

function FieldTextarea({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#5B4246] mb-1">{label}</label>
      <textarea
        rows={2}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#2B1418] outline-none focus:border-[#4D0F1C]"
      />
    </div>
  )
}

function PhotoFieldCard({ title, value, onChange, onUpload, uploading, presets = [] }) {
  return (
    <div className="rounded-2xl border border-[#E5D7C6] bg-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-[#2B1418]">{title}</h4>
        <label className="inline-flex items-center gap-1 rounded-full bg-[#4D0F1C]/10 px-3 py-1 text-[11px] font-semibold text-[#4D0F1C] hover:bg-[#4D0F1C]/20 cursor-pointer">
          <Upload className="h-3 w-3" />
          {uploading ? 'Mengunggah...' : 'Upload'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onUpload(file)
              e.target.value = ''
            }}
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        {value && (
          <img
            src={value}
            alt={title}
            className="h-14 w-14 shrink-0 rounded-xl object-cover border border-[#E5D7C6]"
          />
        )}
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Tempel URL gambar atau upload file..."
          className="w-full rounded-xl border border-[#DFD1C0] bg-[#FAF7F2] px-3 py-2 text-xs outline-none focus:border-[#4D0F1C]"
        />
      </div>

      {presets.length > 0 && (
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] text-[#7B5A5F]">Preset cepat:</span>
          {presets.map((pUrl, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChange(pUrl)}
              className="h-7 w-7 overflow-hidden rounded-md border border-[#D8C7B4] hover:ring-2 hover:ring-[#4D0F1C] cursor-pointer"
            >
              <img src={pUrl} alt="Preset" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
