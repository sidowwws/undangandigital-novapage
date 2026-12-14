export const HEADING_FONTS = [
  { id: 'Playfair Display', label: 'Playfair Display', style: "'Playfair Display', Georgia, serif", vibe: 'Editorial Klasik' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond', style: "'Cormorant Garamond', Georgia, serif", vibe: 'Puitis & Mewah' },
  { id: 'Cinzel', label: 'Cinzel', style: "'Cinzel', Georgia, serif", vibe: 'Kerajaan & Megah' },
  { id: 'DM Serif Display', label: 'DM Serif Display', style: "'DM Serif Display', Georgia, serif", vibe: 'Modern Serif' },
  { id: 'Lora', label: 'Lora', style: "'Lora', Georgia, serif", vibe: 'Hangat & Lembut' },
]

export const SCRIPT_FONTS = [
  { id: 'Great Vibes', label: 'Great Vibes', style: "'Great Vibes', cursive", vibe: 'Kaligrafi Romantis' },
  { id: 'Alex Brush', label: 'Alex Brush', style: "'Alex Brush', cursive", vibe: 'Goresan Kuas Elegan' },
  { id: 'Pinyon Script', label: 'Pinyon Script', style: "'Pinyon Script', cursive", vibe: 'Formal Aristokrat' },
]

export const BODY_FONTS = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', style: "'Plus Jakarta Sans', sans-serif", vibe: 'Bersih & Modern' },
  { id: 'Montserrat', label: 'Montserrat', style: "'Montserrat', sans-serif", vibe: 'Minimalis Kontemporer' },
  { id: 'Lora', label: 'Lora', style: "'Lora', Georgia, serif", vibe: 'Sastra Klasik' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond', style: "'Cormorant Garamond', Georgia, serif", vibe: 'Halus & Ringan' },
]

export const FONT_SCALES = [
  { id: 'compact', label: 'Ringkas', factor: 0.92 },
  { id: 'normal', label: 'Standar', factor: 1 },
  { id: 'large', label: 'Besar', factor: 1.08 },
]

export const BUILT_IN_MUSIC = [
  {
    id: 'velvet-waltz',
    title: 'Velvet Wedding Waltz',
    artist: 'Piano & Harp Ensemble',
    tempoBpm: 72,
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25, 440.0],
    bass: [130.81, 130.81, 164.81, 146.83],
  },
  {
    id: 'garden-serenade',
    title: 'Botanical Garden Serenade',
    artist: 'Acoustic Strings',
    tempoBpm: 66,
    notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 349.23, 440.0, 493.88, 523.25],
    bass: [174.61, 196.0, 164.81, 146.83],
  },
  {
    id: 'starlight-nocturne',
    title: 'Midnight Gold Nocturne',
    artist: 'Grand Piano Ambient',
    tempoBpm: 60,
    notes: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 392.0, 329.63, 293.66, 349.23, 440.0, 523.25],
    bass: [146.83, 130.81, 116.54, 130.81],
  },
]

export const TEMPLATES = [
  {
    id: 'burgundy-velvet',
    name: 'Burgundy Royal Seal',
    tagline: 'Amplop beludru merah anggur dengan segel lilin emas & bingkai melengkung klasik.',
    badge: 'Terpopuler',
    isDarkCover: true,
    palette: {
      primary: '#4D0F1C',
      primaryDark: '#2E0710',
      surface: '#FAF4EC',
      surfaceAlt: '#F3E9DC',
      accent: '#C9A45C',
      text: '#2B1418',
      textMuted: '#6D4B52',
      onPrimary: '#FAF4EC',
      border: '#DEC9AA',
    },
    defaultFonts: {
      heading: 'Playfair Display',
      script: 'Great Vibes',
      body: 'Plus Jakarta Sans',
    },
    frameStyle: 'arch',
    ornament: 'wax-seal',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage Garden',
    tagline: 'Nuansa hijau zaitun lembut dan kertas linen hangat dengan ilustrasi daun botanikal.',
    badge: 'Natural',
    isDarkCover: true,
    palette: {
      primary: '#1E3527',
      primaryDark: '#132219',
      surface: '#F7F3EA',
      surfaceAlt: '#ECE6D8',
      accent: '#B59457',
      text: '#1D2B22',
      textMuted: '#56695D',
      onPrimary: '#F7F3EA',
      border: '#D5CCB9',
    },
    defaultFonts: {
      heading: 'Cormorant Garamond',
      script: 'Alex Brush',
      body: 'Lora',
    },
    frameStyle: 'scallop',
    ornament: 'botanical',
  },
  {
    id: 'azure-porcelain',
    name: 'Azure Porcelain Editorial',
    tagline: 'Inspirasi porselen biru klasik di atas kanvas putih gading dengan monogram elegan.',
    badge: 'Editorial',
    isDarkCover: false,
    palette: {
      primary: '#234678',
      primaryDark: '#162E52',
      surface: '#FAFBFD',
      surfaceAlt: '#EEF3FA',
      accent: '#6388BC',
      text: '#1B2A42',
      textMuted: '#5A6D8A',
      onPrimary: '#FFFFFF',
      border: '#D4DFEE',
    },
    defaultFonts: {
      heading: 'DM Serif Display',
      script: 'Pinyon Script',
      body: 'Montserrat',
    },
    frameStyle: 'oval',
    ornament: 'porcelain',
  },
  {
    id: 'noir-gold',
    name: 'Noir Filigree Luxury',
    tagline: 'Estetika malam obsidian dengan ornamen filigree emas sampanye yang dramatis.',
    badge: 'Luxury',
    isDarkCover: true,
    palette: {
      primary: '#141312',
      primaryDark: '#0A0909',
      surface: '#1A1816',
      surfaceAlt: '#24211D',
      accent: '#D8B765',
      text: '#F5EFE4',
      textMuted: '#BFB39E',
      onPrimary: '#F5EFE4',
      border: '#3C3427',
    },
    defaultFonts: {
      heading: 'Cinzel',
      script: 'Great Vibes',
      body: 'Cormorant Garamond',
    },
    frameStyle: 'arch',
    ornament: 'filigree',
  },
]

