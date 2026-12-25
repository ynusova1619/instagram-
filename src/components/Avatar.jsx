export default function Avatar({ src, name = 'foydalanuvchi', size = 'md', ring = false }) {
  const initials = name.trim().slice(0, 1).toUpperCase() || 'U'
  return (
    <span className={`avatar avatar-${size}${ring ? ' avatar-ring' : ''}`} aria-label={name}>
      {src ? <img src={src} alt="" /> : <span>{initials}</span>}
    </span>
  )
}
