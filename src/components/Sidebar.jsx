import { Compass, Heart, House, LogOut, PlusSquare, UserRound } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { useAuth } from '../context/useAuth'

const links = [
  { to: '/', label: 'Bosh sahifa', icon: House, end: true },
  { to: '/explore', label: 'Qidiruv', icon: Compass },
  { to: '/create', label: 'Yaratish', icon: PlusSquare },
  { to: '/saved', label: 'Saqlanganlar', icon: Heart },
]

export default function Sidebar() {
  const { profile, user } = useAuth()
  const navigate = useNavigate()
  const logout = async () => { try { await authService.signOut(); navigate('/login') } catch (error) { window.alert(error.message) } }
  const profilePath = profile?.username ? `/profile/${profile.username}` : `/profile/${user?.id}`
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand"><span className="brand-mark">s</span><span className="brand-word">socially</span></NavLink>
      <nav className="side-nav" aria-label="Asosiy navigatsiya">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><Icon size={23} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
        <NavLink to={profilePath} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><UserRound size={23} strokeWidth={1.8} /><span>Profil</span></NavLink>
      </nav>
      <button className="nav-item logout-link" onClick={logout}><LogOut size={22} /><span>Chiqish</span></button>
      <div className="sidebar-foot">Sizning kichik ijtimoiy makoningiz.</div>
    </aside>
  )
}
