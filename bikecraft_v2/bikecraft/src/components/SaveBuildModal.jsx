// src/components/SaveBuildModal.jsx
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { doc, setDoc, collection } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useBikeStore } from '../lib/store'

export default function SaveBuildModal({ model, onClose }) {
  const { user, customizations, getTotalPrice } = useBikeStore()
  const [buildName, setBuildName] = useState(`My ${model.name}`)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setError(null)
    try {
      const buildId = `${user.uid}_${Date.now()}`
      await setDoc(doc(collection(db, 'builds'), buildId), {
        uid: user.uid,
        buildName,
        model: model.id,
        modelName: model.name,
        customizations,
        totalPrice: model.basePrice + getTotalPrice(),
        createdAt: new Date().toISOString(),
      })
      setSaved(true)
      setTimeout(onClose, 1500)
    } catch (err) {
      console.error(err)
      setError('Failed to save. Please check Firebase configuration.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl p-6"
        style={{
          background: 'var(--carbon-800)',
          border: '1px solid rgba(0,255,135,0.2)',
          boxShadow: '0 0 60px rgba(0,255,135,0.1)',
        }}
      >
        {saved ? (
          <div className="text-center py-4">
            <div
              className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'rgba(0,255,135,0.15)', border: '1px solid rgba(0,255,135,0.4)' }}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="var(--neon-green)" strokeWidth="2">
                <path strokeLinecap="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="font-display text-2xl text-white tracking-wider mb-1">BUILD SAVED</h3>
            <p className="text-xs text-gray-500 font-mono">Find it in My Builds</p>
          </div>
        ) : (
          <>
            <h3 className="font-display text-2xl text-white tracking-wider mb-1">SAVE BUILD</h3>
            <p className="text-xs text-gray-500 font-mono mb-6">
              Save your {model.name} configuration to your account
            </p>

            <label className="block mb-4">
              <span className="text-xs font-mono text-gray-500 uppercase tracking-widest block mb-2">
                Build Name
              </span>
              <input
                type="text"
                value={buildName}
                onChange={(e) => setBuildName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm font-body text-white outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
                onFocus={(e) => (e.target.style.border = '1px solid rgba(0,255,135,0.4)')}
                onBlur={(e) => (e.target.style.border = '1px solid rgba(255,255,255,0.1)')}
              />
            </label>

            <div
              className="rounded-lg p-3 mb-4 text-xs font-mono"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="flex justify-between mb-1">
                <span className="text-gray-500">Model</span>
                <span className="text-gray-300">{model.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total</span>
                <span style={{ color: 'var(--neon-green)' }}>
                  £{(model.basePrice + getTotalPrice()).toLocaleString()}
                </span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 font-mono mb-3">⚠ {error}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-lg text-sm font-body text-gray-400 transition-all"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 rounded-lg text-sm font-body font-semibold text-white transition-all"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,255,135,0.2), rgba(0,212,255,0.15))',
                  border: '1px solid rgba(0,255,135,0.5)',
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? 'Saving…' : '💾 Save'}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
