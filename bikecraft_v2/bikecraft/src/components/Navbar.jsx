// src/components/Navbar.jsx
import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signOutUser } from '../lib/firebase'
import { useBikeStore } from '../lib/store'

export default function Navbar() {
  const { user, setUser } = useBikeStore()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOutUser()
    setUser(null)
    navigate('/')
  }

  return (
    <nav
      className="h-14 flex items-center justify-between px-6 border-b"
      style={{
        background: 'rgba(10,12,16,0.95)',
        borderColor: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Logo */}
      <Link to="/build" className="flex items-center gap-2.5 no-underline">
        <div
          className="w-7 h-7 rounded-full border flex items-center justify-center"
          style={{ borderColor: 'rgba(0,255,135,0.5)' }}
        >
          <svg viewBox="0 0 32 32" className="w-4 h-4">
            <circle cx="8" cy="22" r="6" fill="none" stroke="#00ff87" strokeWidth="2.5" />
            <circle cx="24" cy="22" r="6" fill="none" stroke="#00ff87" strokeWidth="2.5" />
            <path d="M8 22 L14 10 L24 22" fill="none" stroke="#00ff87" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M14 10 L20 10" stroke="#00ff87" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        <span className="font-display text-lg text-white tracking-widest">
          BIKE<span style={{ color: 'var(--neon-green)' }}>CRAFT</span>
        </span>
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-1">
        {[
          { to: '/build', label: 'New Build' },
          { to: '/saved', label: 'My Builds' },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="px-3 py-1.5 rounded text-xs font-mono transition-all duration-200 no-underline"
            style={{
              color: location.pathname === link.to ? 'var(--neon-green)' : '#888',
              background:
                location.pathname === link.to
                  ? 'rgba(0,255,135,0.08)'
                  : 'transparent',
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* User */}
      {user && (
        <div className="flex items-center gap-3">
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt={user.displayName}
              className="w-7 h-7 rounded-full"
              style={{ border: '1px solid rgba(0,255,135,0.3)' }}
            />
          )}
          <span className="text-xs font-mono text-gray-400 hidden sm:block">
            {user.displayName?.split(' ')[0]}
          </span>
          <button
            onClick={handleSignOut}
            className="text-xs font-mono text-gray-600 hover:text-gray-300 transition-colors"
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  )
}
