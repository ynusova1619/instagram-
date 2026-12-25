import { requireSupabase } from './supabase'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, validateImage } from './postService'

export const profileService = {
  async get(userId) {
    const { data, error } = await requireSupabase().from('profiles').select('id,username,avatar_url,bio,created_at').eq('id', userId).single()
    if (error) throw error
    return data
  },
  async getByUsername(username) {
    const { data, error } = await requireSupabase().from('profiles').select('id,username,avatar_url,bio,created_at').eq('username', username.toLowerCase()).single()
    if (error) throw error
    return data
  },
  async update(userId, { username, bio, avatarFile }) {
    const client = requireSupabase()
    let avatar_url
    if (avatarFile) {
      validateImage(avatarFile)
      if (!ALLOWED_IMAGE_TYPES.includes(avatarFile.type) || avatarFile.size > MAX_IMAGE_BYTES) throw new Error('Profil rasmi JPG, PNG yoki WebP bo‘lishi va 8 MB dan oshmasligi kerak.')
      const extension = avatarFile.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${userId}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await client.storage.from('avatars').upload(path, avatarFile, { contentType: avatarFile.type, upsert: false })
      if (uploadError) throw uploadError
      avatar_url = client.storage.from('avatars').getPublicUrl(path).data.publicUrl
    }
    const update = { username: username.trim().toLowerCase(), bio: bio.trim() }
    if (avatar_url) update.avatar_url = avatar_url
    const { data, error } = await client.from('profiles').update(update).eq('id', userId).select().single()
    if (error) throw error
    return data
  },
  async countPosts(userId) {
    const { count, error } = await requireSupabase().from('posts').select('id', { count: 'exact', head: true }).eq('user_id', userId)
    if (error) throw error
    return count || 0
  },
  async search(query, currentUserId) {
    const normalized = query.trim().replace(/^@/, '').toLowerCase()
    if (!normalized) return []
    const escaped = normalized.replace(/[,]/g, '')
    const { data, error } = await requireSupabase().from('profiles')
      .select('id,username,avatar_url,bio,created_at')
      .or(`username.ilike.%${escaped}%,bio.ilike.%${escaped}%`)
      .neq('id', currentUserId)
      .limit(30)
    if (error) throw error
    return data || []
  },
}
