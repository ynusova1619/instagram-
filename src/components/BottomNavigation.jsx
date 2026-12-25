import { Compass, House, PlusSquare, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function BottomNavigation() {
  const { profile, user } = useAuth()
  const profilePath = profile?.username ? `/profile/${profile.username}` : `/profile/${user?.id}`
  const items = [{ to: '/', icon: House, label: 'Bosh sahifa', end: true }, { to: '/explore', icon: Compass, label: 'Qidiruv' }, { to: '/create', icon: PlusSquare, label: 'Yaratish' }, { to: profilePath, icon: UserRound, label: 'Profil' }]
  return <nav className="bottom-nav" aria-label="Mobil navigatsiya">{items.map(({ to, icon: Icon, label, end }) => <NavLink key={label} to={to} end={end} aria-label={label} className={({ isActive }) => isActive ? 'bottom-item active' : 'bottom-item'}><Icon size={24} /></NavLink>)}</nav>
}
