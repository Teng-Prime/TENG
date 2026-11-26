'use client';

import React, { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { usePerformanceTier } from '@/hooks/usePerformanceTier';

export type AvatarVariant = 'hero' | 'about' | 'skills' | 'projects' | 'contact';

export interface AvatarSceneProps {
  variant?: AvatarVariant;
  className?: string;
  mouseX?: number;
  mouseY?: number;
  scrollReactive?: boolean;
  accentOverride?: string;
}

interface VariantConfig {
  cameraPos: [number, number, number];
  fov: number;
  autoRotateSpeed: number;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  light1Intensity: number;
  light2Intensity: number;
  ringSpeedScale: number;
}

const VARIANT_CONFIGS: Record<AvatarVariant, VariantConfig> = {
  hero: {
    cameraPos: [0, 0.25, 4.4],
    fov: 42,
    autoRotateSpeed: 1.05,
    primaryColor: '#1677FF',
    secondaryColor: '#00D9FF',
    tertiaryColor: '#855CFF',
    light1Intensity: 2.1,
    light2Intensity: 1.1,
    ringSpeedScale: 1,
  },
  about: {
    cameraPos: [0, 0.35, 3.85],
    fov: 40,
    autoRotateSpeed: 0.48,
    primaryColor: '#1677FF',
    secondaryColor: '#00D9FF',
    tertiaryColor: '#855CFF',
    light1Intensity: 2.0,
    light2Intensity: 1.15,
    ringSpeedScale: 0.72,
  },
  skills: {
    cameraPos: [0, 0.52, 3.15],
    fov: 38,
    autoRotateSpeed: 1.3,
    primaryColor: '#00D9FF',
    secondaryColor: '#855CFF',
    tertiaryColor: '#1677FF',
    light1Intensity: 2.0,
    light2Intensity: 1.4,
    ringSpeedScale: 1.2,
  },
  projects: {
    cameraPos: [0, 0.28, 4.1],
    fov: 42,
    autoRotateSpeed: 0.85,
    primaryColor: '#00D9FF',
    secondaryColor: '#1677FF',
    tertiaryColor: '#855CFF',
    light1Intensity: 2.1,
    light2Intensity: 1.3,
    ringSpeedScale: 1.1,
  },
  contact: {
    cameraPos: [0, 0.32, 3.95],
    fov: 40,
    autoRotateSpeed: 0.72,
    primaryColor: '#1677FF',
    secondaryColor: '#00D9FF',
    tertiaryColor: '#00D9FF',
    light1Intensity: 2.0,
    light2Intensity: 1.4,
    ringSpeedScale: 0.95,
  },
};

/* ─── WebGL / Offscreen Fallback (CSS-only glowing orb) ───────────────────── */
function CssFallbackOrb({
  variant = 'hero',
  reducedMotion = false,
  accentOverride,
}: {
  variant?: AvatarVariant;
  reducedMotion?: boolean;
  accentOverride?: string;
}) {
  const baseCfg = VARIANT_CONFIGS[variant];
  const primary = accentOverride || baseCfg.primaryColor;
  const secondary = baseCfg.secondaryColor;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none"
      aria-label="Digital Avatar Hologram"
    >
      <div className="relative w-3/4 h-3/4 max-w-[16rem] max-h-[16rem] aspect-square flex items-center justify-center">
        {/* Outer rotating ring */}
        <div
          className="absolute inset-0 rounded-full border border-dashed"
          style={{
            borderColor: `${primary}66`,
            animation: reducedMotion ? 'none' : 'avatarOrbSpin 14s linear infinite',
          }}
        />
        {/* Inner counter-rotating ring */}
        <div
          className="absolute inset-4 rounded-full border"
          style={{
            borderColor: `${secondary}59`,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            animation: reducedMotion ? 'none' : 'avatarOrbSpin 8s linear infinite reverse',
          }}
        />
        {/* Ambient radial glow */}
        <div
          className="absolute inset-6 rounded-full blur-xl opacity-75"
          style={{
            background: `radial-gradient(circle, ${primary}a6 0%, ${secondary}4d 45%, transparent 75%)`,
          }}
        />
        {/* Core sphere */}
        <div
          className="relative w-1/2 h-1/2 rounded-full border flex items-center justify-center overflow-hidden"
          style={{
            borderColor: `${secondary}66`,
            background: `radial-gradient(circle at 35% 30%, ${primary} 0%, #0d2247 45%, #080D18 85%)`,
            boxShadow: `0 0 40px ${primary}8c, inset 0 0 24px ${secondary}73`,
            animation: reducedMotion ? 'none' : 'avatarOrbPulse 3.5s ease-in-out infinite',
          }}
        >
          {/* Visor stripe */}
          <div
            className="w-3/4 h-2 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${secondary}, ${primary}, ${secondary}, transparent)`,
              boxShadow: `0 0 18px ${primary}`,
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes avatarOrbSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes avatarOrbPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
      `}</style>
    </div>
  );
}

/* ─── WebGL Error Boundary ────────────────────────────────────────────────── */
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully handled by rendering the CSS orb fallback
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/* ─── Deterministic Seeded RNG ────────────────────────────────────────────── */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* ─── Particle Aura Component ─────────────────────────────────────────────── */
function ParticleAura({
  primaryColor,
  secondaryColor,
  particleScale,
}: {
  primaryColor: string;
  secondaryColor: string;
  particleScale: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const particleCount = useMemo(
    () => Math.max(0, Math.round(180 * particleScale)),
    [particleScale]
  );

  const particleGeometry = useMemo(() => {
    const count = particleCount;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const rand = createSeededRandom(4242);

    const primary = new THREE.Color(primaryColor);
    const secondary = new THREE.Color(secondaryColor);

    for (let i = 0; i < count; i++) {
      const radius = 1.45 + rand() * 1.15;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.95 + 0.1;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const mixFactor = rand();
      const color = primary.clone().lerp(secondary, mixFactor);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  }, [primaryColor, secondaryColor, particleCount]);

  const particleMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.04,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
    };
  }, [particleGeometry]);

  useEffect(() => {
    return () => {
      particleMaterial.dispose();
    };
  }, [particleMaterial]);

  useFrame(({ clock }, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.16;
      pointsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.4) * 0.08;
    }
  });

  if (particleCount === 0) return null;

  return <points ref={pointsRef} geometry={particleGeometry} material={particleMaterial} />;
}

/* ─── Orbiting Geometric 3D Shards (Octahedrons / Icosahedrons) ────────────── */
interface ShardSpec {
  id: number;
  isIcosahedron: boolean;
  orbitRadius: number;
  orbitSpeed: number;
  phaseOffset: number;
  heightOffset: number;
  bobAmplitude: number;
  tilt: number;
  scale: number;
  useSecondary: boolean;
}

function OrbitingShards({
  primaryColor,
  secondaryColor,
}: {
  primaryColor: string;
  secondaryColor: string;
}) {
  const shardRefs = useRef<(THREE.Mesh | null)[]>([]);

  const specs = useMemo<ShardSpec[]>(() => {
    const rand = createSeededRandom(7788);
    return Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      isIcosahedron: i % 2 === 1,
      orbitRadius: 1.28 + rand() * 0.62,
      orbitSpeed: (0.14 + rand() * 0.12) * (i % 2 === 0 ? 1 : -1),
      phaseOffset: (i / 8) * Math.PI * 2 + rand() * 0.4,
      heightOffset: -0.45 + rand() * 1.65,
      bobAmplitude: 0.08 + rand() * 0.09,
      tilt: (rand() - 0.5) * 0.45,
      scale: 0.048 + rand() * 0.036,
      useSecondary: i % 3 === 0,
    }));
  }, []);

  const geometries = useMemo(() => {
    const octa = new THREE.OctahedronGeometry(1, 0);
    const icosa = new THREE.IcosahedronGeometry(1, 0);
    return { octa, icosa };
  }, []);

  const materials = useMemo(() => {
    const primaryMat = new THREE.MeshStandardMaterial({
      color: '#14192d',
      emissive: primaryColor,
      emissiveIntensity: 0.75,
      metalness: 0.88,
      roughness: 0.16,
    });
    const secondaryMat = new THREE.MeshStandardMaterial({
      color: '#14192d',
      emissive: secondaryColor,
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.14,
    });
    return { primaryMat, secondaryMat };
  }, [primaryColor, secondaryColor]);

  useEffect(() => {
    return () => {
      geometries.octa.dispose();
      geometries.icosa.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materials.primaryMat.dispose();
      materials.secondaryMat.dispose();
    };
  }, [materials]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < specs.length; i++) {
      const mesh = shardRefs.current[i];
      if (!mesh) continue;
      const spec = specs[i];
      const angle = spec.phaseOffset + t * spec.orbitSpeed;
      const x = Math.cos(angle) * spec.orbitRadius;
      const z = Math.sin(angle) * spec.orbitRadius;
      const y =
        spec.heightOffset +
        Math.sin(t * 1.3 + spec.phaseOffset) * spec.bobAmplitude +
        Math.sin(angle) * spec.tilt;

      mesh.position.set(x, y, z);
      mesh.rotation.x += delta * 0.65;
      mesh.rotation.y += delta * 0.85;
    }
  });

  return (
    <group>
      {specs.map((spec, idx) => (
        <mesh
          key={spec.id}
          ref={(el) => {
            shardRefs.current[idx] = el;
          }}
          geometry={spec.isIcosahedron ? geometries.icosa : geometries.octa}
          material={spec.useSecondary ? materials.secondaryMat : materials.primaryMat}
          scale={spec.scale}
        />
      ))}
    </group>
  );
}

/* ─── Rotating Holographic Rings ──────────────────────────────────────────── */
function HolographicRings({ config }: { config: VariantConfig }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  const ringGeometries = useMemo(
    () => ({
      g1: new THREE.TorusGeometry(1.55, 0.015, 8, 64),
      g2: new THREE.TorusGeometry(1.85, 0.012, 8, 64),
      g3: new THREE.TorusGeometry(2.12, 0.01, 6, 48),
    }),
    []
  );

  const ringMaterials = useMemo(
    () => ({
      m1: new THREE.MeshBasicMaterial({
        color: config.primaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      }),
      m2: new THREE.MeshBasicMaterial({
        color: config.secondaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.3,
      }),
      m3: new THREE.MeshBasicMaterial({
        color: config.tertiaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      }),
    }),
    [config.primaryColor, config.secondaryColor, config.tertiaryColor]
  );

  useEffect(() => {
    return () => {
      ringGeometries.g1.dispose();
      ringGeometries.g2.dispose();
      ringGeometries.g3.dispose();
    };
  }, [ringGeometries]);

  useEffect(() => {
    return () => {
      ringMaterials.m1.dispose();
      ringMaterials.m2.dispose();
      ringMaterials.m3.dispose();
    };
  }, [ringMaterials]);

  useFrame(({ clock }, delta) => {
    const s = config.ringSpeedScale;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.4) * 0.03;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.38 * s;
      ring1Ref.current.rotation.x += delta * 0.1 * s;
      ring1Ref.current.scale.setScalar(pulse);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.28 * s;
      ring2Ref.current.rotation.y += delta * 0.22 * s;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y -= delta * 0.32 * s;
      ring3Ref.current.rotation.x -= delta * 0.13 * s;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      <mesh
        ref={ring1Ref}
        rotation={[Math.PI / 2.4, 0.25, 0]}
        geometry={ringGeometries.g1}
        material={ringMaterials.m1}
      />
      <mesh
        ref={ring2Ref}
        rotation={[-Math.PI / 3, -0.4, 0.2]}
        geometry={ringGeometries.g2}
        material={ringMaterials.m2}
      />
      <mesh
        ref={ring3Ref}
        rotation={[Math.PI / 5, 0.6, -0.3]}
        geometry={ringGeometries.g3}
        material={ringMaterials.m3}
      />
    </group>
  );
}

/* ─── Procedural Humanoid Avatar ──────────────────────────────────────────── */
function HumanoidAvatar({
  mouseRef,
  scrollFactorRef,
  config,
  particleScale,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollFactorRef: React.MutableRefObject<number>;
  config: VariantConfig;
  particleScale: number;
}) {
  const postureRef = useRef<THREE.Group>(null);
  const breathingRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const visorScanRef = useRef<THREE.Mesh>(null);
  const visorGlowMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const scanBarMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Memoized materials (explicitly disposed on unmount or color change)
  const materials = useMemo(() => {
    const titanium = new THREE.MeshStandardMaterial({
      color: '#1a1a2e',
      roughness: 0.1,
      metalness: 0.9,
    });
    const armorTrimDark = new THREE.MeshStandardMaterial({
      color: '#111528',
      roughness: 0.16,
      metalness: 0.92,
    });
    const visor = new THREE.MeshStandardMaterial({
      color: config.primaryColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.9,
      transparent: true,
      opacity: 0.86,
      roughness: 0.05,
      metalness: 0.22,
      side: THREE.DoubleSide,
    });
    const opticalCore = new THREE.MeshStandardMaterial({
      color: config.secondaryColor,
      emissive: config.secondaryColor,
      emissiveIntensity: 2.3,
      transparent: true,
      opacity: 0.92,
    });
    const scanPulse = new THREE.MeshStandardMaterial({
      color: '#F5F7FF',
      emissive: config.secondaryColor,
      emissiveIntensity: 3.1,
      transparent: true,
      opacity: 0.85,
    });
    const trimPrimary = new THREE.MeshStandardMaterial({
      color: config.primaryColor,
      emissive: config.primaryColor,
      emissiveIntensity: 1.7,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.9,
    });
    const trimSecondary = new THREE.MeshStandardMaterial({
      color: config.secondaryColor,
      emissive: config.secondaryColor,
      emissiveIntensity: 1.95,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.9,
    });
    const haloArc = new THREE.MeshStandardMaterial({
      color: config.secondaryColor,
      emissive: config.primaryColor,
      emissiveIntensity: 2.1,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
      metalness: 0.3,
    });

    return {
      titanium,
      armorTrimDark,
      visor,
      opticalCore,
      scanPulse,
      trimPrimary,
      trimSecondary,
      haloArc,
    };
  }, [config.primaryColor, config.secondaryColor]);

  visorGlowMatRef.current = materials.visor;
  scanBarMatRef.current = materials.scanPulse;

  // Memoized procedural geometries (explicitly disposed on unmount)
  const geometries = useMemo(() => {
    const head = new THREE.SphereGeometry(0.45, 36, 36);
    const visor = new THREE.CylinderGeometry(
      0.46,
      0.46,
      0.135,
      36,
      1,
      true,
      -Math.PI * 0.33,
      Math.PI * 0.66
    );
    const opticalCore = new THREE.BoxGeometry(0.38, 0.022, 0.04);
    const visorScan = new THREE.BoxGeometry(0.05, 0.125, 0.055);
    const earNode = new THREE.CylinderGeometry(0.08, 0.08, 0.08, 20);
    const earRing = new THREE.TorusGeometry(0.068, 0.01, 8, 24);
    const neck = new THREE.CylinderGeometry(0.14, 0.19, 0.28, 24);
    const sternum = new THREE.BoxGeometry(0.56, 0.18, 0.08);
    const emblem = new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24);
    const emblemRing = new THREE.TorusGeometry(0.115, 0.012, 8, 28);
    const shoulder = new THREE.SphereGeometry(0.24, 24, 24);
    const arm = new THREE.CylinderGeometry(0.15, 0.12, 0.92, 24);
    const waist = new THREE.CylinderGeometry(0.42, 0.34, 0.28, 24);

    // Articulated collar & shoulder pauldrons
    const collarWing = new THREE.BoxGeometry(0.14, 0.2, 0.34);
    const collarTrim = new THREE.BoxGeometry(0.025, 0.18, 0.345);
    const pauldronCap = new THREE.BoxGeometry(0.38, 0.12, 0.42);
    const pauldronTrim = new THREE.BoxGeometry(0.39, 0.024, 0.43);

    // Segmented holographic crown / halo arc segments
    const haloCenterArc = new THREE.TorusGeometry(0.68, 0.016, 10, 40, Math.PI * 0.44);
    const haloSideArc = new THREE.TorusGeometry(0.68, 0.012, 10, 28, Math.PI * 0.24);
    const haloNode = new THREE.OctahedronGeometry(0.036, 0);

    return {
      head,
      visor,
      opticalCore,
      visorScan,
      earNode,
      earRing,
      neck,
      sternum,
      emblem,
      emblemRing,
      shoulder,
      arm,
      waist,
      collarWing,
      collarTrim,
      pauldronCap,
      pauldronTrim,
      haloCenterArc,
      haloSideArc,
      haloNode,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scrollBias = scrollFactorRef.current;

    // Idle breathing: subtle y-axis scale pulse
    if (breathingRef.current) {
      const breath = 1 + Math.sin(t * 2.0) * 0.018;
      breathingRef.current.scale.y = breath;
    }

    // Subtle scroll-reactive posture tilt + pointer counterbalance
    if (postureRef.current) {
      const targetPostureX = THREE.MathUtils.clamp(scrollBias * 0.14, -0.16, 0.16);
      const targetPostureZ = THREE.MathUtils.clamp(-mouseRef.current.x * 0.045, -0.06, 0.06);
      postureRef.current.rotation.x = THREE.MathUtils.lerp(
        postureRef.current.rotation.x,
        targetPostureX,
        0.06
      );
      postureRef.current.rotation.z = THREE.MathUtils.lerp(
        postureRef.current.rotation.z,
        targetPostureZ,
        0.06
      );
    }

    // Mouse gaze: head rotates subtly to follow pointer
    if (headRef.current) {
      const targetRotY = THREE.MathUtils.clamp(mouseRef.current.x * 0.38, -0.45, 0.45);
      const targetRotX = THREE.MathUtils.clamp(
        mouseRef.current.y * 0.22 - scrollBias * 0.06,
        -0.28,
        0.28
      );

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetRotY,
        0.08
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetRotX,
        0.08
      );
    }

    // Segmented holographic crown floating oscillation
    if (crownRef.current) {
      crownRef.current.position.y = 0.46 + Math.sin(t * 1.8) * 0.032;
      crownRef.current.rotation.z = Math.sin(t * 0.9) * 0.06;
    }

    // Dynamic visor inner scan pulse
    if (visorScanRef.current) {
      const sweep = Math.sin(t * 2.1);
      visorScanRef.current.position.x = sweep * 0.22;
      visorScanRef.current.position.z = 0.44 - Math.abs(sweep) * 0.045;
    }
    if (visorGlowMatRef.current) {
      visorGlowMatRef.current.emissiveIntensity = 1.85 + Math.sin(t * 3.0) * 0.35;
    }
    if (scanBarMatRef.current) {
      scanBarMatRef.current.opacity = 0.55 + (Math.cos(t * 4.2) * 0.5 + 0.5) * 0.4;
    }
  });

  return (
    <Float speed={2.0} rotationIntensity={0.18} floatIntensity={0.5}>
      <group ref={postureRef} position={[0, -0.15, 0]}>
        <group ref={breathingRef}>
          {/* ── Head & Visor ── */}
          <group ref={headRef} position={[0, 1.05, 0]}>
            <mesh castShadow receiveShadow geometry={geometries.head} material={materials.titanium} />

            {/* Electric blue emissive visor strip */}
            <mesh position={[0, 0.04, 0.03]} geometry={geometries.visor} material={materials.visor} />

            {/* Glowing optical core strip */}
            <mesh
              position={[0, 0.04, 0.43]}
              geometry={geometries.opticalCore}
              material={materials.opticalCore}
            />

            {/* Dynamic visor inner scan pulse */}
            <mesh
              ref={visorScanRef}
              position={[0, 0.04, 0.44]}
              geometry={geometries.visorScan}
              material={materials.scanPulse}
            />

            {/* Side cyber ear-nodes + emissive rings */}
            <mesh
              position={[-0.45, 0.02, 0]}
              rotation={[0, 0, Math.PI / 2]}
              geometry={geometries.earNode}
              material={materials.titanium}
            />
            <mesh
              position={[-0.49, 0.02, 0]}
              rotation={[0, Math.PI / 2, 0]}
              geometry={geometries.earRing}
              material={materials.trimSecondary}
            />
            <mesh
              position={[0.45, 0.02, 0]}
              rotation={[0, 0, Math.PI / 2]}
              geometry={geometries.earNode}
              material={materials.titanium}
            />
            <mesh
              position={[0.49, 0.02, 0]}
              rotation={[0, Math.PI / 2, 0]}
              geometry={geometries.earRing}
              material={materials.trimSecondary}
            />

            {/* Segmented holographic crown / halo arc above & behind head */}
            <group ref={crownRef} position={[0, 0.46, -0.12]} rotation={[-0.48, 0, 0]}>
              <mesh
                rotation={[0, 0, Math.PI * 0.28]}
                geometry={geometries.haloCenterArc}
                material={materials.haloArc}
              />
              <mesh
                rotation={[0, 0, Math.PI * 0.84]}
                geometry={geometries.haloSideArc}
                material={materials.trimPrimary}
              />
              <mesh
                rotation={[0, 0, -Math.PI * 0.08]}
                geometry={geometries.haloSideArc}
                material={materials.trimPrimary}
              />
              <mesh
                position={[-0.58, 0.34, 0]}
                geometry={geometries.haloNode}
                material={materials.trimSecondary}
              />
              <mesh
                position={[0.58, 0.34, 0]}
                geometry={geometries.haloNode}
                material={materials.trimSecondary}
              />
            </group>
          </group>

          {/* ── Neck & Articulated Collar ── */}
          <mesh position={[0, 0.56, 0]} geometry={geometries.neck} material={materials.titanium} />

          {/* Left & Right Articulated Cyber Collar Wings */}
          <group position={[-0.25, 0.52, -0.02]} rotation={[0.14, 0.16, 0.38]}>
            <mesh geometry={geometries.collarWing} material={materials.armorTrimDark} />
            <mesh position={[0.06, 0.02, 0]} geometry={geometries.collarTrim} material={materials.trimSecondary} />
          </group>
          <group position={[0.25, 0.52, -0.02]} rotation={[0.14, -0.16, -0.38]}>
            <mesh geometry={geometries.collarWing} material={materials.armorTrimDark} />
            <mesh position={[-0.06, 0.02, 0]} geometry={geometries.collarTrim} material={materials.trimSecondary} />
          </group>

          {/* ── Body / Torso (Beveled dark titanium) ── */}
          <RoundedBox
            args={[1.04, 1.18, 0.56]}
            radius={0.11}
            smoothness={4}
            position={[0, -0.05, 0]}
            material={materials.titanium}
          />

          {/* Chest collar / sternum armor detail */}
          <mesh position={[0, 0.25, 0.27]} geometry={geometries.sternum} material={materials.armorTrimDark} />

          {/* Core chest energy emblem + outer trim ring */}
          <mesh
            position={[0, 0.06, 0.29]}
            rotation={[Math.PI / 2, 0, 0]}
            geometry={geometries.emblem}
            material={materials.opticalCore}
          />
          <mesh
            position={[0, 0.06, 0.295]}
            geometry={geometries.emblemRing}
            material={materials.trimPrimary}
          />

          {/* ── Shoulders + Articulated Armor Pauldrons ── */}
          <mesh position={[-0.67, 0.36, 0]} geometry={geometries.shoulder} material={materials.titanium} />
          <group position={[-0.73, 0.45, 0]} rotation={[0.05, 0, 0.42]}>
            <mesh geometry={geometries.pauldronCap} material={materials.armorTrimDark} />
            <mesh position={[0, 0.055, 0]} geometry={geometries.pauldronTrim} material={materials.trimSecondary} />
          </group>

          <mesh position={[0.67, 0.36, 0]} geometry={geometries.shoulder} material={materials.titanium} />
          <group position={[0.73, 0.45, 0]} rotation={[0.05, 0, -0.42]}>
            <mesh geometry={geometries.pauldronCap} material={materials.armorTrimDark} />
            <mesh position={[0, 0.055, 0]} geometry={geometries.pauldronTrim} material={materials.trimSecondary} />
          </group>

          {/* ── Arms (lower body implied/cropped) ── */}
          <mesh
            position={[-0.75, -0.14, 0.03]}
            rotation={[0, 0, -0.1]}
            geometry={geometries.arm}
            material={materials.titanium}
          />
          <mesh
            position={[0.75, -0.14, 0.03]}
            rotation={[0, 0, 0.1]}
            geometry={geometries.arm}
            material={materials.titanium}
          />

          {/* Lower cropped waist taper */}
          <mesh position={[0, -0.72, 0]} geometry={geometries.waist} material={materials.titanium} />
        </group>

        {/* Surrounding aura, rings, and orbiting geometric shards */}
        <ParticleAura
          primaryColor={config.primaryColor}
          secondaryColor={config.secondaryColor}
          particleScale={particleScale}
        />
        <HolographicRings config={config} />
        <OrbitingShards
          primaryColor={config.primaryColor}
          secondaryColor={config.secondaryColor}
        />
      </group>
    </Float>
  );
}

/* ─── Scroll-Reactive Camera, Regal Orbit & Dynamic Rim Lighting Rig ──────── */
function SceneRig({
  containerRef,
  mouseRef,
  config,
  scrollReactive,
  particleScale,
}: {
  containerRef: React.RefObject<HTMLDivElement>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  config: VariantConfig;
  scrollReactive: boolean;
  particleScale: number;
}) {
  const keyLightRef = useRef<THREE.PointLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const mouseRimLightRef = useRef<THREE.PointLight>(null);

  const yawRef = useRef(0);
  const smoothedScrollRef = useRef(0);
  const scrollFactorRef = useRef(0);
  const baseDistance = useMemo(
    () => Math.hypot(config.cameraPos[0], config.cameraPos[2]),
    [config.cameraPos]
  );

  useFrame(({ camera }, delta) => {
    // 1. Regal slow azimuth orbit (matches OrbitControls speed without fighting camera updates)
    const clampedDelta = Math.min(delta, 0.05);
    yawRef.current += clampedDelta * config.autoRotateSpeed * 0.11;

    // 2. Scroll progress computation (zero React state re-renders)
    let targetScroll = 0;
    if (scrollReactive && typeof window !== 'undefined') {
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = Math.max(window.innerHeight, 1);
        // 0 when centered in viewport, negative above, positive as user scrolls downward
        const centerOffset = (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh;
        targetScroll = THREE.MathUtils.clamp(centerOffset, -1, 1);
      } else {
        targetScroll = THREE.MathUtils.clamp(window.scrollY / 900, 0, 1);
      }
    }

    smoothedScrollRef.current = THREE.MathUtils.lerp(
      smoothedScrollRef.current,
      targetScroll,
      0.06
    );
    scrollFactorRef.current = smoothedScrollRef.current;

    // 3. Smoothly adjust camera distance & angle along orbit
    const dist = baseDistance - smoothedScrollRef.current * 0.42;
    const camY = config.cameraPos[1] + smoothedScrollRef.current * 0.24;
    const camX = Math.sin(yawRef.current) * dist;
    const camZ = Math.cos(yawRef.current) * dist;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, smoothedScrollRef.current * 0.08, 0);

    // 4. Mouse-tracking dynamic rim pointLight chasing pointer coordinates
    if (mouseRimLightRef.current) {
      const targetRimX = mouseRef.current.x * 3.8;
      const targetRimY = -mouseRef.current.y * 2.5 + 0.4;
      mouseRimLightRef.current.position.x = THREE.MathUtils.lerp(
        mouseRimLightRef.current.position.x,
        targetRimX,
        0.09
      );
      mouseRimLightRef.current.position.y = THREE.MathUtils.lerp(
        mouseRimLightRef.current.position.y,
        targetRimY,
        0.09
      );
      const pointerEnergy = Math.min(
        1,
        Math.hypot(mouseRef.current.x, mouseRef.current.y) * 0.85
      );
      mouseRimLightRef.current.intensity = THREE.MathUtils.lerp(
        mouseRimLightRef.current.intensity,
        1.15 + pointerEnergy * 1.1,
        0.08
      );
    }

    // 5. Scroll-reactive rim light balance between primary and secondary accents
    if (keyLightRef.current && fillLightRef.current) {
      const balance = smoothedScrollRef.current * 0.45;
      keyLightRef.current.intensity = config.light1Intensity * (1 - balance * 0.35);
      fillLightRef.current.intensity = config.light2Intensity * (1 + balance * 0.55);
    }
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight
        ref={keyLightRef}
        position={[-3, 2, 3]}
        color={config.primaryColor}
        intensity={config.light1Intensity}
        decay={0}
      />
      <pointLight
        ref={fillLightRef}
        position={[3, 1, 2]}
        color={config.secondaryColor}
        intensity={config.light2Intensity}
        decay={0}
      />
      <pointLight
        ref={mouseRimLightRef}
        position={[0, 0.4, 2.6]}
        color={config.secondaryColor}
        intensity={1.35}
        decay={0}
      />

      {/* Procedural Environment Reflections (zero external network fetches) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color={config.primaryColor}
          position={[-4, 3, 4]}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color={config.secondaryColor}
          position={[4, 2, 3]}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color={config.tertiaryColor}
          position={[0, 5, -2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#F5F7FF"
          position={[0, -4, 3]}
          scale={[10, 3, 1]}
        />
      </Environment>

      <HumanoidAvatar
        mouseRef={mouseRef}
        scrollFactorRef={scrollFactorRef}
        config={config}
        particleScale={particleScale}
      />
    </>
  );
}

/* ─── Main Scene Wrapper ──────────────────────────────────────────────────── */
export default function AvatarScene({
  variant = 'hero',
  className = '',
  mouseX = 0,
  mouseY = 0,
  scrollReactive,
  accentOverride,
}: AvatarSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: mouseX, y: mouseY });

  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isInView, setIsInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const { tier, reducedMotion: tierReducedMotion, particleScale } = usePerformanceTier();

  const config = useMemo<VariantConfig>(() => {
    const base = VARIANT_CONFIGS[variant] ?? VARIANT_CONFIGS.hero;
    if (!accentOverride) return base;
    return {
      ...base,
      primaryColor: accentOverride,
    };
  }, [variant, accentOverride]);

  const isScrollReactive =
    scrollReactive ?? (variant === 'hero' || variant === 'about' || variant === 'contact');

  const hasPropMouseRef = useRef(mouseX !== 0 || mouseY !== 0);

  useEffect(() => {
    if (mouseX !== 0 || mouseY !== 0) {
      hasPropMouseRef.current = true;
    }
    mouseRef.current.x = mouseX;
    mouseRef.current.y = mouseY;
  }, [mouseX, mouseY]);

  // Zero-rerender pointer tracking fallback when parent omits mouseX/mouseY state
  useEffect(() => {
    if (!isInView || prefersReducedMotion || tierReducedMotion) return;
    if (typeof window === 'undefined') return;

    const handleMove = (e: MouseEvent) => {
      if (hasPropMouseRef.current) return;
      mouseRef.current.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouseRef.current.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [isInView, prefersReducedMotion, tierReducedMotion]);

  // Detect WebGL capability
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglAvailable(false);
      }
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);

    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Viewport IntersectionObserver: mount Canvas only within 250px of viewport to respect WebGL context limits
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInView(entry.isIntersecting);
        });
      },
      { rootMargin: '250px 0px 250px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const effectiveReducedMotion = prefersReducedMotion || tierReducedMotion;
  const shouldRenderCanvas = webglAvailable && isInView && !effectiveReducedMotion;
  const dpr: [number, number] = tier === 'high' ? [1, 2] : [1, 1.5];

  return (
    <div ref={containerRef} className={`w-full h-full relative ${className}`}>
      {shouldRenderCanvas ? (
        <WebGLErrorBoundary
          fallback={
            <CssFallbackOrb
              variant={variant}
              reducedMotion={effectiveReducedMotion}
              accentOverride={accentOverride}
            />
          }
        >
          <Canvas
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            camera={{ position: config.cameraPos, fov: config.fov }}
            dpr={dpr}
            style={{ background: 'transparent' }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              gl.domElement.addEventListener(
                'webglcontextlost',
                (e) => {
                  e.preventDefault();
                  setWebglAvailable(false);
                },
                { once: true }
              );
            }}
          >
            <SceneRig
              containerRef={containerRef}
              mouseRef={mouseRef}
              config={config}
              scrollReactive={isScrollReactive}
              particleScale={particleScale}
            />
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        <CssFallbackOrb
          variant={variant}
          reducedMotion={effectiveReducedMotion}
          accentOverride={accentOverride}
        />
      )}
    </div>
  );
}
