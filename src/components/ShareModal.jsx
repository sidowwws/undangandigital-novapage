import { useState } from 'react'
import { Check, Copy, ExternalLink, Globe, Share2, X } from 'lucide-react'

export default function ShareModal({ invitation, onClose, onTogglePublish }) {
  const [guestName, setGuestName] = useState('')
  const [copied, setCopied] = useState(false)
  const [publishing, setPublishing] = useState(false)

  if (!invitation) return null

  const baseUrl = `${window.location.origin}/u/${invitation.slug}`
  const personalizedUrl = guestName.trim()
    ? `${baseUrl}?to=${encodeURIComponent(guestName.trim())}`
    : baseUrl

  const handleCopy = () => {
    navigator.clipboard?.writeText(personalizedUrl)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleWhatsAppShare = () => {
    const groom = invitation.content?.groom?.nickname || 'Mempelai Pria'
    const bride = invitation.content?.bride?.nickname || 'Mempelai Wanita'
    const greeting = guestName.trim() ? `Kepada Yth. ${guestName.trim()},` : 'Assalamu’alaikum Wr. Wb.'
    const text = `${greeting}\n\nDengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Anda untuk menghadiri acara pernikahan kami:\n\n*${groom} & ${bride}*\n\nBuka undangan digital kami melalui tautan berikut:\n${personalizedUrl}\n\nMerupakan suatu kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  const handlePublishAction = async () => {
    if (!onTogglePublish) return
    setPublishing(true)
    try {
      await onTogglePublish(!invitation.is_published)
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[#E5D7C6] bg-[#FAF7F2] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4D0F1C]/10 px-3 py-1 text-[11px] font-semibold text-[#4D0F1C]">
              <Share2 className="h-3 w-3" />
              Bagikan Undangan
            </span>
            <h3
              className="mt-2 text-xl font-bold text-[#2B1418]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {invitation.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#6D4B52] hover:bg-[#EFE7DC] transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-[#E5D7C6] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`h-2.5 w-2.5 rounded-full ${
                  invitation.is_published ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <div>
                <p className="text-xs font-semibold text-[#2B1418]">
                  Status: {invitation.is_published ? 'Sudah Dipublikasikan (Online)' : 'Masih Draft (Privat)'}
                </p>
                <p className="text-[11px] text-[#7B5A5F]">
                  {invitation.is_published
                    ? 'Siap diakses siapa saja yang memiliki tautan ini.'
                    : 'Publikasikan agar tamu dapat membuka tautan undangan.'}
                </p>
              </div>
            </div>

            {onTogglePublish && (
              <button
                type="button"
                disabled={publishing}
                onClick={handlePublishAction}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  invitation.is_published
                    ? 'border border-[#D8C7B4] text-[#4A3337] hover:bg-[#F3ECE2]'
                    : 'bg-[#4D0F1C] text-[#FAF4EC] hover:bg-[#380913]'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                {publishing
                  ? 'Memproses...'
                  : invitation.is_published
                  ? 'Jadikan Draft'
                  : 'Publish Sekarang'}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B4246] mb-1.5">
              Nama Tamu Khusus (Opsional)
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Contoh: Keluarga Bapak Budi Santoso"
              className="w-full rounded-xl border border-[#DFD1C0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#4D0F1C]"
            />
            <p className="mt-1 text-[11px] text-[#7B5A5F]">
              Nama tamu otomatis tampil di sampul undangan saat mereka membukanya.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B4246] mb-1.5">
              Tautan Undangan
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={personalizedUrl}
                className="w-full rounded-xl border border-[#DFD1C0] bg-[#F5EFE6] px-3.5 py-2.5 text-xs text-[#2B1418] outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2B1418] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4D0F1C] transition cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <a
            href={personalizedUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C7B4] px-4 py-2.5 text-xs font-semibold text-[#2B1418] hover:bg-[#EFE7DC] transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka Tautan
          </a>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="inline-flex items-center gap-2 rounded-full bg-[#1C6B43] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#155434] transition cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            Kirim via WhatsApp
          </button>
        </div>
      </div>
    </div>
  )
}
