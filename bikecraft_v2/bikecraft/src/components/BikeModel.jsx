// src/components/BikeModel.jsx
// Procedural 3D bike built entirely from Three.js primitives.
// No external .glb file required — works immediately out of the box.
// Each mesh group is clickable and maps to a part ID.

import React, { useRef, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { BIKE_PARTS } from '../data/bikeParts'

const PART_MESH_MAP = {
  frame: ['frame_top_tube', 'frame_down_tube', 'frame_seat_tube', 'frame_chain_stay_l', 'frame_chain_stay_r', 'frame_seat_stay_l', 'frame_seat_stay_r'],
  fork: ['fork_left', 'fork_right', 'fork_crown'],
  handlebars: ['handlebar_bar', 'handlebar_stem_bar'],
  stem: ['stem_body'],
  saddle: ['saddle_body', 'saddle_rail'],
  seatpost: ['seatpost_tube'],
  pedals: ['pedal_left', 'pedal_right', 'crank_left', 'crank_right'],
  crankset: ['chainring'],
  'front-wheel': ['rim_front', 'spokes_front', 'hub_front'],
  'rear-wheel': ['rim_rear', 'spokes_rear', 'hub_rear'],
  'front-tyre': ['tyre_front'],
  'rear-tyre': ['tyre_rear'],
  brakes: ['brake_lever_front', 'brake_lever_rear'],
  grips: ['grip_left', 'grip_right'],
  derailleur: ['derailleur_body'],
  cassette: ['cassette_body'],
  chain: ['chain_body'],
  headset: ['headset_cup'],
}

function BikeMesh({ partId, color, isActive, onClick, children }) {
  const [hovered, setHovered] = useState(false)
  const meshRef = useRef()

  useFrame(() => {
    if (!meshRef.current) return
    const mat = meshRef.current.material
    if (Array.isArray(mat)) return
    const target = isActive ? 1.5 : hovered ? 1.2 : 1.0
    mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity || 0, target * 0.3, 0.1)
  })

  return (
    <group
      ref={meshRef}
      onClick={(e) => { e.stopPropagation(); onClick(partId) }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={(e) => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {children}
    </group>
  )
}

function Tube({ start, end, radius = 0.025, color, isActive, hovered }) {
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
  const dir = new THREE.Vector3().subVectors(end, start)
  const len = dir.length()
  const quat = new THREE.Quaternion()
  quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(color || '#2a2a2a'),
        metalness: 0.7,
        roughness: 0.3,
        emissive: new THREE.Color(isActive ? '#00ff87' : hovered ? '#00d4ff' : '#000000'),
        emissiveIntensity: isActive ? 0.4 : 0,
      }),
    [color, isActive, hovered]
  )

  return (
    <mesh position={[mid.x, mid.y, mid.z]} quaternion={quat} castShadow>
      <cylinderGeometry args={[radius, radius, len, 8]} />
      <primitive object={mat} />
    </mesh>
  )
}

