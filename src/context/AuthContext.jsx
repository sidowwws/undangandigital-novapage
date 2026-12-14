import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { AuthContext } from './authContextValue'

const LOCAL_USER_KEY = 'novapage_local_user'

function getInitialLocalUser() {
  if (isSupabaseConfigured && supabase) return null
  try {
    const saved = localStorage.getItem(LOCAL_USER_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getInitialLocalUser)
  const [loading, setLoading] = useState(() => Boolean(isSupabaseConfigured && supabase))

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async ({ email, password, fullName }) => {
    if (!isSupabaseConfigured || !supabase) {
      const demoUser = {
        id: 'local-' + btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
        email,
        user_metadata: { full_name: fullName || email.split('@')[0] },
      }
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser))
      setUser(demoUser)
      return { user: demoUser, needsEmailConfirmation: false }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || email.split('@')[0],
        },
      },
    })

    if (error) throw error
    return {
      user: data.user,
      needsEmailConfirmation: Boolean(data.user && !data.session),
    }
  }

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      const demoUser = {
        id: 'local-' + btoa(email).replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
        email,
        user_metadata: { full_name: email.split('@')[0] },
      }
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser))
      setUser(demoUser)
      return { user: demoUser }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return { user: data.user }
  }

  const signOut = async () => {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem(LOCAL_USER_KEY)
      setUser(null)
      return
    }
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  )
}
