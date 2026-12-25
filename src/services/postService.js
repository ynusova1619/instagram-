import { requireSupabase } from './supabase'

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImage(file) {
  if (!file) throw new Error('Rasm tanlang.')
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error('Faqat JPG, PNG yoki WebP formatidagi rasm qabul qilinadi.')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Rasm hajmi 8 MB dan oshmasligi kerak.')
}

export const postService = {
  async getFeed({ userId, savedOnly = false } = {}) {
    const client = requireSupabase()
    let query = client.from(savedOnly ? 'saved_posts' : 'posts').select(
      savedOnly
        ? 'created_at, post:posts(id,user_id,image_url,caption,created_at,profile:profiles!posts_user_id_fkey(id,username,avatar_url),likes(id,user_id),comments(id),saved_posts(id,user_id))'
        : 'id,user_id,image_url,caption,created_at,profile:profiles!posts_user_id_fkey(id,username,avatar_url),likes(id,user_id),comments(id),saved_posts(id,user_id)',
    )
    if (savedOnly) query = query.eq('user_id', userId).order('created_at', { ascending: false })
    else query = query.order('created_at', { ascending: false })
    const { data, error } = await query
    if (error) throw error
    return (savedOnly ? (data || []).map((row) => row.post).filter(Boolean) : data || []).map((post) => ({
      ...post,
      like_count: post.likes?.length || 0,
      comment_count: post.comments?.length || 0,
      liked: Boolean(post.likes?.some((like) => like.user_id === userId)),
      saved: Boolean(post.saved_posts?.some((saved) => saved.user_id === userId)),
    }))
  },
  async getProfilePosts(userId, viewerId) {
    const { data, error } = await requireSupabase().from('posts')
      .select('id,user_id,image_url,caption,created_at,profile:profiles!posts_user_id_fkey(id,username,avatar_url),likes(id,user_id),comments(id),saved_posts(id,user_id)')
      .eq('user_id', userId).order('created_at', { ascending: false })
    if (error) throw error
    return (data || []).map((post) => ({ ...post, like_count: post.likes?.length || 0, comment_count: post.comments?.length || 0, liked: Boolean(post.likes?.some((like) => like.user_id === viewerId)), saved: Boolean(post.saved_posts?.some((saved) => saved.user_id === viewerId)) }))
  },
  async getById(postId, viewerId) {
    const { data, error } = await requireSupabase().from('posts')
      .select('id,user_id,image_url,caption,created_at,profile:profiles!posts_user_id_fkey(id,username,avatar_url),likes(id,user_id),comments(id),saved_posts(id,user_id)')
      .eq('id', postId).single()
    if (error) throw error
    return { ...data, like_count: data.likes?.length || 0, comment_count: data.comments?.length || 0, liked: Boolean(data.likes?.some((like) => like.user_id === viewerId)), saved: Boolean(data.saved_posts?.some((saved) => saved.user_id === viewerId)) }
  },
  async create({ userId, file, caption }) {
    validateImage(file)
    const client = requireSupabase()
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${userId}/${crypto.randomUUID()}.${extension}`
    const { error: uploadError } = await client.storage.from('posts').upload(path, file, { contentType: file.type, upsert: false })
    if (uploadError) throw uploadError
    const { data: urlData } = client.storage.from('posts').getPublicUrl(path)
    const { data, error } = await client.from('posts').insert({ user_id: userId, image_url: urlData.publicUrl, caption: caption.trim() }).select().single()
    if (error) {
      await client.storage.from('posts').remove([path])
      throw error
    }
    return data
  },
  async toggleLike(postId, userId, liked) {
    const client = requireSupabase()
    const request = liked
      ? client.from('likes').delete().eq('post_id', postId).eq('user_id', userId)
      : client.from('likes').insert({ post_id: postId, user_id: userId })
    const { error } = await request
    if (error) throw error
  },
  async toggleSave(postId, userId, saved) {
    const client = requireSupabase()
    const request = saved
      ? client.from('saved_posts').delete().eq('post_id', postId).eq('user_id', userId)
      : client.from('saved_posts').insert({ post_id: postId, user_id: userId })
    const { error } = await request
    if (error) throw error
  },
  async getRecommendations(userId) {
    const { data, error } = await requireSupabase().from('profiles').select('id,username,avatar_url,bio').neq('id', userId).order('created_at', { ascending: false }).limit(5)
    if (error) throw error
    return data || []
  },
  async getExplore(userId) { return this.getFeed({ userId }) },
}
