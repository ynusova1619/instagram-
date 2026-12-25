import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Search } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import BottomNavigation from '../components/BottomNavigation'
import UserCard from '../components/UserCard'
import Avatar from '../components/Avatar'
import { ErrorMessage, Loading } from '../components/Feedback'
import { useAuth } from '../context/useAuth'
import { postService } from '../services/postService'

const COPYRIGHT_YEAR = new Date().getFullYear()

export default function MainLayout() {
  const { profile, user, profileError } = useAuth()
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    postService.getRecommendations(user.id).then((rows) => { if (alive) setSuggestions(rows) }).catch((e) => { if (alive) setError(e.message) }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [user.id])
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="mobile-topbar"><span className="brand-mark">s</span><span className="brand-word">socially</span><Link to="/explore" aria-label="Qidiruv" className="icon-button"><Search size={21} /></Link></div>
      <main className="main-column">{profileError && <ErrorMessage>{profileError}</ErrorMessage>}<Outlet /></main>
      <aside className="right-rail">
        <div className="viewer-card"><Avatar src={profile?.avatar_url} name={profile?.username || 'Siz'} size="lg" /><div><strong>{profile?.username || 'Profil'}</strong><span>O‘z akkauntingiz</span></div></div>
        <div className="rail-heading"><span>Sizga tavsiya qilamiz</span><button className="text-button" onClick={() => window.location.reload()}>Yangilash</button></div>
        {loading ? <Loading label="Tavsiyalar yuklanmoqda" /> : error ? <p className="muted small-text">Tavsiyalarni yuklab bo‘lmadi.</p> : suggestions.length ? suggestions.map((person) => <UserCard key={person.id} user={person} compact />) : <p className="muted small-text">Hozircha yangi foydalanuvchilar yo‘q.</p>}
        <p className="rail-footer">Haqiqiy profil va postlar · © {COPYRIGHT_YEAR} socially</p>
      </aside>
      <BottomNavigation />
    </div>
  )
}
