import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, AtSign, LockKeyhole } from 'lucide-react'
import { authService } from '../services/authService'
import { isSupabaseConfigured } from '../services/supabase'
import { ErrorMessage } from '../components/Feedback'
import { friendlyError } from '../utils/format'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (event) => { event.preventDefault(); setError(''); setLoading(true); try { await authService.signIn({ email, password }); navigate('/') } catch (e) { setError(friendlyError(e)) } finally { setLoading(false) } }
  return <section className="auth-card"><Link to="/" className="auth-brand"><span className="brand-mark">s</span><span className="brand-word">socially</span></Link><span className="eyebrow">QAYTIB KELGANINGIZDAN XURSANDMIZ</span><h1>Tizimga kiring</h1><p className="auth-intro">Do‘stlaringiz bilan lahzalarni bo‘lishishda davom eting.</p>{!isSupabaseConfigured && <div className="config-note"><strong>Supabase sozlamalari kerak</strong><span>.env faylida VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY ni kiriting.</span></div>}<form className="auth-form" onSubmit={submit}><label>Email manzil<div className="input-wrap"><AtSign size={17} /><input type="email" autoComplete="email" required placeholder="siz@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div></label><label>Parol<div className="input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete="current-password" required minLength={6} placeholder="Parolingiz" value={password} onChange={(e) => setPassword(e.target.value)} /></div></label><ErrorMessage>{error}</ErrorMessage><button className="primary-button full-button" disabled={!isSupabaseConfigured || loading}>{loading ? 'Kirilmoqda…' : <>Kirish <ArrowRight size={17} /></>}</button></form><p className="auth-switch">Akkauntingiz yo‘qmi? <Link to="/register">Ro‘yxatdan o‘ting</Link></p><p className="auth-legal">Davom etish orqali foydalanish shartlariga rozilik bildirasiz.</p></section>
}
