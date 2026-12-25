import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PostCard from '../components/PostCard'
import { ErrorMessage, Loading } from '../components/Feedback'
import { useAuth } from '../context/useAuth'
import { postService } from '../services/postService'

export default function PostDetail() {
  const { postId } = useParams()
  const { user } = useAuth()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { let alive = true; postService.getById(postId, user.id).then((row) => alive && setPost(row)).catch((e) => alive && setError(e.message)).finally(() => alive && setLoading(false)); return () => { alive = false } }, [postId, user.id])
  return <section className="page-content"><div className="detail-back"><Link to="/explore">← Qidiruvga qaytish</Link></div>{loading ? <Loading label="Post ochilmoqda" /> : error ? <ErrorMessage>{error}</ErrorMessage> : post ? <PostCard post={post} /> : null}</section>
}
