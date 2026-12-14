import { useEffect, useMemo, useState } from 'react'
import {
  AtSign,
  Calendar,
  Check,
  Clock,
  Copy,
  Gift,
  Heart,
  MailOpen,
  MapPin,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import {
  BODY_FONTS,
  FONT_SCALES,
  HEADING_FONTS,
  SCRIPT_FONTS,
  getTemplateById,
} from '../data/templates'
import { musicEngine } from '../utils/musicPlayer'
import MusicController from './MusicController'
import { BotanicalCorner, CrestMonogram, FiligreeDivider, WaxSeal } from './OrnamentSvg'

function formatIndoDate(dateStr) {
  if (!dateStr) return 'Segera Diumumkan'
  const date = new Date(dateStr + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function getCountdownParts(dateStr, nowMs) {
  const target = new Date((dateStr || '2027-06-20') + 'T08:00:00').getTime()
  const diff = Math.max(0, target - nowMs)
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function InvitationRenderer({
  templateId = 'burgundy-velvet',
  content,
  guestName = 'Tamu Undangan',
  wishes = [],
  onSubmitWish,
  previewMode = false,
  forceOpened = false,
}) {
  const template = useMemo(() => getTemplateById(templateId), [templateId])
  const palette = useMemo(() => {
    const customAccent = content?.typography?.customAccentColor
    return {
      ...template.palette,
      accent: customAccent || template.palette.accent,
    }
  }, [template, content?.typography?.customAccentColor])

  const fonts = useMemo(() => {
    const typo = content?.typography || {}
    const headingObj = HEADING_FONTS.find((f) => f.id === typo.headingFont) || HEADING_FONTS[0]
    const scriptObj = SCRIPT_FONTS.find((f) => f.id === typo.scriptFont) || SCRIPT_FONTS[0]
    const bodyObj = BODY_FONTS.find((f) => f.id === typo.bodyFont) || BODY_FONTS[0]
    const scaleObj = FONT_SCALES.find((s) => s.id === typo.fontScale) || FONT_SCALES[1]
    return {
      heading: headingObj.style,
      script: scriptObj.style,
      body: bodyObj.style,
      scale: scaleObj.factor,
    }
  }, [content?.typography])

  const [manualOpened, setManualOpened] = useState(false)
  const isOpened = forceOpened || manualOpened
  const [isPlaying, setIsPlaying] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const countdown = useMemo(
    () => getCountdownParts(content?.events?.akad?.date, nowMs),
    [content?.events?.akad?.date, nowMs]
  )
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [lightboxImage, setLightboxImage] = useState(null)

  const [wishName, setWishName] = useState(guestName !== 'Tamu Undangan' ? guestName : '')
  const [wishAttendance, setWishAttendance] = useState('hadir')
  const [wishCount, setWishCount] = useState(1)
  const [wishMessage, setWishMessage] = useState('')
  const [wishSubmitting, setWishSubmitting] = useState(false)
  const [wishFeedback, setWishFeedback] = useState('')

  useEffect(() => {
    const unsub = musicEngine.subscribe((playing) => {
      setIsPlaying(playing)
    })
    return () => {
      unsub()
      if (!previewMode) {
        musicEngine.stop(true)
      }
    }
  }, [previewMode])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const initials = `${(content?.groom?.nickname || 'R').slice(0, 1)}&${(
    content?.bride?.nickname || 'C'
  ).slice(0, 1)}`.toUpperCase()

  const handleOpenInvitation = () => {
    setManualOpened(true)
    if (content?.music?.enabled && content?.music?.autoPlay !== false) {
      musicEngine.start(content.music)
    }
  }

  const handleTogglePlay = () => {
    if (isPlaying) {
      musicEngine.pause()
    } else if (musicEngine.activeConfig) {
      musicEngine.resume()
    } else {
      musicEngine.start(content?.music)
    }
  }

  const handleStopMusic = () => {
    musicEngine.stop(true)
  }

  const handleCopyAccount = (accountNumber, idx) => {
    navigator.clipboard?.writeText(accountNumber)
    setCopiedIndex(idx)
    window.setTimeout(() => setCopiedIndex(null), 2000)
  }

  const handleWishSubmit = async (e) => {
    e.preventDefault()
    if (!wishName.trim() || !wishMessage.trim()) return
    if (previewMode || !onSubmitWish) {
      setWishFeedback('Mode pratinjau: Ucapan akan tersimpan langsung pada undangan yang sudah dipublikasikan.')
      return
    }

    setWishSubmitting(true)
    setWishFeedback('')
    try {
      await onSubmitWish({
        guestName: wishName.trim(),
        attendance: wishAttendance,
        guestCount: wishCount,
        message: wishMessage.trim(),
      })
      setWishMessage('')
      setWishFeedback('Terima kasih! Ucapan dan konfirmasi kehadiran Anda telah terkirim.')
    } catch (err) {
      setWishFeedback(err.message || 'Gagal mengirim ucapan.')
    } finally {
      setWishSubmitting(false)
    }
  }

  const frameClass =
    template.frameStyle === 'oval'
      ? 'rounded-[999px]'
      : template.frameStyle === 'scallop'
      ? 'rounded-t-[140px] rounded-b-[28px]'
      : 'rounded-t-[160px] rounded-b-[16px]'

  const googleCalendarUrl = useMemo(() => {
    const dateRaw = (content?.events?.akad?.date || '2027-06-20').replace(/-/g, '')
    const title = encodeURIComponent(
      `Pernikahan ${content?.groom?.nickname || 'Rangga'} & ${content?.bride?.nickname || 'Cinta'}`
    )
    const location = encodeURIComponent(
      `${content?.events?.resepsi?.venue || ''} ${content?.events?.resepsi?.address || ''}`
    )
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateRaw}T080000/${dateRaw}T150000&location=${location}`
  }, [content])

  if (!isOpened) {
    return (
      <div
        className={`@container relative flex w-full max-w-full flex-col items-center justify-center text-center overflow-hidden px-4 @md:px-6 py-10 ${
          previewMode ? 'min-h-[620px] h-full' : 'min-h-screen'
        }`}
        style={{
          backgroundColor: template.isDarkCover ? palette.primary : palette.surface,
          color: template.isDarkCover ? palette.onPrimary : palette.text,
          fontFamily: fonts.body,
        }}
      >
        {content?.media?.coverPhotoUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 scale-105"
            style={{ backgroundImage: `url(${content.media.coverPhotoUrl})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: template.isDarkCover
              ? `radial-gradient(circle at center, ${palette.primary}CC 0%, ${palette.primaryDark}F5 100%)`
              : `radial-gradient(circle at center, ${palette.surface}D9 0%, ${palette.surfaceAlt}F2 100%)`,
          }}
        />

        <BotanicalCorner
          color={palette.accent}
          className="absolute top-0 left-0 opacity-60 pointer-events-none"
        />
        <BotanicalCorner
          color={palette.accent}
          className="absolute bottom-0 right-0 rotate-180 opacity-60 pointer-events-none"
        />

        <div
          className="relative z-10 w-full max-w-md rounded-3xl border px-5 py-8 @md:px-7 @md:py-10 shadow-2xl backdrop-blur-sm animate-fade-up"
          style={{
            borderColor: `${palette.accent}55`,
            backgroundColor: template.isDarkCover ? `${palette.primaryDark}B3` : `${palette.surface}E6`,
          }}
        >
          <div className="mb-4 flex justify-center">
            {template.ornament === 'wax-seal' ? (
              <WaxSeal initials={initials} accent={palette.accent} size={74} />
            ) : (
              <CrestMonogram
                initials={`${(content?.groom?.nickname || 'R').slice(0, 1)} & ${(
                  content?.bride?.nickname || 'C'
                ).slice(0, 1)}`}
                color={template.isDarkCover ? palette.onPrimary : palette.primary}
                accent={palette.accent}
              />
            )}
          </div>

          <p
            className="text-[11px] uppercase tracking-[0.25em] opacity-80"
            style={{ color: palette.accent }}
          >
            {content?.eventLabel || 'The Wedding Of'}
          </p>

          <h1
            className="mt-3 leading-tight break-words"
            style={{
              fontFamily: fonts.script,
              fontSize: `clamp(${2.2 * fonts.scale}rem, 8vw, ${3.1 * fonts.scale}rem)`,
              color: template.isDarkCover ? palette.onPrimary : palette.primary,
            }}
          >
            {content?.groom?.nickname || 'Rangga'} &amp; {content?.bride?.nickname || 'Cinta'}
          </h1>

          <p className="mt-2 text-[11px] tracking-[0.18em] uppercase opacity-75">
            {formatIndoDate(content?.events?.akad?.date)}
          </p>

          <FiligreeDivider color={palette.accent} />

          <div
            className="mx-auto mt-5 rounded-2xl border px-4 py-3.5"
            style={{
              borderColor: `${palette.accent}40`,
              backgroundColor: template.isDarkCover ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            }}
          >
            <p className="text-[10px] uppercase tracking-[0.18em] opacity-70">
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p
              className="mt-1.5 font-semibold break-words"
              style={{
                fontFamily: fonts.heading,
                fontSize: `${1.15 * fonts.scale}rem`,
              }}
            >
              {guestName}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenInvitation}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-xs @md:text-sm font-semibold tracking-wide shadow-lg transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: palette.accent,
              color: '#1E1410',
            }}
          >
            <MailOpen className="h-4 w-4" />
            Buka Undangan
          </button>

          {content?.music?.enabled && (
            <p className="mt-4 text-[11px] opacity-65">
              Ketuk untuk membuka undangan &amp; memutar musik latar
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className="@container relative w-full max-w-full overflow-x-hidden"
      style={{
        backgroundColor: palette.surface,
        color: palette.text,
        fontFamily: fonts.body,
        fontSize: `${15 * fonts.scale}px`,
      }}
    >
      <section
        className="relative flex flex-col items-center justify-center px-5 py-14 @md:px-6 @md:py-16 text-center overflow-hidden"
        style={{
          backgroundColor: palette.primary,
          color: palette.onPrimary,
        }}
      >
        {content?.media?.coverPhotoUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: `url(${content.media.coverPhotoUrl})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${palette.primaryDark}D9 0%, ${palette.primary}CC 60%, ${palette.primaryDark}F0 100%)`,
          }}
        />

        <BotanicalCorner color={palette.accent} className="absolute top-0 left-0 opacity-45 pointer-events-none" />
        <BotanicalCorner
          color={palette.accent}
          className="absolute top-0 right-0 -scale-x-100 opacity-45 pointer-events-none"
        />

        <div className="relative z-10 mx-auto w-full max-w-xl animate-fade-up">
          <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
            {content?.eventLabel || 'The Wedding Of'}
          </p>

          <div
            className={`mx-auto mt-6 aspect-[4/5] w-44 @lg:w-56 max-w-full overflow-hidden border-2 p-1.5 shadow-2xl ${frameClass}`}
            style={{ borderColor: palette.accent }}
          >
            <img
              src={content?.media?.couplePhotoUrl || content?.media?.coverPhotoUrl}
              alt="Couple"
              className={`h-full w-full object-cover ${frameClass}`}
            />
          </div>

          <h1
            className="mt-6 leading-tight break-words"
            style={{
              fontFamily: fonts.script,
              fontSize: `clamp(${2.4 * fonts.scale}rem, 8vw, ${3.3 * fonts.scale}rem)`,
              color: palette.onPrimary,
            }}
          >
            {content?.groom?.nickname || 'Rangga'} &amp; {content?.bride?.nickname || 'Cinta'}
          </h1>

          <p className="mt-2 text-xs uppercase tracking-[0.2em] opacity-85">
            {formatIndoDate(content?.events?.akad?.date)}
          </p>

          <p className="mx-auto mt-4 max-w-md text-xs @md:text-sm leading-relaxed opacity-85">
            {content?.coverSubtitle}
          </p>
        </div>
      </section>

      <section className="px-5 py-12 @md:px-6 @md:py-14 text-center" style={{ backgroundColor: palette.surfaceAlt }}>
        <div className="mx-auto max-w-2xl">
          <Sparkles className="mx-auto h-5 w-5" style={{ color: palette.accent }} />
          <blockquote
            className="mt-4 italic leading-relaxed break-words"
            style={{
              fontFamily: fonts.heading,
              fontSize: `${1.1 * fonts.scale}rem`,
              color: palette.text,
            }}
          >
            &ldquo;{content?.openingQuote}&rdquo;
          </blockquote>
          <p
            className="mt-3 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: palette.accent }}
          >
            {content?.quoteSource}
          </p>
        </div>
      </section>

      <section className="px-4 py-14 @md:px-6 @md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
            Mempelai Berbahagia
          </p>
          <h2
            className="mt-2 font-semibold break-words"
            style={{
              fontFamily: fonts.heading,
              fontSize: `clamp(${1.5 * fonts.scale}rem, 5vw, ${2 * fonts.scale}rem)`,
              color: palette.primary,
            }}
          >
            Assalamu&apos;alaikum Wr. Wb.
          </h2>
          <FiligreeDivider color={palette.accent} />

          <div className="mt-8 grid grid-cols-1 @lg:grid-cols-2 gap-6 items-stretch">
            <div
              className="min-w-0 overflow-hidden rounded-3xl border p-6 shadow-sm"
              style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.border }}
            >
              <div
                className={`mx-auto aspect-[4/5] w-36 @md:w-44 max-w-full overflow-hidden border-2 p-1 ${frameClass}`}
                style={{ borderColor: palette.accent }}
              >
                <img
                  src={content?.groom?.photoUrl}
                  alt={content?.groom?.fullName}
                  className={`h-full w-full object-cover ${frameClass}`}
                />
              </div>
              <h3
                className="mt-5 break-words"
                style={{
                  fontFamily: fonts.script,
                  fontSize: `${2.1 * fonts.scale}rem`,
                  color: palette.primary,
                }}
              >
                {content?.groom?.nickname}
              </h3>
              <p
                className="mt-1 font-semibold break-words"
                style={{ fontFamily: fonts.heading, fontSize: `${1.05 * fonts.scale}rem` }}
              >
                {content?.groom?.fullName}
              </p>
              <p className="mt-2 text-xs leading-relaxed break-words" style={{ color: palette.textMuted }}>
                {content?.groom?.parents}
              </p>
              {content?.groom?.instagram && (
                <div
                  className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium break-all"
                  style={{ color: palette.accent }}
                >
                  <AtSign className="h-3.5 w-3.5 shrink-0" />
                  <span>{content.groom.instagram}</span>
                </div>
              )}
            </div>

            <div
              className="min-w-0 overflow-hidden rounded-3xl border p-6 shadow-sm"
              style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.border }}
            >
              <div
                className={`mx-auto aspect-[4/5] w-36 @md:w-44 max-w-full overflow-hidden border-2 p-1 ${frameClass}`}
                style={{ borderColor: palette.accent }}
              >
                <img
                  src={content?.bride?.photoUrl}
                  alt={content?.bride?.fullName}
                  className={`h-full w-full object-cover ${frameClass}`}
                />
              </div>
              <h3
                className="mt-5 break-words"
                style={{
                  fontFamily: fonts.script,
                  fontSize: `${2.1 * fonts.scale}rem`,
                  color: palette.primary,
                }}
              >
                {content?.bride?.nickname}
              </h3>
              <p
                className="mt-1 font-semibold break-words"
                style={{ fontFamily: fonts.heading, fontSize: `${1.05 * fonts.scale}rem` }}
              >
                {content?.bride?.fullName}
              </p>
              <p className="mt-2 text-xs leading-relaxed break-words" style={{ color: palette.textMuted }}>
                {content?.bride?.parents}
              </p>
              {content?.bride?.instagram && (
                <div
                  className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium break-all"
                  style={{ color: palette.accent }}
                >
                  <AtSign className="h-3.5 w-3.5 shrink-0" />
                  <span>{content.bride.instagram}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {content?.sections?.countdown !== false && (
        <section
          className="px-4 py-12 @md:px-6 @md:py-14 text-center"
          style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
        >
          <div className="mx-auto max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
              Menghitung Hari
            </p>
            <h2
              className="mt-2 font-semibold break-words"
              style={{
                fontFamily: fonts.heading,
                fontSize: `clamp(${1.45 * fonts.scale}rem, 4.5vw, ${1.8 * fonts.scale}rem)`,
              }}
            >
              Menuju Hari Bahagia
            </h2>

            <div className="mt-7 grid grid-cols-4 gap-2 @md:gap-4">
              {[
                { label: 'Hari', value: countdown.days },
                { label: 'Jam', value: countdown.hours },
                { label: 'Menit', value: countdown.minutes },
                { label: 'Detik', value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-2xl border py-3 px-1.5 @md:p-4"
                  style={{
                    borderColor: `${palette.accent}55`,
                    backgroundColor: `${palette.primaryDark}99`,
                  }}
                >
                  <div
                    className="font-bold leading-none"
                    style={{
                      fontFamily: fonts.heading,
                      fontSize: `clamp(${1.25 * fonts.scale}rem, 4.5vw, ${1.9 * fonts.scale}rem)`,
                      color: palette.accent,
                    }}
                  >
                    {String(item.value).padStart(2, '0')}
                  </div>
                  <div className="mt-1.5 text-[10px] @md:text-[11px] uppercase tracking-wider opacity-80">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold tracking-wide transition hover:opacity-85"
              style={{ borderColor: palette.accent, color: palette.accent }}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              Simpan ke Google Calendar
            </a>
          </div>
        </section>
      )}

      <section className="px-4 py-14 @md:px-6 @md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
            Rangkaian Acara
          </p>
          <h2
            className="mt-2 font-semibold break-words"
            style={{
              fontFamily: fonts.heading,
              fontSize: `clamp(${1.5 * fonts.scale}rem, 5vw, ${2 * fonts.scale}rem)`,
              color: palette.primary,
            }}
          >
            Waktu &amp; Tempat
          </h2>
          <FiligreeDivider color={palette.accent} />

          <div className="mt-8 grid grid-cols-1 @lg:grid-cols-2 gap-5">
            {[content?.events?.akad, content?.events?.resepsi].map((ev, idx) => (
              <div
                key={idx}
                className="min-w-0 overflow-hidden flex flex-col justify-between rounded-3xl border p-6 text-center shadow-sm"
                style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.border }}
              >
                <div className="min-w-0">
                  <h3
                    className="font-semibold break-words leading-snug"
                    style={{
                      fontFamily: fonts.heading,
                      fontSize: `clamp(${1.25 * fonts.scale}rem, 4vw, ${1.45 * fonts.scale}rem)`,
                      color: palette.primary,
                    }}
                  >
                    {ev?.title}
                  </h3>
                  <div className="mt-4 space-y-2 text-xs @md:text-sm" style={{ color: palette.textMuted }}>
                    <p
                      className="flex items-center justify-center gap-2 font-medium flex-wrap"
                      style={{ color: palette.text }}
                    >
                      <Calendar className="h-4 w-4 shrink-0" style={{ color: palette.accent }} />
                      <span className="break-words">{formatIndoDate(ev?.date)}</span>
                    </p>
                    <p className="flex items-center justify-center gap-2 flex-wrap">
                      <Clock className="h-4 w-4 shrink-0" style={{ color: palette.accent }} />
                      <span className="break-words">{ev?.time}</span>
                    </p>
                    <p className="pt-2 font-semibold break-words" style={{ color: palette.text }}>
                      {ev?.venue}
                    </p>
                    <p className="text-xs leading-relaxed break-words">{ev?.address}</p>
                  </div>
                </div>

                {ev?.mapsUrl && (
                  <a
                    href={ev.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition hover:opacity-90"
                    style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    Buka Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>

          {content?.events?.dressCode && (
            <div
              className="mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl @md:rounded-full border px-4 py-2 text-xs font-medium"
              style={{ borderColor: palette.border, backgroundColor: palette.surfaceAlt }}
            >
              <span className="opacity-70">Dress Code:</span>
              <span className="font-semibold break-words">{content.events.dressCode}</span>
            </div>
          )}
        </div>
      </section>

      {content?.sections?.loveStory !== false && content?.loveStory?.length > 0 && (
        <section className="px-4 py-14 @md:px-6 @md:py-16" style={{ backgroundColor: palette.surfaceAlt }}>
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
                Perjalanan Cinta
              </p>
              <h2
                className="mt-2 font-semibold break-words"
                style={{
                  fontFamily: fonts.heading,
                  fontSize: `clamp(${1.5 * fonts.scale}rem, 5vw, ${2 * fonts.scale}rem)`,
                  color: palette.primary,
                }}
              >
                Kisah Kami
              </h2>
              <FiligreeDivider color={palette.accent} />
            </div>

            <div className="relative mt-8 space-y-5 before:absolute before:left-4 @md:before:left-5 before:top-2 before:bottom-2 before:w-px before:bg-current before:opacity-20">
              {content.loveStory.map((item, idx) => (
                <div key={idx} className="relative pl-11 @md:pl-14">
                  <div
                    className="absolute left-1 @md:left-2 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border"
                    style={{
                      backgroundColor: palette.primary,
                      borderColor: palette.accent,
                      color: palette.accent,
                    }}
                  >
                    <Heart className="h-3 w-3 fill-current" />
                  </div>
                  <div
                    className="min-w-0 rounded-2xl border p-4 @md:p-5"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  >
                    <span
                      className="inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: `${palette.accent}26`, color: palette.primary }}
                    >
                      {item.year}
                    </span>
                    <h3
                      className="mt-2 font-semibold break-words"
                      style={{ fontFamily: fonts.heading, fontSize: `${1.1 * fonts.scale}rem` }}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs @md:text-sm leading-relaxed break-words" style={{ color: palette.textMuted }}>
                      {item.story}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {content?.sections?.gallery !== false && content?.media?.gallery?.length > 0 && (
        <section className="px-4 py-14 @md:px-6 @md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
              Momen Berharga
            </p>
            <h2
              className="mt-2 font-semibold break-words"
              style={{
                fontFamily: fonts.heading,
                fontSize: `clamp(${1.5 * fonts.scale}rem, 5vw, ${2 * fonts.scale}rem)`,
                color: palette.primary,
              }}
            >
              Galeri Foto
            </h2>
            <FiligreeDivider color={palette.accent} />

            <div className="mt-8 grid grid-cols-2 gap-2.5 @md:gap-4">
              {content.media.gallery.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxImage(url)}
                  className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border cursor-pointer"
                  style={{ borderColor: palette.border }}
                >
                  <img
                    src={url}
                    alt={`Galeri ${idx + 1}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {content?.sections?.gift !== false && content?.gifts?.length > 0 && (
        <section className="px-4 py-14 @md:px-6 @md:py-16" style={{ backgroundColor: palette.surfaceAlt }}>
          <div className="mx-auto max-w-2xl text-center">
            <Gift className="mx-auto h-6 w-6" style={{ color: palette.accent }} />
            <h2
              className="mt-3 font-semibold break-words"
              style={{
                fontFamily: fonts.heading,
                fontSize: `clamp(${1.45 * fonts.scale}rem, 5vw, ${1.9 * fonts.scale}rem)`,
                color: palette.primary,
              }}
            >
              Tanda Kasih
            </h2>
            <p className="mt-2 text-xs @md:text-sm leading-relaxed" style={{ color: palette.textMuted }}>
              Doa restu Anda merupakan karunia terindah. Bagi yang ingin mengirimkan tanda kasih, dapat melalui rekening berikut:
            </p>

            <div className="mt-8 grid grid-cols-1 @lg:grid-cols-2 gap-4">
              {content.gifts.map((gift, idx) => (
                <div
                  key={idx}
                  className="min-w-0 overflow-hidden rounded-2xl border p-5 text-left"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider break-words" style={{ color: palette.accent }}>
                    {gift.bankName}
                  </p>
                  <p className="mt-2 text-base @md:text-lg font-bold tracking-wide break-all">
                    {gift.accountNumber}
                  </p>
                  <p className="mt-0.5 text-xs break-words" style={{ color: palette.textMuted }}>
                    a.n. {gift.accountHolder}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount(gift.accountNumber, idx)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer"
                    style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 shrink-0" />
                        Salin Nomor
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {content?.sections?.rsvp !== false && (
        <section className="px-4 py-14 @md:px-6 @md:py-16">
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: palette.accent }}>
                Konfirmasi &amp; Doa
              </p>
              <h2
                className="mt-2 font-semibold break-words"
                style={{
                  fontFamily: fonts.heading,
                  fontSize: `clamp(${1.45 * fonts.scale}rem, 5vw, ${1.9 * fonts.scale}rem)`,
                  color: palette.primary,
                }}
              >
                RSVP &amp; Ucapan
              </h2>
              <FiligreeDivider color={palette.accent} />
            </div>

            <form
              onSubmit={handleWishSubmit}
              className="mt-8 rounded-3xl border p-5 @md:p-6 space-y-4 shadow-sm"
              style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.border }}
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Nama Anda
                </label>
                <input
                  type="text"
                  required
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                />
              </div>

              <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Kehadiran
                  </label>
                  <select
                    value={wishAttendance}
                    onChange={(e) => setWishAttendance(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  >
                    <option value="hadir">Hadir</option>
                    <option value="ragu">Masih Ragu</option>
                    <option value="tidak_hadir">Tidak Dapat Hadir</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Jumlah Tamu
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={wishCount}
                    onChange={(e) => setWishCount(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2.5 text-sm outline-none"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Ucapan &amp; Doa Restu
                </label>
                <textarea
                  rows={3}
                  required
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                  className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                />
              </div>

              {wishFeedback && (
                <p className="text-xs font-medium break-words" style={{ color: palette.primary }}>
                  {wishFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={wishSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition hover:opacity-90 cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
              >
                <Send className="h-4 w-4" />
                {wishSubmitting ? 'Mengirim...' : 'Kirim Ucapan'}
              </button>
            </form>

            <div className="mt-6 space-y-3 max-h-96 overflow-y-auto pr-1">
              {wishes.length === 0 ? (
                <p className="text-center text-xs py-4" style={{ color: palette.textMuted }}>
                  Jadilah yang pertama memberikan ucapan &amp; doa restu.
                </p>
              ) : (
                wishes.map((w) => (
                  <div
                    key={w.id}
                    className="min-w-0 rounded-2xl border p-4"
                    style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.border }}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-semibold break-words">{w.guest_name}</span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase shrink-0"
                        style={{ backgroundColor: `${palette.accent}29`, color: palette.primary }}
                      >
                        {w.attendance === 'hadir'
                          ? `Hadir (${w.guest_count})`
                          : w.attendance === 'ragu'
                          ? 'Ragu'
                          : 'Berhalangan'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed break-words" style={{ color: palette.textMuted }}>
                      {w.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      <footer
        className="px-5 py-14 text-center"
        style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
      >
        <p className="mx-auto max-w-md text-xs leading-relaxed opacity-85 break-words">
          {content?.closingMessage}
        </p>
        <h3
          className="mt-5 break-words"
          style={{
            fontFamily: fonts.script,
            fontSize: `clamp(${2 * fonts.scale}rem, 7vw, ${2.6 * fonts.scale}rem)`,
          }}
        >
          {content?.groom?.nickname} &amp; {content?.bride?.nickname}
        </h3>
        <p className="mt-6 text-[10px] uppercase tracking-[0.22em] opacity-55">
          Dibuat Gratis dengan NovaPage Undangan Digital
        </p>
      </footer>

      <MusicController
        music={content?.music}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onStop={handleStopMusic}
        accentColor={palette.accent}
        primaryColor={palette.primaryDark}
        embedded={previewMode}
      />

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            className="absolute top-5 right-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 cursor-pointer"
            onClick={() => setLightboxImage(null)}
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Pratinjau Galeri"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  )
}
