import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/useAuth'
import { Loading } from './components/Feedback'
import AuthLayout from './layouts/AuthLayout'
import MainLayout from './layouts/MainLayout'
import { isSupabaseConfigured } from './services/supabase'
import Home from './pages/Home'
import Explore from './pages/Explore'
import CreatePost from './pages/CreatePost'
import Profile from './pages/Profile'
import Saved from './pages/Saved'
import Login from './pages/Login'
import Register from './pages/Register'
import PostDetail from './pages/PostDetail'

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading label="Sessiya tekshirilmoqda" />
  if (!isSupabaseConfigured || !user) return <Navigate to="/login" replace />
  return children
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading label="Sessiya tekshirilmoqda" />
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  return <Routes>
    <Route element={<GuestOnly><AuthLayout /></GuestOnly>}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Route>
    <Route element={<RequireAuth><MainLayout /></RequireAuth>}>
      <Route path="/" element={<Home />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/create" element={<CreatePost />} />
      <Route path="/saved" element={<Saved />} />
      <Route path="/profile/:username" element={<Profile />} />
      <Route path="/post/:postId" element={<PostDetail />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
