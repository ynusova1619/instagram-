import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Camera, Sparkles } from 'lucide-react'
import PostCard from '../components/PostCard'
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback'
import { postService } from '../services/postService'
import { useAuth } from '../context/useAuth'

export default function Home() {
  const { user, profile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    postService.getFeed({ userId: user.id }).then((rows) => { if (alive) setPosts(rows) }).catch((e) => { if (alive) setError(e.message) }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [user.id])
  const refresh = () => {
    setLoading(true); setError('')
    postService.getFeed({ userId: user.id }).then(setPosts).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }
  return <section className="page-content feed-page">
    <header className="feed-heading"><div><span className="eyebrow"><Sparkles size={14} /> KUNINGIZDAN LAHZALAR</span><h1>Yangiliklar</h1><p>Do‘stlaringiz ulashgan lahzalar.</p></div><Link to="/create" className="primary-button create-shortcut"><Camera size={17} /> Post yaratish</Link></header>
    <div className="feed-tools"><span>{profile?.username ? `Xush kelibsiz, @${profile.username}` : 'Hamjamiyat yangiliklari'}</span><button onClick={refresh} className="text-button"><ArrowDown size={15} /> Yangilash</button></div>
    <ErrorMessage>{error}</ErrorMessage>
    {loading ? <Loading label="Yangiliklar yuklanmoqda" /> : posts.length ? <div className="post-list">{posts.map((post) => <PostCard key={post.id} post={post} />)}</div> : <EmptyState title="Feed hozircha bo‘sh">Birinchi postni siz ulashing va yangi xotiralarni boshlang.<Link className="empty-link" to="/create">Rasm joylash</Link></EmptyState>}
  </section>
}
