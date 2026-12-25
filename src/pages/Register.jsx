import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, AtSign, LockKeyhole, UserRound } from 'lucide-react'
import { authService } from '../services/authService'
import { isSupabaseConfigured } from '../services/supabase'
import { ErrorMessage } from '../components/Feedback'
import { friendlyError } from '../utils/format'

export default function Register() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (event) => { event.preventDefault(); setError(''); setNotice(''); setLoading(true); try { const data = await authService.signUp({ username, email, password }); if (data.session) navigate('/'); else setNotice('Akkaunt yaratildi. Kirishdan oldin emailingizni tasdiqlang.') } catch (e) { setError(friendlyError(e)) } finally { setLoading(false) } }
  return <section className="auth-card"><Link to="/" className="auth-brand"><span className="brand-mark">s</span><span className="brand-word">socially</span></Link><span className="eyebrow">BIZ BILAN BIRGA BO‘LING</span><h1>Akkaunt yarating</h1><p className="auth-intro">O‘zingizning lahzalaringizni ulashishni boshlang.</p>{!isSupabaseConfigured && <div className="config-note"><strong>Supabase sozlamalari kerak</strong><span>.env faylida VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY ni kiriting.</span></div>}<form className="auth-form" onSubmit={submit}><label>Username<div className="input-wrap"><UserRound size={17} /><input required autoComplete="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9._]+" title="Faqat harf, raqam, nuqta va pastki chiziq" placeholder="username" value={username} onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))} /></div></label><label>Email manzil<div className="input-wrap"><AtSign size={17} /><input required type="email" autoComplete="email" placeholder="siz@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div></label><label>Parol<div className="input-wrap"><LockKeyhole size={17} /><input required type="password" autoComplete="new-password" minLength={8} placeholder="Kamida 8 ta belgi" value={password} onChange={(e) => setPassword(e.target.value)} /></div></label><ErrorMessage>{error}</ErrorMessage>{notice && <p className="success-message">{notice}</p>}<button className="primary-button full-button" disabled={!isSupabaseConfigured || loading}>{loading ? 'Akkaunt yaratilmoqda…' : <>Ro‘yxatdan o‘tish <ArrowRight size={17} /></>}</button></form><p className="auth-switch">Akkauntingiz bormi? <Link to="/login">Kirish</Link></p><p className="auth-legal">Sizning ma’lumotlaringiz faqat profilingizni yaratish uchun ishlatiladi.</p></section>
}
