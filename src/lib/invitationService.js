import { createDefaultContent } from '../data/templates'
import { isSupabaseConfigured, supabase } from './supabase'

const LOCAL_INVITATIONS_KEY = 'novapage_local_invitations'
const LOCAL_WISHES_KEY = 'novapage_local_wishes'

function readLocal(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export function slugifyText(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function listUserInvitations(userId) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    return all
      .filter((item) => item.user_id === userId)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  }

  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function getInvitationById(id) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    return all.find((item) => item.id === id) || null
  }

  const { data, error } = await supabase.from('invitations').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function getInvitationBySlug(slug) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    return all.find((item) => item.slug === slug) || null
  }

  const { data, error } = await supabase.from('invitations').select('*').eq('slug', slug).maybeSingle()
  if (error) throw error
  return data
}

export async function createInvitation({ userId, templateId = 'burgundy-velvet', title }) {
  const content = createDefaultContent(templateId)
  const randomSuffix = Math.random().toString(36).slice(2, 6)
  const baseTitle = title || `${content.groom.nickname} & ${content.bride.nickname}`
  const slug = `${slugifyText(baseTitle) || 'undangan'}-${randomSuffix}`

  if (!isSupabaseConfigured || !supabase) {
    const now = new Date().toISOString()
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : 'inv-' + Date.now(),
      user_id: userId,
      slug,
      title: baseTitle,
      template_id: templateId,
      is_published: false,
      content,
      views_count: 0,
      created_at: now,
      updated_at: now,
    }
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    all.unshift(item)
    writeLocal(LOCAL_INVITATIONS_KEY, all)
    return item
  }

  const { data, error } = await supabase
    .from('invitations')
    .insert({
      user_id: userId,
      slug,
      title: baseTitle,
      template_id: templateId,
      is_published: false,
      content,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateInvitation(id, updates) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    const idx = all.findIndex((item) => item.id === id)
    if (idx === -1) throw new Error('Undangan tidak ditemukan')
    if (updates.slug) {
      const conflict = all.find((item) => item.slug === updates.slug && item.id !== id)
      if (conflict) throw new Error('URL slug sudah digunakan. Pilih slug lain.')
    }
    const updated = {
      ...all[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    all[idx] = updated
    writeLocal(LOCAL_INVITATIONS_KEY, all)
    return updated
  }

  const { data, error } = await supabase
    .from('invitations')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('URL slug sudah dipakai undangan lain. Silakan pilih nama link berbeda.')
    }
    throw error
  }
  return data
}

export async function deleteInvitation(id) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY).filter((item) => item.id !== id)
    writeLocal(LOCAL_INVITATIONS_KEY, all)
    return
  }

  const { error } = await supabase.from('invitations').delete().eq('id', id)
  if (error) throw error
}

export async function incrementViewCount(slug) {
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocal(LOCAL_INVITATIONS_KEY)
    const idx = all.findIndex((item) => item.slug === slug && item.is_published)
    if (idx !== -1) {
      all[idx].views_count = (all[idx].views_count || 0) + 1
      writeLocal(LOCAL_INVITATIONS_KEY, all)
    }
    return
  }

  await supabase.rpc('increment_invitation_view', { target_slug: slug })
}

export async function listWishes(invitationId) {
  if (!isSupabaseConfigured || !supabase) {
    return readLocal(LOCAL_WISHES_KEY)
      .filter((w) => w.invitation_id === invitationId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }

  const { data, error } = await supabase
    .from('rsvp_wishes')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function submitWish({ invitationId, guestName, attendance, guestCount, message }) {
  if (!isSupabaseConfigured || !supabase) {
    const entry = {
      id: 'wish-' + Date.now(),
      invitation_id: invitationId,
      guest_name: guestName,
      attendance,
      guest_count: Number(guestCount) || 1,
      message,
      created_at: new Date().toISOString(),
    }
    const all = readLocal(LOCAL_WISHES_KEY)
    all.unshift(entry)
    writeLocal(LOCAL_WISHES_KEY, all)
    return entry
  }

  const { data, error } = await supabase
    .from('rsvp_wishes')
    .insert({
      invitation_id: invitationId,
      guest_name: guestName,
      attendance,
      guest_count: Number(guestCount) || 1,
      message,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function uploadInvitationMedia({ userId, file, folder = 'images' }) {
  if (!file) throw new Error('File tidak valid')

  if (!isSupabaseConfigured || !supabase) {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Di mode lokal, ukuran file maksimal 2MB. Gunakan URL eksternal atau hubungkan Supabase.')
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Gagal membaca file'))
      reader.readAsDataURL(file)
    })
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const path = `${userId}/${folder}/${safeName}`

  const { error: uploadError } = await supabase.storage
    .from('invitation-media')
    .upload(path, file, { cacheControl: '3600', upsert: false })

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('invitation-media').getPublicUrl(path)
  return data.publicUrl
}
