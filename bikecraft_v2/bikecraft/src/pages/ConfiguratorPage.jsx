// src/pages/ConfiguratorPage.jsx
import React, { useState, useRef, Suspense } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Html } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { useBikeStore } from '../lib/store'
import { BIKE_PARTS, BIKE_MODELS, PART_CATEGORIES } from '../data/bikeParts'
import BikeModel from '../components/BikeModel'
import PartPanel from '../components/PartPanel'
import PriceSummary from '../components/PriceSummary'
import PartsList from '../components/PartsList'
import SaveBuildModal from '../components/SaveBuildModal'

export default function ConfiguratorPage() {
  const { brandId, modelId } = useParams()
  const navigate = useNavigate()
  const { activePart, setActivePart, customizations, getTotalPrice } = useBikeStore()
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')
  const [viewMode, setViewMode] = useState('3d') // '3d' | 'parts'

  const models = BIKE_MODELS[brandId] || []
  const model = models.find((m) => m.id === modelId)

  if (!model) {
    navigate('/build')
    return null
  }

  const filteredParts =
    activeCategory === 'All'
      ? BIKE_PARTS
      : BIKE_PARTS.filter((p) => p.category === activeCategory)

  return (
    <div className="flex h-[calc(100vh-56px)] bg-carbon-950 overflow-hidden">
      {/* ─── Left sidebar: parts list ─────────────────────────────────── */}
      <div
        className="w-64 flex-shrink-0 border-r overflow-y-auto"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="font-mono text-xs text-gray-500 uppercase tracking-widest mb-1">Building</p>
          <h2 className="font-display text-xl text-white tracking-wider">{model.name}</h2>
          <p
            className="text-xs font-mono mt-1"
            style={{ color: 'var(--neon-green)' }}
          >
            £{getTotalPrice().toLocaleString()} added
          </p>
        </div>

        {/* Category filter */}
        <div className="p-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...PART_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="text-xs px-2 py-1 rounded transition-all duration-200 font-mono"
                style={{
                  background:
                    activeCategory === cat ? 'rgba(0,255,135,0.15)' : 'rgba(255,255,255,0.04)',
                  border:
                    activeCategory === cat
                      ? '1px solid rgba(0,255,135,0.5)'
                      : '1px solid rgba(255,255,255,0.06)',
                  color: activeCategory === cat ? 'var(--neon-green)' : '#888',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Parts list */}
        <PartsList
          parts={filteredParts}
          activePart={activePart}
          customizations={customizations}
          onSelectPart={setActivePart}
        />
      </div>

      {/* ─── Centre: 3D viewport ──────────────────────────────────────── */}
      <div className="flex-1 relative">
        {/* View toggle */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          {[
            { id: '3d', label: '3D View' },
            { id: 'parts', label: 'Parts Grid' },
          ].map((v) => (
            <button
              key={v.id}
              onClick={() => setViewMode(v.id)}
              className="text-xs font-mono px-3 py-1.5 rounded transition-all duration-200"
              style={{
                background: viewMode === v.id ? 'rgba(0,255,135,0.15)' : 'rgba(0,0,0,0.5)',
                border: viewMode === v.id ? '1px solid rgba(0,255,135,0.5)' : '1px solid rgba(255,255,255,0.1)',
                color: viewMode === v.id ? 'var(--neon-green)' : '#888',
                backdropFilter: 'blur(8px)',
              }}
            >
              {v.label}
            </button>
          ))}
        </div>

        {viewMode === '3d' ? (
          <Canvas
            camera={{ position: [4, 1.5, 4], fov: 45 }}
            style={{ background: 'transparent' }}
            shadows
          >
            <Suspense
              fallback={
                <Html center>
                  <div className="text-sm font-mono" style={{ color: 'var(--neon-green)' }}>
                    Loading 3D model…
                  </div>
                </Html>
              }
            >
              <Environment preset="night" />
              <ambientLight intensity={0.4} />
              <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
              <pointLight position={[-5, 5, -5]} intensity={0.5} color="#00ff87" />
              <pointLight position={[5, -2, 5]} intensity={0.3} color="#00d4ff" />

              <BikeModel
                brandId={brandId}
                modelId={modelId}
                customizations={customizations}
                activePart={activePart}
                onPartClick={setActivePart}
              />

              <ContactShadows
                position={[0, -0.8, 0]}
                opacity={0.4}
                scale={10}
                blur={2}
                far={4}
              />
              <OrbitControls
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                minDistance={1.5}
                maxDistance={12}
                makeDefault
              />
            </Suspense>
          </Canvas>
        ) : (
          // Parts grid fallback view
          <div className="h-full overflow-y-auto p-6">
            <div className="grid grid-cols-3 gap-4">
              {filteredParts.map((part) => {
                const custom = customizations[part.id]
                return (
                  <button
                    key={part.id}
                    onClick={() => setActivePart(part)}
                    className="text-left p-4 rounded-xl transition-all duration-200"
                    style={{
                      background:
                        activePart?.id === part.id
                          ? 'rgba(0,255,135,0.08)'
                          : 'rgba(255,255,255,0.02)',
                      border:
                        activePart?.id === part.id
                          ? '1px solid rgba(0,255,135,0.5)'
                          : '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <div className="text-2xl mb-2">{part.icon}</div>
                    <h4 className="font-body font-semibold text-sm text-white mb-1">{part.label}</h4>
                    <p className="text-xs text-gray-500">{part.category}</p>
                    {custom?.option && (
                      <p className="text-xs font-mono mt-2" style={{ color: 'var(--neon-green)' }}>
                        ✓ Customised
                      </p>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Controls hint */}
        {viewMode === '3d' && (
          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4 text-xs font-mono text-gray-600 px-4 py-2 rounded-full"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
          >
            <span>🖱 Drag to rotate</span>
            <span>⚙ Scroll to zoom</span>
            <span>👆 Click part to customise</span>
          </div>
        )}
      </div>

      {/* ─── Right sidebar: customisation panel ──────────────────────── */}
      <div
        className="w-80 flex-shrink-0 border-l flex flex-col"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <AnimatePresence mode="wait">
          {activePart ? (
            <motion.div
              key={activePart.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 overflow-y-auto"
            >
              <PartPanel part={activePart} onClose={() => setActivePart(null)} />
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ background: 'rgba(0,255,135,0.05)', border: '1px solid rgba(0,255,135,0.2)' }}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="rgba(0,255,135,0.6)" strokeWidth="1.5">
                  <path strokeLinecap="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
                </svg>
              </div>
              <p className="text-sm text-gray-400 font-body mb-2">Click any part to customise it</p>
              <p className="text-xs text-gray-600 font-mono">or select from the parts list</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Price summary + Save */}
        <div className="border-t p-4" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <PriceSummary basePrice={model.basePrice} />
          <button
            onClick={() => setShowSaveModal(true)}
            className="w-full mt-3 py-3 rounded-lg font-body font-semibold text-sm transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, rgba(0,255,135,0.2), rgba(0,212,255,0.15))',
              border: '1px solid rgba(0,255,135,0.5)',
              color: '#fff',
              boxShadow: '0 0 15px rgba(0,255,135,0.15)',
            }}
          >
            💾 Save Build
          </button>
        </div>
      </div>

      {/* Save modal */}
      <AnimatePresence>
        {showSaveModal && (
          <SaveBuildModal
            model={model}
            onClose={() => setShowSaveModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
