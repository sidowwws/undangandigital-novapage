export function WaxSeal({ initials = 'R&C', accent = '#C9A45C', size = 76 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M50 6C57 6 62 11 69 10C76 9 82 15 84 22C86 29 93 33 93 41C93 48 96 55 92 62C88 69 89 77 83 82C77 87 72 93 64 92C56 91 50 96 42 93C34 90 27 91 21 85C15 79 9 74 10 66C11 58 6 51 9 43C12 35 10 27 16 21C22 15 27 9 35 10C43 11 45 6 50 6Z"
        fill={accent}
        fillOpacity="0.95"
      />
      <circle cx="50" cy="50" r="32" stroke="#FFF8EB" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="27" stroke="#3A0B14" strokeOpacity="0.25" strokeWidth="1" />
      <text
        x="50"
        y="55"
        textAnchor="middle"
        fill="#360912"
        fontSize="18"
        fontFamily="'Cinzel', serif"
        fontWeight="700"
        letterSpacing="1"
      >
        {initials}
      </text>
    </svg>
  )
}

export function BotanicalCorner({ color = '#B59457', className = '' }) {
  return (
    <svg className={className} width="120" height="120" viewBox="0 0 120 120" fill="none">
      <path
        d="M12 108C14 68 38 30 106 14"
        stroke={color}
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M28 66C18 54 19 38 32 32C36 46 34 58 28 66Z"
        fill={color}
        fillOpacity="0.28"
        stroke={color}
        strokeWidth="1"
      />
      <path
        d="M52 44C46 28 54 16 68 15C66 28 60 39 52 44Z"
        fill={color}
        fillOpacity="0.24"
        stroke={color}
        strokeWidth="1"
      />
      <path
        d="M36 74C52 72 64 80 68 92C53 92 42 84 36 74Z"
        fill={color}
        fillOpacity="0.2"
        stroke={color}
        strokeWidth="1"
      />
      <circle cx="78" cy="24" r="3" fill={color} fillOpacity="0.6" />
      <circle cx="22" cy="86" r="2.5" fill={color} fillOpacity="0.6" />
    </svg>
  )
}

export function FiligreeDivider({ color = '#C9A45C' }) {
  return (
    <div className="flex items-center justify-center gap-3 my-4">
      <div className="h-px w-14 opacity-40" style={{ backgroundColor: color }} />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none">
        <path
          d="M14 2L17.5 8L14 14L10.5 8L14 2Z"
          stroke={color}
          strokeWidth="1.2"
          fill={color}
          fillOpacity="0.25"
        />
        <circle cx="4" cy="8" r="1.5" fill={color} />
        <circle cx="24" cy="8" r="1.5" fill={color} />
      </svg>
      <div className="h-px w-14 opacity-40" style={{ backgroundColor: color }} />
    </div>
  )
}

export function CrestMonogram({ initials = 'R & C', color = '#234678', accent = '#6388BC' }) {
  return (
    <div className="inline-flex flex-col items-center">
      <svg width="92" height="92" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="44" stroke={accent} strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="50" cy="50" r="37" stroke={color} strokeWidth="1.5" />
        <path
          d="M25 22C34 12 66 12 75 22"
          stroke={accent}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M25 78C34 88 66 88 75 78"
          stroke={accent}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fill={color}
          fontSize="18"
          fontFamily="'Cormorant Garamond', serif"
          fontWeight="700"
          letterSpacing="1.5"
        >
          {initials}
        </text>
      </svg>
    </div>
  )
}
