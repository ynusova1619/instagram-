import { useEffect, useRef, useState } from 'react'
import { Camera, Grid3X3, Pencil, X } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback'
import { useAuth } from '../context/useAuth'
import { postService } from '../services/postService'
import { profileService } from '../services/profileService'

export default function Profile() {
  const { username } = useParams()
  const { user, profile: myProfile, setProfile } = useAuth()
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [profile, setPageProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [count, setCount] = useState(0)
  const [loadedUsername, setLoadedUsername] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState({ username: '', bio: '', avatarFile: null })
  const ownProfile = Boolean(profile && profile.id === user.id)
  useEffect(() => {
    let alive = true
    const fetchProfile = username === myProfile?.id || username === myProfile?.username
      ? Promise.resolve(myProfile)
      : username === user.id ? profileService.get(user.id) : profileService.getByUsername(username)
    fetchProfile.then(async (result) => {
      const [profilePosts, total] = await Promise.all([postService.getProfilePosts(result.id, user.id), profileService.countPosts(result.id)])
      if (!alive) return
      setError('')
      setPageProfile(result); setPosts(profilePosts); setCount(total); setDraft({ username: result.username, bio: result.bio || '', avatarFile: null })
    }).catch((e) => { if (alive) { setPageProfile(null); setPosts([]); setError(e.message) } }).finally(() => { if (alive) setLoadedUsername(username) })
    return () => { alive = false }
  }, [username, user.id, myProfile])
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const updated = await profileService.update(user.id, draft)
      setPageProfile(updated); setProfile(updated); setEditing(false); navigate(`/profile/${updated.username}`, { replace: true })
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }
  if (loadedUsername !== username) return <section className="page-content"><Loading label="Profil yuklanmoqda" /></section>
  if (error && !profile) return <section className="page-content"><ErrorMessage>{error}</ErrorMessage><Link to="/" className="secondary-button">Bosh sahifaga qaytish</Link></section>
  return <section className="page-content profile-page"><div className="profile-top"><Avatar src={profile?.avatar_url} name={profile?.username || 'Profil'} size="profile" /><div className="profile-details"><div className="profile-name-row"><h1>{profile?.username}</h1>{ownProfile && <button className="secondary-button" onClick={() => setEditing((value) => !value)}><Pencil size={15} /> {editing ? 'Bekor qilish' : 'Profilni tahrirlash'}</button>}</div><div className="profile-stats"><span><strong>{count}</strong> post</span></div><p className="profile-bio">{profile?.bio || (ownProfile ? 'Bio qo‘shish orqali o‘zingiz haqingizda ayting.' : 'Bio kiritilmagan.')}</p></div></div>
    {editing && <form className="edit-profile-card" onSubmit={save}><div className="edit-card-heading"><div><strong>Profil ma’lumotlari</strong><small>Username, bio va profil rasmini yangilang.</small></div><button type="button" className="icon-button" onClick={() => setEditing(false)} aria-label="Yopish"><X size={19} /></button></div><label className="field-label">Username<input className="text-input" required minLength={3} maxLength={24} pattern="[A-Za-z0-9._]+" value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} /></label><label className="field-label">Bio<textarea className="text-input bio-input" maxLength={160} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} /></label><input ref={inputRef} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => setDraft({ ...draft, avatarFile: e.target.files?.[0] || null })} /><button type="button" className="text-button avatar-upload-button" onClick={() => inputRef.current?.click()}><Camera size={16} /> {draft.avatarFile ? draft.avatarFile.name : 'Profil rasmini tanlash (8 MB gacha)'}</button><ErrorMessage>{error}</ErrorMessage><button className="primary-button" disabled={saving}>{saving ? 'Saqlanmoqda…' : 'O‘zgarishlarni saqlash'}</button></form>}
    <div className="profile-posts-heading"><Grid3X3 size={17} /><span>POSTLAR</span></div>{posts.length ? <div className="profile-grid">{posts.map((post) => <Link className="profile-tile" to={`/post/${post.id}`} key={post.id}><img src={post.image_url} alt={post.caption || 'Profil posti'} loading="lazy" /></Link>)}</div> : <EmptyState title="Hali postlar yo‘q">{ownProfile ? <>Birinchi xotirangizni <Link className="empty-link" to="/create">ulashing</Link>.</> : 'Bu profil hali post joylamagan.'}</EmptyState>}</section>
}
