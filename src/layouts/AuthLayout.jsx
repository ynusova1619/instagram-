import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return <div className="auth-shell"><div className="auth-aside"><span className="brand-mark">s</span><p>Hayotning kichik lahzalari — bir joyda.</p><span className="auth-orbit orbit-one" /><span className="auth-orbit orbit-two" /></div><div className="auth-main"><Outlet /></div></div>
}
