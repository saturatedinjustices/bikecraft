// src/pages/BrandSelectPage.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useBikeStore } from '../lib/store'
import { BIKE_BRANDS, BIKE_MODELS } from '../data/bikeParts'

export default function BrandSelectPage() {
  const navigate = useNavigate()
  const { setSelectedBrand, setSelectedModel } = useBikeStore()
  const [hoveredBrand, setHoveredBrand] = useState(null)
  const [selectedBrandId, setSelectedBrandId] = useState(null)

  const handleBrandSelect = (brand) => {
    setSelectedBrand(brand)
    setSelectedBrandId(brand.id)
  }

  const handleModelSelect = (model) => {
    setSelectedModel(model)
    navigate(`/build/${selectedBrandId}/${model.id}`)
  }

  const models = selectedBrandId ? BIKE_MODELS[selectedBrandId] : []

  return (
    <div className="min-h-screen bg-carbon-950 px-6 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-gray-500 mb-2">
            Step 01 / Choose Brand
          </p>
          <h1 className="font-display text-6xl text-white tracking-wider">
            SELECT YOUR{' '}
            <span style={{ color: 'var(--neon-green)' }}>BRAND</span>
          </h1>
        </motion.div>

        {/* Brand grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
          {BIKE_BRANDS.map((brand, i) => (
            <motion.button
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => handleBrandSelect(brand)}
              onMouseEnter={() => setHoveredBrand(brand.id)}
              onMouseLeave={() => setHoveredBrand(null)}
              className="relative text-left p-6 rounded-xl transition-all duration-300 overflow-hidden"
              style={{
                background:
                  selectedBrandId === brand.id
                    ? 'rgba(0,255,135,0.1)'
                    : hoveredBrand === brand.id
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(255,255,255,0.02)',
                border:
                  selectedBrandId === brand.id
                    ? '1px solid rgba(0,255,135,0.7)'
                    : '1px solid rgba(255,255,255,0.08)',
                boxShadow:
                  selectedBrandId === brand.id
                    ? '0 0 30px rgba(0,255,135,0.15)'
                    : 'none',
              }}
            >
              {selectedBrandId === brand.id && (
                <div
                  className="absolute top-3 right-3 w-2 h-2 rounded-full"
                  style={{ background: 'var(--neon-green)', boxShadow: '0 0 8px rgba(0,255,135,0.8)' }}
                />
              )}
              <span className="text-3xl mb-3 block">{brand.logo}</span>
              <h3 className="font-display text-2xl text-white tracking-wider mb-1">{brand.name}</h3>
              <p className="text-xs text-gray-500 font-body">{brand.description}</p>
            </motion.button>
          ))}
        </div>

        {/* Model selection */}
        <AnimatePresence>
          {selectedBrandId && (
            <motion.div
              key={selectedBrandId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-6">
                <p className="font-mono text-xs tracking-[0.3em] uppercase text-gray-500 mb-2">
                  Step 02 / Choose Model
                </p>
                <h2 className="font-display text-4xl text-white tracking-wider">
                  SELECT YOUR <span style={{ color: 'var(--neon-cyan)' }}>MODEL</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {models.map((model, i) => (
                  <motion.button
                    key={model.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => handleModelSelect(model)}
                    className="group text-left p-5 rounded-xl transition-all duration-300"
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.border = '1px solid rgba(0,212,255,0.5)'
                      e.currentTarget.style.background = 'rgba(0,212,255,0.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.border = '1px solid rgba(255,255,255,0.08)'
                      e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                    }}
                  >
                    <div
                      className="text-xs font-mono px-2 py-0.5 rounded inline-block mb-3"
                      style={{
                        background: 'rgba(0,212,255,0.1)',
                        border: '1px solid rgba(0,212,255,0.3)',
                        color: 'var(--neon-cyan)',
                      }}
                    >
                      {model.type}
                    </div>
                    <h3 className="font-display text-xl text-white tracking-wider mb-2">{model.name}</h3>
                    <p className="text-sm font-mono" style={{ color: 'var(--neon-green)' }}>
                      From £{model.basePrice.toLocaleString()}
                    </p>

                    <div
                      className="mt-4 flex items-center gap-1 text-xs text-gray-500 group-hover:text-gray-300 transition-colors"
                    >
                      <span>Configure</span>
                      <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                      </svg>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
