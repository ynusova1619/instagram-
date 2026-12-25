import { useEffect, useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { commentService } from '../services/commentService'
import { useAuth } from '../context/useAuth'
import Avatar from './Avatar'
import { ErrorMessage, Loading } from './Feedback'
import { timeAgo } from '../utils/format'

export default function CommentSection({ postId, onCountChange }) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    commentService.list(postId).then((rows) => { if (alive) setComments(rows) }).catch((e) => { if (alive) setError(e.message) }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [postId])
  const send = async (event) => {
    event.preventDefault()
    if (!content.trim()) return
    setSending(true); setError('')
    try {
      const created = await commentService.add({ postId, userId: user.id, content })
      setComments((current) => [...current, created]); setContent(''); onCountChange?.(1)
    } catch (e) { setError(e.message) } finally { setSending(false) }
  }
  const remove = async (comment) => {
    setError('')
    try { await commentService.remove(comment.id, user.id); setComments((current) => current.filter((item) => item.id !== comment.id)); onCountChange?.(-1) }
    catch (e) { setError(e.message) }
  }
  return (
    <div className="comment-panel">
      {loading ? <Loading label="Kommentlar yuklanmoqda" /> : <div className="comment-list">{comments.length ? comments.map((comment) => <div className="comment-row" key={comment.id}><Avatar src={comment.profile?.avatar_url} name={comment.profile?.username || '?'} size="xs" /><div className="comment-copy"><div><Link to={`/profile/${comment.profile?.username || ''}`} className="comment-user">{comment.profile?.username || 'foydalanuvchi'}</Link> <span>{comment.content}</span></div><small>{timeAgo(comment.created_at)}</small></div>{comment.user_id === user.id && <button className="tiny-icon" aria-label="Kommentni o‘chirish" onClick={() => remove(comment)}><Trash2 size={14} /></button>}</div>) : <p className="muted small-text">Hali komment yo‘q. Birinchi bo‘lib yozing.</p>}</div>}
      <ErrorMessage>{error}</ErrorMessage>
      <form className="comment-form" onSubmit={send}><input aria-label="Komment yozing" maxLength={500} placeholder="Komment qo‘shing…" value={content} onChange={(e) => setContent(e.target.value)} /><button className="text-button" disabled={!content.trim() || sending} aria-label="Yuborish">{sending ? '…' : <Send size={17} />}</button></form>
    </div>
  )
}
