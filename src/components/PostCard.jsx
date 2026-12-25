import { useState } from 'react'
import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import CommentSection from './CommentSection'
import { ErrorMessage } from './Feedback'
import { useAuth } from '../context/useAuth'
import { postService } from '../services/postService'
import { timeAgo } from '../utils/format'

export default function PostCard({ post, onRemove }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(post.liked)
  const [likeCount, setLikeCount] = useState(post.like_count)
  const [saved, setSaved] = useState(post.saved)
  const [commentCount, setCommentCount] = useState(post.comment_count)
  const [showComments, setShowComments] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const profile = post.profile || {}
  const toggleLike = async () => {
    if (busy) return
    const previous = liked
    setLiked(!previous); setLikeCount((count) => Math.max(0, count + (previous ? -1 : 1))); setBusy(true); setError('')
    try { await postService.toggleLike(post.id, user.id, previous) }
    catch (e) { setLiked(previous); setLikeCount((count) => Math.max(0, count + (previous ? 1 : -1))); setError(e.message) }
    finally { setBusy(false) }
  }
  const toggleSaved = async () => {
    const previous = saved
    setSaved(!previous); setError('')
    try { await postService.toggleSave(post.id, user.id, previous); if (previous) onRemove?.(post.id) }
    catch (e) { setSaved(previous); setError(e.message) }
  }
  const share = async () => {
    const url = `${window.location.origin}/post/${post.id}`
    try {
      if (navigator.share) await navigator.share({ title: `@${profile.username} posti`, text: post.caption || 'Ushbu postni ko‘ring', url })
      else { await navigator.clipboard.writeText(url); setError('Havola nusxalandi.') }
    } catch (e) { if (e.name !== 'AbortError') setError('Havolani ulashib bo‘lmadi.') }
  }
  return (
    <article className="post-card">
      <header className="post-header"><Link to={`/profile/${profile.username || ''}`} className="post-author"><Avatar src={profile.avatar_url} name={profile.username || 'Foydalanuvchi'} size="sm" ring /><span><strong>{profile.username || 'foydalanuvchi'}</strong><small>{timeAgo(post.created_at)}</small></span></Link></header>
      <img className="post-image" src={post.image_url} alt={post.caption || `@${profile.username} joylagan rasm`} loading="lazy" />
      <div className="post-actions"><div className="post-actions-left"><button className={`icon-button action-heart${liked ? ' is-liked' : ''}`} onClick={toggleLike} aria-label={liked ? 'Like olib tashlash' : 'Like bosish'}><Heart size={25} fill={liked ? 'currentColor' : 'none'} /></button><button className="icon-button" onClick={() => setShowComments((value) => !value)} aria-label="Kommentlarni ko‘rish"><MessageCircle size={24} /></button><button className="icon-button" onClick={share} aria-label="Ulashish"><Send size={23} /></button></div><button className={`icon-button${saved ? ' is-saved' : ''}`} onClick={toggleSaved} aria-label={saved ? 'Saqlanganlardan olib tashlash' : 'Saqlash'}><Bookmark size={23} fill={saved ? 'currentColor' : 'none'} /></button></div>
      <div className="post-info"><strong>{likeCount.toLocaleString('uz-UZ')} ta yoqtirish</strong>{post.caption && <p><Link to={`/profile/${profile.username || ''}`} className="caption-user">{profile.username}</Link> {post.caption}</p>}<button className="comment-toggle" onClick={() => setShowComments((value) => !value)}>{showComments ? 'Kommentlarni yashirish' : `Barcha ${commentCount} ta kommentni ko‘rish`}</button></div>
      <ErrorMessage>{error}</ErrorMessage>
      {showComments && <CommentSection postId={post.id} onCountChange={(delta) => setCommentCount((count) => Math.max(0, count + delta))} />}
    </article>
  )
}
