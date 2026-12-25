import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabase'
import { profileService } from '../services/profileService'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [profileError, setProfileError] = useState('')

  const loadProfile = async (user) => {
    if (!user || !supabase) { setProfile(null); setProfileError(''); return }
    try {
      const current = await profileService.get(user.id)
      setProfile(current)
      setProfileError('')
    } catch (error) {
      setProfile(null)
      setProfileError(error.message || 'Profilni yuklab bo‘lmadi.')
    }
  }

  useEffect(() => {
    if (!supabase) return undefined
    let mounted = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      await loadProfile(data.session?.user)
      if (mounted) setLoading(false)
    }).catch(() => { if (mounted) setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) { setProfile(null); setProfileError(''); setLoading(false); return }
      queueMicrotask(() => { if (mounted) loadProfile(nextSession.user).finally(() => mounted && setLoading(false)) })
    })
    return () => { mounted = false; listener.subscription.unsubscribe() }
  }, [])

  const value = useMemo(() => ({
    session,
    user: session?.user || null,
    profile,
    profileError,
    loading,
    refreshProfile: () => loadProfile(session?.user),
    setProfile,
  }), [session, profile, profileError, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
