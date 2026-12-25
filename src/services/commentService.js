import { requireSupabase } from './supabase'

export const commentService = {
  async list(postId) {
    const { data, error } = await requireSupabase().from('comments')
      .select('id,user_id,post_id,content,created_at,profile:profiles!comments_user_id_fkey(id,username,avatar_url)')
      .eq('post_id', postId).order('created_at', { ascending: true })
    if (error) throw error
    return data || []
  },
  async add({ postId, userId, content }) {
    const { data, error } = await requireSupabase().from('comments')
      .insert({ post_id: postId, user_id: userId, content: content.trim() })
      .select('id,user_id,post_id,content,created_at,profile:profiles!comments_user_id_fkey(id,username,avatar_url)').single()
    if (error) throw error
    return data
  },
  async remove(commentId, userId) {
    const { error } = await requireSupabase().from('comments').delete().eq('id', commentId).eq('user_id', userId)
    if (error) throw error
  },
}
