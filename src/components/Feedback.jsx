import { AlertCircle, LoaderCircle } from 'lucide-react'

export function Loading({ label = 'Yuklanmoqda…' }) {
  return <div className="feedback" role="status"><LoaderCircle className="spin" size={22} /> <span>{label}</span></div>
}

export function ErrorMessage({ children }) {
  if (!children) return null
  return <div className="error-message" role="alert"><AlertCircle size={18} /> <span>{children}</span></div>
}

export function EmptyState({ title, children }) {
  return <div className="empty-state"><span className="empty-orb">✳</span><h2>{title}</h2><p>{children}</p></div>
}
