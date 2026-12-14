import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import InvitationRenderer from '../components/InvitationRenderer'
import { useAuth } from '../context/useAuth'
import {
  getInvitationBySlug,
  incrementViewCount,
  listWishes,
  submitWish,
} from '../lib/invitationService'

export default function PublicInvitationPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const guestName = searchParams.get('to') || 'Tamu Undangan'
  const { user } = useAuth()

  const [invitation, setInvitation] = useState(null)
  const [wishes, setWishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFoundMessage, setNotFoundMessage] = useState('')

  useEffect(() => {
    let mounted = true

    getInvitationBySlug(slug)
      .then(async (data) => {
        if (!mounted) return
        if (!data) {
          setNotFoundMessage('Undangan tidak ditemukan atau tautan salah.')
          setLoading(false)
          return
        }
        if (!data.is_published && user?.id !== data.user_id) {
          setNotFoundMessage('Undangan ini belum dipublikasikan oleh pemiliknya.')
          setLoading(false)
          return
        }

        setInvitation(data)
        document.title = `${data.title} — Undangan Digital`

        const wishList = await listWishes(data.id)
        if (mounted) {
          setWishes(wishList)
        }

        if (data.is_published) {
          incrementViewCount(slug).catch(() => {})
        }
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setNotFoundMessage('Gagal memuat undangan.')
        setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [slug, user])

  const handleWishSubmit = async (payload) => {
    if (!invitation) return
    const saved = await submitWish({
      invitationId: invitation.id,
      ...payload,
    })
    setWishes((prev) => [saved, ...prev])
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#2B0810] text-sm text-[#FAF4EC]">
        Membuka lembaran undangan...
      </div>
    )
  }

  if (notFoundMessage || !invitation) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-6 text-center text-[#2B1418]">
        <h1
          className="text-3xl font-bold"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Undangan Tidak Tersedia
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#6D4B52]">{notFoundMessage}</p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-[#4D0F1C] px-6 py-2.5 text-xs font-semibold text-[#FAF4EC]"
        >
          Buat Undangan Digital Gratis
        </Link>
      </div>
    )
  }

  return (
    <InvitationRenderer
      templateId={invitation.template_id}
      content={invitation.content}
      guestName={guestName}
      wishes={wishes}
      onSubmitWish={handleWishSubmit}
      previewMode={false}
      forceOpened={false}
    />
  )
}