export const CURATED_PHOTOS = {
  covers: [
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
  ],
  brides: [
    'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  ],
  grooms: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
  ],
  galleries: [
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
  ],
}

export function createDefaultContent(templateId = 'burgundy-velvet') {
  const tpl = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0]
  return {
    eventLabel: 'The Wedding Of',
    coverSubtitle: 'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Anda untuk hadir di hari bahagia kami.',
    openingQuote:
      'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya.',
    quoteSource: 'Q.S. Ar-Rum : 21',
    groom: {
      nickname: 'Rangga',
      fullName: 'Rangga Pratama Wijaya, S.T.',
      parents: 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
      instagram: '@ranggapratama',
      photoUrl: CURATED_PHOTOS.grooms[0],
    },
    bride: {
      nickname: 'Cinta',
      fullName: 'Cinta Kirana Dewi, S.Ds.',
      parents: 'Putri kedua dari Bapak Bambang Sutrisno & Ibu Maya Kusuma',
      instagram: '@cintakirana',
      photoUrl: CURATED_PHOTOS.brides[0],
    },
    media: {
      coverPhotoUrl: CURATED_PHOTOS.covers[0],
      couplePhotoUrl: CURATED_PHOTOS.covers[1],
      gallery: [...CURATED_PHOTOS.galleries],
    },
    events: {
      akad: {
        title: 'Akad Nikah',
        date: '2027-06-20',
        time: '08:00 - 10:00 WIB',
        venue: 'Pendopo Agung Kartika',
        address: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
        mapsUrl: 'https://maps.google.com/?q=Jakarta+Selatan',
      },
      resepsi: {
        title: 'Resepsi Pernikahan',
        date: '2027-06-20',
        time: '11:00 - 14:00 WIB',
        venue: 'Grand Ballroom Heritage',
        address: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
        mapsUrl: 'https://maps.google.com/?q=Jakarta+Selatan',
      },
      dressCode: 'Formal / Earth Tone & Burgundy',
    },
    loveStory: [
      {
        year: '2023',
        title: 'Pertemuan Pertama',
        story: 'Berawal dari kolaborasi proyek desain di sebuah kedai kopi sore hari, percakapan sederhana tumbuh menjadi rasa nyaman.',
      },
      {
        year: '2025',
        title: 'Langkah Serius',
        story: 'Setelah dua tahun saling mengenal dan mendukung mimpi masing-masing, kami memutuskan untuk melangkah ke jenjang yang lebih serius.',
      },
      {
        year: '2027',
        title: 'Menuju Hari Bahagia',
        story: 'Dengan restu kedua keluarga besar, kami siap mengikat janji suci untuk memulai babak kehidupan baru bersama.',
      },
    ],
    gifts: [
      {
        bankName: 'Bank Central Asia (BCA)',
        accountNumber: '5240981123',
        accountHolder: 'Rangga Pratama Wijaya',
      },
      {
        bankName: 'Bank Mandiri',
        accountNumber: '1370009981234',
        accountHolder: 'Cinta Kirana Dewi',
      },
    ],
    music: {
      enabled: true,
      autoPlay: true,
      mode: 'preset',
      presetId: 'velvet-waltz',
      customUrl: '',
      customTitle: 'Lagu Pilihan Mempelai',
    },
    typography: {
      headingFont: tpl.defaultFonts.heading,
      scriptFont: tpl.defaultFonts.script,
      bodyFont: tpl.defaultFonts.body,
      fontScale: 'normal',
      customAccentColor: '',
    },
    sections: {
      countdown: true,
      loveStory: true,
      gallery: true,
      gift: true,
      rsvp: true,
    },
    closingMessage: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
  }
}

export function getTemplateById(templateId) {
  return TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0]
}
