// src/pages/SavedBuildsPage.jsx
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useBikeStore } from '../lib/store'
import { motion } from 'framer-motion'

export default function SavedBuildsPage() {
  const user = useBikeStore((s) => s.user)
  const [builds, setBuilds] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchBuilds = async () => {
    if (!user) return
    setLoading(true)
    try {
      const q = query(collection(db, 'builds'), where('uid', '==', user.uid))
      const snap = await getDocs(q)
      setBuilds(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error('Firestore error (check config):', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBuilds() }, [user])

  const handleDelete = async (buildId) => {
    try {
      await deleteDoc(doc(db, 'builds', buildId))
      setBuilds((prev) => prev.filter((b) => b.id !== buildId))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="min-h-screen bg-carbon-950 px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-gray-500 mb-2">
            Your Garage
          </p>
          <h1 className="font-display text-6xl text-white tracking-wider">
            SAVED <span style={{ color: 'var(--neon-green)' }}>BUILDS</span>
          </h1>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="shimmer h-36 rounded-xl" />
            ))}
          </div>
        ) : builds.length === 0 ? (
          <div className="text-center py-20">
            <div
              className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'rgba(0,255,135,0.05)', border: '1px solid rgba(0,255,135,0.15)' }}
            >
              <span className="text-2xl">🚵</span>
            </div>
            <p className="text-gray-400 font-body mb-2">No saved builds yet</p>
            <Link
              to="/build"
              className="text-xs font-mono no-underline"
              style={{ color: 'var(--neon-green)' }}
            >
              Start building →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {builds.map((build, i) => (
              <motion.div
                key={build.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl p-5"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display text-xl text-white tracking-wider mb-0.5">
                      {build.buildName}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">{build.modelName}</p>
                  </div>
                  <span className="text-lg font-mono" style={{ color: 'var(--neon-green)' }}>
                    £{build.totalPrice?.toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {Object.entries(build.customizations || {})
                    .filter(([, v]) => v?.option)
                    .slice(0, 4)
                    .map(([key, val]) => (
                      <span
                        key={key}
                        className="text-[10px] font-mono px-2 py-0.5 rounded"
                        style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', color: '#60a5fa' }}
                      >
                        {val.option.split(' ').slice(0, 3).join(' ')}…
                      </span>
                    ))}
                  {Object.values(build.customizations || {}).filter((v) => v?.option).length > 4 && (
                    <span className="text-[10px] font-mono text-gray-600">
                      +{Object.values(build.customizations).filter((v) => v?.option).length - 4} more
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/build/${build.model?.split('-')[0]}/${build.model}`}
                    className="flex-1 text-center py-2 rounded text-xs font-mono no-underline transition-all"
                    style={{
                      background: 'rgba(0,255,135,0.08)',
                      border: '1px solid rgba(0,255,135,0.3)',
                      color: 'var(--neon-green)',
                    }}
                  >
                    Edit Build
                  </Link>
                  <button
                    onClick={() => handleDelete(build.id)}
                    className="px-3 py-2 rounded text-xs font-mono transition-all"
                    style={{
                      background: 'rgba(255,60,60,0.05)',
                      border: '1px solid rgba(255,60,60,0.2)',
                      color: '#f87171',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
