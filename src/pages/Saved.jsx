import { useEffect, useState } from 'react'
import { Bookmark } from 'lucide-react'
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback'
import PostCard from '../components/PostCard'
import { postService } from '../services/postService'
import { useAuth } from '../context/useAuth'

export default function Saved() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { let alive = true; postService.getFeed({ userId: user.id, savedOnly: true }).then((rows) => alive && setPosts(rows)).catch((e) => alive && setError(e.message)).finally(() => alive && setLoading(false)); return () => { alive = false } }, [user.id])
  return <section className="page-content"><header className="page-title-row"><div><span className="eyebrow"><Bookmark size={14} /> SHAXSIY TO‘PLAM</span><h1>Saqlanganlar</h1><p>Keyinroq qaytmoqchi bo‘lgan postlaringiz.</p></div></header><ErrorMessage>{error}</ErrorMessage>{loading ? <Loading label="Saqlangan postlar yuklanmoqda" /> : posts.length ? <div className="post-list">{posts.map((post) => <PostCard key={post.id} post={post} onRemove={(id) => setPosts((rows) => rows.filter((item) => item.id !== id))} />)}</div> : <EmptyState title="To‘plamingiz bo‘sh">Postdagi belgi orqali yoqqan rasmlaringizni saqlang.</EmptyState>}</section>
}
