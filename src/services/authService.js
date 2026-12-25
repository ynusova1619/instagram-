import { requireSupabase } from './supabase'

export const authService = {
  async signUp({ username, email, password }) {
    const client = requireSupabase()
    const normalizedUsername = username.trim().toLowerCase()
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: normalizedUsername } },
    })
    if (error) throw error
    if (data.user && data.session) {
      const { error: profileError } = await client.from('profiles').upsert({
        id: data.user.id,
        username: normalizedUsername,
      })
      if (profileError) throw profileError
    }
    return data
  },
  async signIn({ email, password }) {
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
    return data
  },
  async signOut() {
    const { error } = await requireSupabase().auth.signOut()
    if (error) throw error
  },
}
