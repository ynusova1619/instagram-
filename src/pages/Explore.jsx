import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Search, X } from 'lucide-react'
import Avatar from '../components/Avatar'
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback'
import { postService } from '../services/postService'
import { profileService } from '../services/profileService'
import { useAuth } from '../context/useAuth'

export default function Explore() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [people, setPeople] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    postService.getExplore(user.id)
      .then((rows) => alive && setPosts(rows))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [user.id])

  useEffect(() => {
    const normalized = query.trim()
    if (!normalized) return undefined

    let alive = true
    const timer = window.setTimeout(() => {
      profileService.search(normalized, user.id)
        .then((rows) => alive && setPeople(rows))
        .catch((e) => alive && setError(e.message))
        .finally(() => alive && setSearching(false))
    }, 300)

    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query, user.id])

  const changeQuery = (value) => {
    setQuery(value)
    setError('')
    if (value.trim()) {
      setPeople([])
      setSearching(true)
    } else {
      setPeople([])
      setSearching(false)
    }
  }

  const hasQuery = query.trim().length > 0

  return (
    <section className="page-content">
      <header className="page-title-row explore-heading">
        <div>
          <span className="eyebrow"><Compass size={14} /> KASHF ETING</span>
          <h1>Qidiruv</h1>
          <p>Insonlar va eng yangi postlarni toping.</p>
        </div>
      </header>

      <div className="instagram-search">
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          placeholder="Qidirish"
          aria-label="Foydalanuvchi qidirish"
          autoComplete="off"
        />
        {query && <button type="button" onClick={() => changeQuery('')} aria-label="Qidiruvni tozalash"><X size={16} /></button>}
      </div>

      <ErrorMessage>{error}</ErrorMessage>

      {hasQuery ? (
        searching ? <Loading label="Odamlar qidirilmoqda" /> : people.length ? (
          <div className="people-results">
            {people.map((person) => (
              <Link className="person-result" to={`/profile/${person.username}`} key={person.id}>
                <Avatar src={person.avatar_url} name={person.username} size="lg" ring />
                <span className="person-copy">
                  <strong>{person.username}</strong>
                  <small>{person.bio || 'Instagram foydalanuvchisi'}</small>
                </span>
                <span className="person-arrow">→</span>
              </Link>
            ))}
          </div>
        ) : <EmptyState title="Natija topilmadi">Boshqa username yoki ism bo‘yicha qidiring.</EmptyState>
      ) : loading ? <Loading label="Postlar yuklanmoqda" /> : posts.length ? (
        <div className="explore-grid">
          {posts.map((post) => (
            <Link className="explore-tile" to={`/post/${post.id}`} key={post.id}>
              <img src={post.image_url} alt={post.caption || 'Post'} loading="lazy" />
              <span className="tile-caption">@{post.profile?.username} · {post.like_count} yoqtirish</span>
            </Link>
          ))}
        </div>
      ) : <EmptyState title="Hali postlar yo‘q">Postlar shu yerda ko‘rinadi. Birinchi rasmni ulashing!</EmptyState>}
    </section>
  )
}
