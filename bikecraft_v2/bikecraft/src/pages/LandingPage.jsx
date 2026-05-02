// src/pages/LandingPage.jsx
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { signInWithGoogle } from '../lib/firebase'
import { useBikeStore } from '../lib/store'

export default function LandingPage() {
  const navigate = useNavigate()
  const user = useBikeStore((s) => s.user)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) navigate('/build')
  }, [user, navigate])

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError(null)
    try {
      await signInWithGoogle()
      navigate('/build')
    } catch (err) {
      setError('Sign-in failed. Make sure Firebase is configured.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-carbon-950">
      {/* Animated grid background */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,255,135,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,135,0.3) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,255,135,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Decorative lines */}
      <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-transparent via-[rgba(0,255,135,0.3)] to-transparent" />
      <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-transparent via-[rgba(0,255,135,0.3)] to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center px-6 max-w-3xl"
      >
        {/* Logo mark */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="mb-8 flex justify-center"
        >
          <div
            className="w-16 h-16 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: 'var(--neon-green)', boxShadow: '0 0 30px rgba(0,255,135,0.4)' }}
          >
            <svg viewBox="0 0 32 32" className="w-9 h-9">
              <circle cx="8" cy="22" r="6" fill="none" stroke="#00ff87" strokeWidth="2" />
              <circle cx="24" cy="22" r="6" fill="none" stroke="#00ff87" strokeWidth="2" />
              <path d="M8 22 L14 10 L24 22" fill="none" stroke="#00ff87" strokeWidth="2" strokeLinejoin="round" />
              <path d="M14 10 L20 10" stroke="#00ff87" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="font-display text-[clamp(4rem,12vw,9rem)] leading-none tracking-wider text-white mb-2"
        >
          BIKE
          <span style={{ color: 'var(--neon-green)', textShadow: '0 0 30px rgba(0,255,135,0.6)' }}>
            CRAFT
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="font-mono text-xs tracking-[0.3em] uppercase text-gray-400 mb-6"
        >
          3D Bike Configuration System
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="font-body text-gray-300 text-lg mb-12 leading-relaxed max-w-xl mx-auto"
        >
          Build your dream bike in 3D. Customise every component — frame, fork, drivetrain, wheels — 
          and get live pricing from real online retailers.
        </motion.p>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="flex flex-wrap gap-3 justify-center mb-12"
        >
          {[
            '🏔️ 25+ Bike Components',
            '⚡ Live Amazon Pricing',
            '🎨 Full Colour Customisation',
            '💾 Save Your Builds',
          ].map((f) => (
            <span
              key={f}
              className="text-xs font-mono px-3 py-1.5 rounded-full text-gray-300"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              {f}
            </span>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
        >
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="group relative inline-flex items-center gap-3 px-8 py-4 text-sm font-body font-semibold rounded-lg transition-all duration-300 overflow-hidden"
            style={{
              background: loading
                ? 'rgba(0,255,135,0.1)'
                : 'linear-gradient(135deg, rgba(0,255,135,0.15), rgba(0,212,255,0.1))',
              border: '1px solid rgba(0,255,135,0.5)',
              color: '#fff',
              boxShadow: loading ? 'none' : '0 0 20px rgba(0,255,135,0.2)',
            }}
          >
            {/* Hover sweep */}
            <span
              className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(0,255,135,0.1), transparent)' }}
            />

            {loading ? (
              <>
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                </svg>
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-sm font-mono text-red-400"
            >
              ⚠ {error}
            </motion.p>
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-xs text-gray-600 font-mono"
        >
          Supports: Trek · Carrera · Giant · Specialized · Cannondale · Scott
        </motion.p>
      </motion.div>
    </div>
  )
}
