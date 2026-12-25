import { useEffect, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { ErrorMessage } from '../components/Feedback'
import { useAuth } from '../context/useAuth'
import { postService, validateImage } from '../services/postService'

export default function CreatePost() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  const choose = (event) => { const next = event.target.files?.[0]; if (!next) return; try { validateImage(next); setFile(next); setPreview(URL.createObjectURL(next)); setError('') } catch (e) { setFile(null); setPreview(''); setError(e.message) } }
  const submit = async (event) => {
    event.preventDefault(); setError('')
    try { validateImage(file); setLoading(true); await postService.create({ userId: user.id, file, caption }); navigate('/') }
    catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  return <section className="page-content create-page"><header className="page-title-row"><div><span className="eyebrow"><ImagePlus size={14} /> YANGI HIKOYA EMAS, YANGI POST</span><h1>Post yaratish</h1><p>O‘zingiz uchun muhim lahzani ulashing.</p></div></header><form className="create-card" onSubmit={submit}><div className={`upload-area${preview ? ' has-preview' : ''}`}>{preview ? <><img src={preview} alt="Tanlangan rasm preview" className="upload-preview" /><button type="button" className="remove-preview" onClick={() => { setFile(null); setPreview('') }} aria-label="Rasmni olib tashlash"><X size={18} /></button></> : <label className="upload-prompt"><span className="upload-icon"><ImagePlus size={26} /></span><strong>Rasmingizni tanlang</strong><small>JPG, PNG yoki WebP · 8 MB gacha</small><span className="secondary-button">Galereyani ochish</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} /></label>}</div><div className="create-form-side"><div className="post-author create-author"><Avatar src={profile?.avatar_url} name={profile?.username || 'Siz'} size="sm" /><strong>{profile?.username}</strong></div><label className="field-label" htmlFor="caption">Izoh</label><textarea id="caption" className="caption-input" maxLength={2200} placeholder="Nima haqida o‘ylayapsiz?" value={caption} onChange={(e) => setCaption(e.target.value)} /><span className="character-count">{caption.length}/2200</span><ErrorMessage>{error}</ErrorMessage><p className="upload-note">Rasm 8 MB gacha bo‘lishi va JPG, PNG yoki WebP formatida bo‘lishi kerak.</p><button className="primary-button full-button" disabled={!file || loading}>{loading ? 'Yuklanmoqda…' : 'Ulashish'}</button></div></form></section>
}
