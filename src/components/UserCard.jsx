import { Link } from 'react-router-dom'
import Avatar from './Avatar'

export default function UserCard({ user, compact = false }) {
  return (
    <div className={`user-card${compact ? ' user-card-compact' : ''}`}>
      <Link to={`/profile/${user.username}`} className="user-card-main">
        <Avatar src={user.avatar_url} name={user.username} size={compact ? 'sm' : 'md'} />
        <span className="user-card-label"><strong>{user.username}</strong>{!compact && <small>{user.bio || 'Yangi foydalanuvchi'}</small>}</span>
      </Link>
    </div>
  )
}
