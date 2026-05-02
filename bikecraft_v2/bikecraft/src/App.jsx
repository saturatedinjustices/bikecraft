// src/App.jsx
import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useBikeStore } from './lib/store'

import LandingPage from './pages/LandingPage'
import BrandSelectPage from './pages/BrandSelectPage'
import ConfiguratorPage from './pages/ConfiguratorPage'
import SavedBuildsPage from './pages/SavedBuildsPage'
import Navbar from './components/Navbar'

function ProtectedRoute({ children }) {
  const user = useBikeStore((s) => s.user)
  if (!user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const setUser = useBikeStore((s) => s.setUser)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user)
    })
    return unsub
  }, [setUser])

  return (
    <BrowserRouter>
      <div className="noise-overlay min-h-screen bg-carbon-950">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/build"
            element={
              <ProtectedRoute>
                <Navbar />
                <BrandSelectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/build/:brandId/:modelId"
            element={
              <ProtectedRoute>
                <Navbar />
                <ConfiguratorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <Navbar />
                <SavedBuildsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
