import { useEffect, useRef, useState } from 'react'
import { Disc3, Music, Pause, Play, Square, X } from 'lucide-react'
import { BUILT_IN_MUSIC } from '../data/templates'

export default function MusicController({
  music,
  isPlaying,
  onTogglePlay,
  onStop,
  accentColor = '#C9A45C',
  primaryColor = '#4D0F1C',
  embedded = false,
}) {
  const [expanded, setExpanded] = useState(false)
  const [pinned, setPinned] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!expanded) return
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setExpanded(false)
        setPinned(false)
      }
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [expanded])

  if (!music?.enabled) return null

  const preset = BUILT_IN_MUSIC.find((m) => m.id === music.presetId)
  const trackLabel =
    music.mode === 'custom' && music.customUrl
      ? music.customTitle || 'Musik Pilihan'
      : preset?.title || 'Wedding Melody'

  const wrapperClass = embedded
    ? 'sticky bottom-3 z-30 flex justify-end px-3 pb-3 pointer-events-none'
    : 'fixed bottom-4 right-4 z-50 flex justify-end pointer-events-none'

  return (
    <div className={wrapperClass}>
      <div
        ref={containerRef}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => {
          if (!pinned) setExpanded(false)
        }}
        className="pointer-events-auto flex items-center rounded-full border shadow-2xl backdrop-blur-md transition-all duration-300"
        style={{
          backgroundColor: `${primaryColor}F0`,
          borderColor: `${accentColor}75`,
          color: '#FAF4EC',
        }}
      >
        {expanded && (
          <div className="flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 animate-fade-up">
            <div className="flex flex-col max-w-[125px] text-left">
              <span className="text-[9px] uppercase tracking-wider opacity-75 leading-tight">
                {isPlaying ? 'Diputar' : 'Dijeda'}
              </span>
              <span className="truncate text-[11px] font-semibold leading-tight">
                {trackLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onTogglePlay}
              title={isPlaying ? 'Jeda Musik' : 'Putar Musik'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onStop}
              title="Hentikan Musik"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 transition cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" />
            </button>

            <button
              type="button"
              onClick={() => {
                setExpanded(false)
                setPinned(false)
              }}
              title="Tutup"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-white/15 transition cursor-pointer sm:hidden"
            >
              <X className="h-3.5 w-3.5 opacity-80" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            if (!expanded) {
              setExpanded(true)
              setPinned(true)
            } else {
              onTogglePlay()
            }
          }}
          title={expanded ? (isPlaying ? 'Jeda Musik' : 'Putar Musik') : trackLabel}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:scale-105 cursor-pointer"
          style={{ backgroundColor: accentColor, color: primaryColor }}
        >
          {isPlaying ? (
            <Disc3 className="h-5 w-5 animate-spin-slow" />
          ) : (
            <Music className="h-5 w-5" />
          )}
          <span
            className={`absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 ${
              isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300'
            }`}
            style={{ borderColor: primaryColor }}
          />
        </button>
      </div>
    </div>
  )
}