export default function BikeModel({ customizations, activePart, onPartClick }) {
  const [hoveredPart, setHoveredPart] = useState(null)

  const getColor = (partId, defaultColor) => {
    return customizations?.[partId]?.color || defaultColor
  }

  const isActive = (partId) => activePart?.id === partId

  // Static lookup — BIKE_PARTS imported at top of file
  const handlePartClick = (partId) => {
    const part = BIKE_PARTS.find(p => p.id === partId)
    if (part) onPartClick(part)
    else onPartClick({ id: partId, label: partId, icon: '🔩', category: 'Other', options: [], colorOptions: [] })
  }

  const frameColor = getColor('frame', '#1e1e2e')
  const forkColor = getColor('fork', '#2a2a3a')
  const wheelColor = getColor('front-wheel', '#111')
  const tyreColor = '#111'
  const saddleColor = getColor('saddle', '#1a1a1a')
  const handlebarColor = getColor('handlebars', '#111')
  const accentColor = getColor('grips', '#ff6b2b')

  // Wheel geometry helpers
  const WheelGroup = ({ x = 0, partIdRim, partIdTyre }) => {
    const rimCol = getColor(partIdRim, '#222')
    const active = isActive(partIdRim) || isActive(partIdTyre)

    return (
      <group position={[x, 0, 0]}>
        {/* Tyre */}
        <mesh
          onClick={() => handlePartClick(partIdTyre)}
          castShadow
          onPointerOver={() => { setHoveredPart(partIdTyre); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
        >
          <torusGeometry args={[0.58, 0.09, 8, 32]} />
          <meshStandardMaterial color="#111" roughness={0.9} metalness={0.0}
            emissive={isActive(partIdTyre) ? '#00ff87' : '#000'} emissiveIntensity={isActive(partIdTyre) ? 0.3 : 0} />
        </mesh>
        {/* Rim */}
        <mesh
          onClick={() => handlePartClick(partIdRim)}
          castShadow
          onPointerOver={() => { setHoveredPart(partIdRim); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
        >
          <torusGeometry args={[0.56, 0.025, 6, 32]} />
          <meshStandardMaterial color={rimCol} metalness={0.85} roughness={0.2}
            emissive={active ? '#00d4ff' : '#000'} emissiveIntensity={active ? 0.3 : 0} />
        </mesh>
        {/* Spokes */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.28, Math.sin(angle) * 0.28, 0]}
              rotation={[0, 0, angle]}
              onClick={() => handlePartClick(partIdRim)}
            >
              <cylinderGeometry args={[0.004, 0.004, 0.56, 4]} />
              <meshStandardMaterial color={rimCol} metalness={0.9} roughness={0.1} />
            </mesh>
          )
        })}
        {/* Hub */}
        <mesh onClick={() => handlePartClick(partIdRim)}>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color={rimCol} metalness={0.9} roughness={0.15} />
        </mesh>
      </group>
    )
  }

  return (
    <group rotation={[0, -0.3, 0]}>
      {/* ── WHEELS ─────────────────────────────────────────────── */}
      {/* Front wheel at x=-0.95, rear at x=0.95 — wheels lie in XY plane */}
      <group rotation={[0, 0, 0]}>
        {/* Front */}
        <group position={[-0.95, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <WheelGroup x={0} partIdRim="front-wheel" partIdTyre="front-tyre" />
        </group>
        {/* Rear */}
        <group position={[0.95, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <WheelGroup x={0} partIdRim="rear-wheel" partIdTyre="rear-tyre" />
        </group>
      </group>

      {/* ── FRAME ──────────────────────────────────────────────── */}
      {/* Top tube: head tube to seat tube top */}
      <group
        onClick={() => handlePartClick('frame')}
        onPointerOver={() => { setHoveredPart('frame'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
      >
        <Tube start={new THREE.Vector3(-0.85, 0.85, 0)} end={new THREE.Vector3(0.25, 0.95, 0)}
          radius={0.035} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        {/* Down tube */}
        <Tube start={new THREE.Vector3(-0.85, 0.85, 0)} end={new THREE.Vector3(0.85, 0.15, 0)}
          radius={0.042} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        {/* Seat tube */}
        <Tube start={new THREE.Vector3(0.25, 0.95, 0)} end={new THREE.Vector3(0.85, 0.15, 0)}
          radius={0.035} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        {/* Chain stays */}
        <Tube start={new THREE.Vector3(0.85, 0.15, 0.06)} end={new THREE.Vector3(0.95, 0, 0.06)}
          radius={0.018} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        <Tube start={new THREE.Vector3(0.85, 0.15, -0.06)} end={new THREE.Vector3(0.95, 0, -0.06)}
          radius={0.018} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        {/* Seat stays */}
        <Tube start={new THREE.Vector3(0.25, 0.95, 0.04)} end={new THREE.Vector3(0.95, 0, 0.06)}
          radius={0.015} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        <Tube start={new THREE.Vector3(0.25, 0.95, -0.04)} end={new THREE.Vector3(0.95, 0, -0.06)}
          radius={0.015} color={frameColor} isActive={isActive('frame')} hovered={hoveredPart === 'frame'} />
        {/* BB shell */}
        <mesh position={[0.85, 0.15, 0]}
          onClick={() => handlePartClick('frame')}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.3}
            emissive={isActive('frame') ? '#00ff87' : '#000'} emissiveIntensity={isActive('frame') ? 0.3 : 0} />
        </mesh>
      </group>

      {/* ── FORK ───────────────────────────────────────────────── */}
      <group
        onClick={() => handlePartClick('fork')}
        onPointerOver={() => { setHoveredPart('fork'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
      >
        {/* Stanchions */}
        <Tube start={new THREE.Vector3(-0.85, 0.85, 0.04)} end={new THREE.Vector3(-0.95, 0, 0.04)}
          radius={0.022} color={forkColor} isActive={isActive('fork')} />
        <Tube start={new THREE.Vector3(-0.85, 0.85, -0.04)} end={new THREE.Vector3(-0.95, 0, -0.04)}
          radius={0.022} color={forkColor} isActive={isActive('fork')} />
        {/* Crown */}
        <mesh position={[-0.85, 0.5, 0]} onClick={() => handlePartClick('fork')}>
          <boxGeometry args={[0.04, 0.12, 0.18]} />
          <meshStandardMaterial color={forkColor} metalness={0.8} roughness={0.25}
            emissive={isActive('fork') ? '#00ff87' : '#000'} emissiveIntensity={isActive('fork') ? 0.3 : 0} />
        </mesh>
        {/* Lower legs */}
        <Tube start={new THREE.Vector3(-0.88, 0.5, 0.04)} end={new THREE.Vector3(-0.95, 0, 0.04)}
          radius={0.028} color="#444" isActive={isActive('fork')} />
        <Tube start={new THREE.Vector3(-0.88, 0.5, -0.04)} end={new THREE.Vector3(-0.95, 0, -0.04)}
          radius={0.028} color="#444" isActive={isActive('fork')} />
      </group>

      {/* ── HANDLEBARS & STEM ──────────────────────────────────── */}
      <group
        onClick={() => handlePartClick('handlebars')}
        onPointerOver={() => { setHoveredPart('handlebars'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
      >
        {/* Stem */}
        <Tube start={new THREE.Vector3(-0.85, 0.85, 0)} end={new THREE.Vector3(-0.68, 1.05, 0)}
          radius={0.025} color={handlebarColor} isActive={isActive('handlebars') || isActive('stem')} />
        {/* Bars */}
        <Tube start={new THREE.Vector3(-0.68, 1.05, -0.38)} end={new THREE.Vector3(-0.68, 1.05, 0.38)}
          radius={0.016} color={handlebarColor} isActive={isActive('handlebars')} />
        {/* Rise sections */}
        <Tube start={new THREE.Vector3(-0.68, 1.05, -0.28)} end={new THREE.Vector3(-0.72, 1.12, -0.38)}
          radius={0.016} color={handlebarColor} isActive={isActive('handlebars')} />
        <Tube start={new THREE.Vector3(-0.68, 1.05, 0.28)} end={new THREE.Vector3(-0.72, 1.12, 0.38)}
          radius={0.016} color={handlebarColor} isActive={isActive('handlebars')} />
      </group>

      {/* ── GRIPS ──────────────────────────────────────────────── */}
      {[[-0.72, 1.12, -0.38], [-0.72, 1.12, 0.38]].map(([x, y, z], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          rotation={[Math.PI / 2, 0, 0]}
          onClick={() => handlePartClick('grips')}
          onPointerOver={() => { setHoveredPart('grips'); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
          castShadow
        >
          <cylinderGeometry args={[0.022, 0.022, 0.1, 8]} />
          <meshStandardMaterial color={getColor('grips', '#333')} roughness={0.9} metalness={0}
            emissive={isActive('grips') ? '#00ff87' : '#000'} emissiveIntensity={isActive('grips') ? 0.4 : 0} />
        </mesh>
      ))}

      {/* ── SADDLE ─────────────────────────────────────────────── */}
      <group
        onClick={() => handlePartClick('saddle')}
        onPointerOver={() => { setHoveredPart('saddle'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
      >
        <mesh position={[0.22, 1.22, 0]} castShadow>
          <boxGeometry args={[0.26, 0.035, 0.1]} />
          <meshStandardMaterial color={saddleColor} roughness={0.8} metalness={0}
            emissive={isActive('saddle') ? '#00ff87' : '#000'} emissiveIntensity={isActive('saddle') ? 0.4 : 0} />
        </mesh>
        {/* Rails */}
        <Tube start={new THREE.Vector3(0.08, 1.18, 0.025)} end={new THREE.Vector3(0.36, 1.18, 0.025)}
          radius={0.006} color="#888" isActive={isActive('saddle')} />
        <Tube start={new THREE.Vector3(0.08, 1.18, -0.025)} end={new THREE.Vector3(0.36, 1.18, -0.025)}
          radius={0.006} color="#888" isActive={isActive('saddle')} />
      </group>

      {/* ── SEATPOST ───────────────────────────────────────────── */}
      <group
        onClick={() => handlePartClick('seatpost')}
        onPointerOver={() => { setHoveredPart('seatpost'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
      >
        <Tube start={new THREE.Vector3(0.25, 0.95, 0)} end={new THREE.Vector3(0.22, 1.18, 0)}
          radius={0.022} color={getColor('seatpost', '#333')} isActive={isActive('seatpost')} />
      </group>

      {/* ── CRANKSET & PEDALS ──────────────────────────────────── */}
      <group position={[0.85, 0.15, 0]}>
        {/* Chainring */}
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          onClick={() => handlePartClick('crankset')}
          onPointerOver={() => { setHoveredPart('crankset'); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
        >
          <torusGeometry args={[0.16, 0.012, 4, 30]} />
          <meshStandardMaterial color={getColor('crankset', '#555')} metalness={0.9} roughness={0.1}
            emissive={isActive('crankset') ? '#00ff87' : '#000'} emissiveIntensity={isActive('crankset') ? 0.3 : 0} />
        </mesh>
        {/* Cranks */}
        <Tube start={new THREE.Vector3(0, 0, 0.02)} end={new THREE.Vector3(0, -0.19, 0.02)}
          radius={0.018} color={getColor('crankset', '#555')} isActive={isActive('crankset')} />
        <Tube start={new THREE.Vector3(0, 0, -0.02)} end={new THREE.Vector3(0, 0.19, -0.02)}
          radius={0.018} color={getColor('crankset', '#555')} isActive={isActive('crankset')} />
        {/* Pedals */}
        {[
          [0, -0.19, 0.02],
          [0, 0.19, -0.02],
        ].map(([px, py, pz], i) => (
          <mesh
            key={i}
            position={[px, py, pz]}
            onClick={() => handlePartClick('pedals')}
            onPointerOver={() => { setHoveredPart('pedals'); document.body.style.cursor = 'pointer' }}
            onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
            castShadow
          >
            <boxGeometry args={[0.04, 0.12, 0.06]} />
            <meshStandardMaterial color={getColor('pedals', '#333')} metalness={0.7} roughness={0.4}
              emissive={isActive('pedals') ? '#00ff87' : '#000'} emissiveIntensity={isActive('pedals') ? 0.4 : 0} />
          </mesh>
        ))}
        {/* Cassette (rough ring on rear) */}
        <mesh
          position={[0, 0, -0.08]}
          rotation={[Math.PI / 2, 0, 0]}
          onClick={() => handlePartClick('cassette')}
          onPointerOver={() => { setHoveredPart('cassette'); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
        >
          <torusGeometry args={[0.07, 0.018, 4, 16]} />
          <meshStandardMaterial color={getColor('cassette', '#444')} metalness={0.8} roughness={0.3}
            emissive={isActive('cassette') ? '#00ff87' : '#000'} emissiveIntensity={isActive('cassette') ? 0.3 : 0} />
        </mesh>
      </group>

      {/* ── DERAILLEUR ─────────────────────────────────────────── */}
      <mesh
        position={[0.98, -0.05, -0.07]}
        onClick={() => handlePartClick('derailleur')}
        onPointerOver={() => { setHoveredPart('derailleur'); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
        castShadow
      >
        <boxGeometry args={[0.06, 0.08, 0.04]} />
        <meshStandardMaterial color={getColor('derailleur', '#222')} metalness={0.7} roughness={0.4}
          emissive={isActive('derailleur') ? '#00ff87' : '#000'} emissiveIntensity={isActive('derailleur') ? 0.4 : 0} />
      </mesh>

      {/* ── BRAKE LEVERS ───────────────────────────────────────── */}
      {[[-0.72, 1.1, -0.3], [-0.72, 1.1, 0.3]].map(([x, y, z], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          onClick={() => handlePartClick('brakes')}
          onPointerOver={() => { setHoveredPart('brakes'); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHoveredPart(null); document.body.style.cursor = 'auto' }}
          castShadow
        >
          <boxGeometry args={[0.04, 0.09, 0.025]} />
          <meshStandardMaterial color={getColor('brakes', '#111')} metalness={0.8} roughness={0.2}
            emissive={isActive('brakes') ? '#00ff87' : '#000'} emissiveIntensity={isActive('brakes') ? 0.4 : 0} />
        </mesh>
      ))}

      {/* Active part label */}
      {activePart && (
        <Html position={[0, 1.6, 0]} center>
          <div
            className="text-xs font-mono px-3 py-1.5 rounded-full whitespace-nowrap pointer-events-none"
            style={{
              background: 'rgba(0,0,0,0.8)',
              border: '1px solid rgba(0,255,135,0.5)',
              color: 'var(--neon-green)',
              backdropFilter: 'blur(8px)',
            }}
          >
            {activePart.icon} {activePart.label}
          </div>
        </Html>
      )}
    </group>
  )
}
