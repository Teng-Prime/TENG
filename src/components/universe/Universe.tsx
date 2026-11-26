"use client";

import { useRef, useEffect, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string;
  layer: number;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface GeometricObject3D {
  cxRatio: number;
  cyRatio: number;
  size: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  floatPhase: number;
  floatSpeed: number;
  color: string;
  layer: number;
  kind: "cube" | "octahedron" | "icosahedron";
}

interface EnergyWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  speed: number;
}

const CUBE_VERTICES: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

const OCTA_VERTICES: Vec3[] = [
  { x: 0, y: -1.35, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: -1 },
  { x: 0, y: 1.35, z: 0 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
];

const PHI = (1 + Math.sqrt(5)) / 2;
const ICOSA_NORM = Math.hypot(1, PHI);
const ICOSA_VERTICES: Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => ({
  x: (x / ICOSA_NORM) * 1.32,
  y: (y / ICOSA_NORM) * 1.32,
  z: (z / ICOSA_NORM) * 1.32,
}));

const ICOSA_EDGES: [number, number][] = [
  [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
  [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
  [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
  [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
  [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
  [9, 5], [4, 11], [2, 10], [6, 7], [8, 1],
];

const PARTICLE_COLORS = ["#1677FF", "#00D9FF", "#855CFF", "#F5F7FF"];
const WAVE_COLORS = ["#00D9FF", "#1677FF", "#855CFF"];

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = p.x * cosY + z1 * sinY;
  const z2 = -p.x * sinY + z1 * cosY;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return { x: x3, y: y3, z: z2 };
}

function createParticle(width: number, height: number): Particle {
  return {
    x: Math.random() * (width || 1200),
    y: Math.random() * (height || 800),
    size: Math.random() * 2.2 + 0.6,
    speedX: (Math.random() - 0.5) * 0.35,
    speedY: (Math.random() - 0.5) * 0.35,
    opacity: Math.random() * 0.55 + 0.15,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    layer: Math.floor(Math.random() * 3) + 1,
  };
}

interface UniverseCanvasProps {
  sectionRef: React.RefObject<HTMLElement>;
  particleScale: number;
  reducedMotion: boolean;
  onEmitWaveSound: () => void;
}

function UniverseCanvas({
  sectionRef,
  particleScale,
  reducedMotion,
  onEmitWaveSound,
}: UniverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetCountRef = useRef<number>(
    reducedMotion ? 0 : Math.max(0, Math.round(220 * particleScale))
  );
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const soundCallbackRef = useRef<() => void>(onEmitWaveSound);
  const syncLoopStateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    targetCountRef.current = reducedMotion
      ? 0
      : Math.max(0, Math.round(220 * particleScale));
  }, [particleScale, reducedMotion]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    syncLoopStateRef.current?.();
  }, [reducedMotion]);

  useEffect(() => {
    soundCallbackRef.current = onEmitWaveSound;
  }, [onEmitWaveSound]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Synchronously honor OS reduced-motion before scheduling any animation frame
    if (typeof window !== "undefined" && window.matchMedia) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        reducedMotionRef.current = true;
      }
    }

    const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isIntersecting = false;
    let isPageVisible = typeof document !== "undefined" ? !document.hidden : true;
    let timePhase = 0;
    let waveCounter = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Adaptive particle pool scaled by performance tier (220 high / 110 medium / 55 low)
    const particles: Particle[] = [];
    const syncParticleCount = (desired: number) => {
      while (particles.length < desired) {
        particles.push(createParticle(width, height));
      }
      if (particles.length > desired) {
        particles.length = desired;
      }
    };
    syncParticleCount(reducedMotionRef.current ? 48 : targetCountRef.current);

    // Floating 3D geometric objects (cubes, octahedra, and icosahedra)
    const polyhedra: GeometricObject3D[] = [
      { cxRatio: 0.15, cyRatio: 0.24, size: 36, rx: 0.4, ry: 0.6, rz: 0.2, vrx: 0.0055, vry: 0.0075, vrz: 0.003, floatPhase: 0, floatSpeed: 0.015, color: "#1677FF", layer: 2, kind: "cube" },
      { cxRatio: 0.85, cyRatio: 0.26, size: 34, rx: 0.8, ry: 0.2, rz: 0.5, vrx: -0.0045, vry: 0.0065, vrz: 0.0035, floatPhase: 1.5, floatSpeed: 0.012, color: "#00D9FF", layer: 3, kind: "icosahedron" },
      { cxRatio: 0.17, cyRatio: 0.77, size: 30, rx: 0.2, ry: 0.9, rz: 0.1, vrx: 0.0065, vry: -0.0055, vrz: 0.0045, floatPhase: 3.1, floatSpeed: 0.014, color: "#855CFF", layer: 1, kind: "octahedron" },
      { cxRatio: 0.83, cyRatio: 0.75, size: 38, rx: 0.5, ry: 0.4, rz: 0.7, vrx: -0.004, vry: -0.0065, vrz: 0.003, floatPhase: 4.4, floatSpeed: 0.011, color: "#1677FF", layer: 2, kind: "cube" },
      { cxRatio: 0.5, cyRatio: 0.14, size: 24, rx: 0.1, ry: 0.3, rz: 0.4, vrx: 0.0075, vry: 0.005, vrz: -0.005, floatPhase: 2.2, floatSpeed: 0.017, color: "#00D9FF", layer: 3, kind: "octahedron" },
      { cxRatio: 0.28, cyRatio: 0.52, size: 26, rx: 0.6, ry: 0.4, rz: 0.3, vrx: 0.004, vry: 0.006, vrz: -0.0035, floatPhase: 0.9, floatSpeed: 0.013, color: "#855CFF", layer: 2, kind: "icosahedron" },
    ];

    const waves: EnergyWave[] = [];

    const drawDynamicLightBeams = (shouldStep: boolean) => {
      if (!width || !height) return;
      const beamSpecs = [
        { originX: 0.18, widthRatio: 0.22, skew: 0.28, phase: 0, color: "22, 119, 255", alpha: 0.048 },
        { originX: 0.52, widthRatio: 0.26, skew: -0.18, phase: 2.1, color: "0, 217, 255", alpha: 0.036 },
        { originX: 0.82, widthRatio: 0.2, skew: -0.25, phase: 4.2, color: "133, 92, 255", alpha: 0.038 },
      ];

      for (const beam of beamSpecs) {
        const sway = shouldStep ? Math.sin(timePhase * 0.4 + beam.phase) * 0.06 : 0;
        const pointerBias = shouldStep && mouse.active ? mouse.nx * 0.04 : 0;
        const topX = width * (beam.originX + sway + pointerBias);
        const beamW = width * beam.widthRatio;
        const botX = topX + width * beam.skew;

        const grad = ctx.createLinearGradient(topX, 0, botX, height);
        grad.addColorStop(0, `rgba(${beam.color}, 0)`);
        grad.addColorStop(0.35, `rgba(${beam.color}, ${beam.alpha})`);
        grad.addColorStop(0.65, `rgba(${beam.color}, ${beam.alpha * 0.65})`);
        grad.addColorStop(1, `rgba(${beam.color}, 0)`);

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX - beamW * 0.35, 0);
        ctx.lineTo(topX + beamW * 0.35, 0);
        ctx.lineTo(botX + beamW * 0.8, height);
        ctx.lineTo(botX - beamW * 0.8, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    const renderFrame = (shouldStepMotion: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (shouldStepMotion) {
        timePhase += 0.016;
        syncParticleCount(targetCountRef.current);
      }

      // Subtle dynamic volumetric blue/cyan light beams
      drawDynamicLightBeams(shouldStepMotion);

      // Mouse-controlled radial glow spotlight
      if (shouldStepMotion && mouse.active) {
        const spotlight = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          280
        );
        spotlight.addColorStop(0, "rgba(0, 217, 255, 0.15)");
        spotlight.addColorStop(0.45, "rgba(22, 119, 255, 0.07)");
        spotlight.addColorStop(1, "transparent");
        ctx.fillStyle = spotlight;
        ctx.fillRect(0, 0, width, height);
      }

      // Render & step holographic energy wave rings
      for (let i = waves.length - 1; i >= 0; i--) {
        const wave = waves[i];
        if (shouldStepMotion) {
          wave.radius += wave.speed;
          wave.speed *= 0.985;
          wave.alpha = Math.max(0, 1 - wave.radius / wave.maxRadius);
        }

        if (wave.alpha <= 0.01 || wave.radius >= wave.maxRadius) {
          waves.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.strokeStyle = wave.color;
        ctx.globalAlpha = wave.alpha * 0.72;
        ctx.lineWidth = 2;
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner harmonic shock ring
        if (wave.radius > 22) {
          ctx.globalAlpha = wave.alpha * 0.35;
          ctx.lineWidth = 1;
          ctx.setLineDash([8, 10]);
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius * 0.74, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render (and optionally step) performance-scaled particles
      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repelRadius = 130;

        if (shouldStepMotion) {
          if (mouse.active && dist < repelRadius && dist > 0) {
            const force = ((repelRadius - dist) / repelRadius) * 0.9;
            p.x += (dx / dist) * force * 2.1;
            p.y += (dy / dist) * force * 2.1;
          }

          p.x += p.speedX + mouse.nx * p.layer * 0.12;
          p.y += p.speedY + mouse.ny * p.layer * 0.12;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        const nearMouse = shouldStepMotion && mouse.active ? Math.max(0, 1 - dist / 200) : 0;
        const alpha = Math.min(1, p.opacity + nearMouse * 0.55);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + nearMouse * 1.8, 0, Math.PI * 2);
        ctx.fillStyle =
          p.color +
          Math.round(alpha * 255)
            .toString(16)
            .padStart(2, "0");
        ctx.fill();

        if (shouldStepMotion && mouse.active && dist < 95 && dist > 0) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 217, 255, ${0.14 * (1 - dist / 95)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // Render 3D projected cubes, octahedra & icosahedra directly in canvas
      for (const obj of polyhedra) {
        if (shouldStepMotion) {
          obj.rx += obj.vrx + mouse.ny * 0.004;
          obj.ry += obj.vry + mouse.nx * 0.004;
          obj.rz += obj.vrz;
          obj.floatPhase += obj.floatSpeed;
        }

        const baseX =
          obj.cxRatio * width + (shouldStepMotion ? mouse.nx * obj.layer * 14 : 0);
        const baseY =
          obj.cyRatio * height +
          (shouldStepMotion ? Math.sin(obj.floatPhase) * 14 + mouse.ny * obj.layer * 14 : 0);

        const vertices =
          obj.kind === "cube"
            ? CUBE_VERTICES
            : obj.kind === "octahedron"
              ? OCTA_VERTICES
              : ICOSA_VERTICES;
        const edges =
          obj.kind === "cube"
            ? CUBE_EDGES
            : obj.kind === "octahedron"
              ? OCTA_EDGES
              : ICOSA_EDGES;
        const fov = 260;

        const projected = vertices.map((v) => {
          const rot = rotatePoint(v, obj.rx, obj.ry, obj.rz);
          const scale = fov / (fov + rot.z * obj.size * 0.6);
          return {
            x: baseX + rot.x * obj.size * scale,
            y: baseY + rot.y * obj.size * scale,
          };
        });

        const distToObj = Math.hypot(baseX - mouse.x, baseY - mouse.y);
        const boost = shouldStepMotion && mouse.active ? Math.max(0, 1 - distToObj / 260) : 0;

        ctx.save();
        ctx.strokeStyle = obj.color;
        ctx.globalAlpha = 0.34 + boost * 0.48;
        ctx.lineWidth = (obj.kind === "icosahedron" ? 1.1 : 1.25) + boost * 0.75;
        ctx.shadowColor = obj.color;
        ctx.shadowBlur = 12 + boost * 14;

        ctx.beginPath();
        for (const [a, b] of edges) {
          ctx.moveTo(projected[a].x, projected[a].y);
          ctx.lineTo(projected[b].x, projected[b].y);
        }
        ctx.stroke();

        // Highlight vertices on icosahedra for crisp geodesic shimmer
        if (obj.kind === "icosahedron") {
          ctx.fillStyle = obj.color;
          ctx.globalAlpha = 0.55 + boost * 0.35;
          for (const pt of projected) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const loop = () => {
      if (reducedMotionRef.current || !isIntersecting || !isPageVisible) {
        rafId = 0;
        return;
      }
      renderFrame(true);
      rafId = requestAnimationFrame(loop);
    };

    const startOrPauseLoop = () => {
      if (reducedMotionRef.current) {
        stopLoop();
        if (particles.length > 48) {
          particles.length = 48;
        }
        renderFrame(false);
        return;
      }
      if (isIntersecting && isPageVisible) {
        if (!rafId) {
          rafId = requestAnimationFrame(loop);
        }
      } else {
        stopLoop();
      }
    };
    syncLoopStateRef.current = startOrPauseLoop;

    // Draw initial frame immediately and observe visibility to pause rAF off-screen
    renderFrame(false);

    let io: IntersectionObserver | null = null;
    if (section && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isIntersecting = Boolean(entry?.isIntersecting);
          startOrPauseLoop();
        },
        { threshold: 0.01, rootMargin: "100px 0px" }
      );
      io.observe(section);
    } else {
      isIntersecting = true;
      startOrPauseLoop();
    }

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      startOrPauseLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleMouseMove = (e: MouseEvent) => {
      if (reducedMotionRef.current || !isIntersecting) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouse.x = x;
      mouse.y = y;
      mouse.nx = width > 0 ? (x - width / 2) / (width / 2) : 0;
      mouse.ny = height > 0 ? (y - height / 2) / (height / 2) : 0;
      mouse.active = y >= 0 && y <= height && x >= 0 && x <= width;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.nx = 0;
      mouse.ny = 0;
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a")) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || x > width || y < 0 || y > height) return;

      soundCallbackRef.current();

      if (reducedMotionRef.current) return;

      const color = WAVE_COLORS[waveCounter % WAVE_COLORS.length];
      waveCounter += 1;

      waves.push({
        x,
        y,
        radius: 8,
        maxRadius: Math.max(width, height) * 0.42,
        alpha: 1,
        color,
        speed: 7.2,
      });

      // Ripple nearby particles outward from click impact
      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 180) {
          const impulse = ((180 - d) / 180) * 14;
          p.x += (dx / d) * impulse;
          p.y += (dy / d) * impulse;
        }
      }
    };

    const host = section || window;
    host.addEventListener("mousemove", handleMouseMove as EventListener, { passive: true });
    host.addEventListener("mouseleave", handleMouseLeave as EventListener);
    host.addEventListener("click", handleClick as EventListener);

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotionRef.current || !isIntersecting) {
        renderFrame(false);
      }
    });
    ro.observe(canvas);

    return () => {
      syncLoopStateRef.current = null;
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      host.removeEventListener("mousemove", handleMouseMove as EventListener);
      host.removeEventListener("mouseleave", handleMouseLeave as EventListener);
      host.removeEventListener("click", handleClick as EventListener);
      ro.disconnect();
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}

export default function Universe() {
  const sectionRef = useRef<HTMLElement>(null);
  const { particleScale, reducedMotion } = usePerformanceTier();
  const { playHover, playClick, playWhoosh } = useSound();

  // Smooth mouse motion values for parallax layers (zero React re-renders per mousemove)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 60, damping: 20 });
  const springY = useSpring(my, { stiffness: 60, damping: 20 });
  const parallaxX1 = useTransform(springX, [-1, 1], [-30, 30]);
  const parallaxY1 = useTransform(springY, [-1, 1], [-20, 20]);
  const parallaxX2 = useTransform(springX, [-1, 1], [-15, 15]);
  const parallaxY2 = useTransform(springY, [-1, 1], [-10, 10]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const ny = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      mx.set(nx);
      my.set(ny);
    },
    [mx, my, reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    mx.set(0);
    my.set(0);
  }, [mx, my]);

  const scrollToContact = useCallback(() => {
    playClick();
    playWhoosh();
    const contactEl = document.getElementById("contact");
    if (!contactEl) return;
    if (!reducedMotion && window.__tengLenis) {
      window.__tengLenis.scrollTo(contactEl, { offset: 0, duration: 1.05 });
    } else {
      contactEl.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }, [playClick, playWhoosh, reducedMotion]);

  return (
    <section
      id="universe"
      ref={sectionRef}
      data-cursor="explore"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex items-center justify-center overflow-hidden min-h-screen cursor-crosshair"
      style={{
        background: "#05070B",
      }}
    >
      {/* Adaptive Particle + 3D Polyhedra + Click Energy Wave Canvas (pauses off-screen) */}
      <UniverseCanvas
        sectionRef={sectionRef}
        particleScale={particleScale}
        reducedMotion={reducedMotion}
        onEmitWaveSound={playWhoosh}
      />

      {/* Deep glow layer */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={reducedMotion ? undefined : { x: parallaxX1, y: parallaxY1 }}
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
          style={{
            width: 520,
            height: 520,
            background:
              "radial-gradient(circle, rgba(22,119,255,0.16) 0%, rgba(133,92,255,0.09) 50%, transparent 70%)",
          }}
        />
      </motion.div>

      {/* Orbiting CSS ring accents */}
      <motion.div
        aria-hidden="true"
        className="absolute pointer-events-none flex items-center justify-center"
        style={reducedMotion ? undefined : { x: parallaxX2, y: parallaxY2 }}
      >
        <div
          className={`w-[420px] h-[420px] sm:w-[500px] sm:h-[500px] rounded-full border border-brand-blue/15 relative ${
            reducedMotion ? "" : "animate-spin-slow"
          }`}
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-brand-cyan shadow-glow-cyan" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-brand-purple shadow-glow-purple" />
        </div>
      </motion.div>

      {/* Central outer pulsing sphere */}
      <motion.div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={reducedMotion ? undefined : { x: parallaxX1, y: parallaxY1 }}
      >
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1, 1.05, 1], opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-full"
          style={{
            width: 340,
            height: 340,
            background:
              "radial-gradient(circle at 35% 35%, rgba(22,119,255,0.25) 0%, rgba(133,92,255,0.15) 40%, rgba(0,217,255,0.08) 70%, transparent 100%)",
            boxShadow:
              "0 0 60px rgba(22,119,255,0.2), 0 0 120px rgba(133,92,255,0.1), inset 0 0 60px rgba(0,217,255,0.05)",
            border: "1px solid rgba(22,119,255,0.2)",
          }}
        />
      </motion.div>

      {/* Central inner pulsing sphere */}
      <motion.div
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={reducedMotion ? undefined : { x: parallaxX2, y: parallaxY2 }}
      >
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1.04, 0.98, 1.04], opacity: [0.9, 0.7, 0.9] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-full"
          style={{
            width: 180,
            height: 180,
            background:
              "radial-gradient(circle at 35% 35%, rgba(0,217,255,0.4) 0%, rgba(22,119,255,0.25) 40%, rgba(133,92,255,0.15) 70%, transparent 100%)",
            boxShadow:
              "0 0 40px rgba(0,217,255,0.3), 0 0 80px rgba(22,119,255,0.2)",
            border: "1px solid rgba(0,217,255,0.3)",
          }}
        />
      </motion.div>

      {/* Center Typography */}
      <div className="relative z-10 text-center px-6 pointer-events-none select-none">
        <p className="text-xs font-bold mb-6 tracking-[0.3em]" style={{ color: "#00D9FF" }}>
          <KineticText text="INTERACTIVE EXPERIENCE" mode="words" as="span" />
        </p>

        <h2
          aria-label="ENTER MY DIGITAL UNIVERSE."
          className="font-black leading-none tracking-tighter"
          style={{ color: "#F5F7FF" }}
        >
          <KineticText
            text="ENTER MY"
            mode="tracking"
            as="span"
            delay={0.08}
            className="block text-5xl md:text-7xl lg:text-8xl opacity-90"
          />
          <span
            className="block text-6xl md:text-8xl lg:text-9xl"
            style={{
              background: "linear-gradient(135deg, #1677FF, #00D9FF, #855CFF)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            DIGITAL
          </span>
          <KineticText
            text="UNIVERSE."
            mode="chars"
            as="span"
            delay={0.2}
            className="block text-5xl md:text-7xl lg:text-8xl opacity-90"
          />
        </h2>

        <motion.p
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-6 text-sm text-white/50 max-w-md mx-auto"
        >
          Move your cursor to bend the 3D geometry and click anywhere in space to emit a
          holographic energy pulse.
        </motion.p>
      </div>

      {/* Explore CTA */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.65 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
      >
        <button
          type="button"
          data-cursor="button"
          onClick={scrollToContact}
          onMouseEnter={playHover}
          aria-label="Explore and scroll to contact section"
          className="group flex flex-col items-center gap-3 cursor-pointer"
        >
          <span className="text-xs font-bold tracking-[0.3em] text-white/45 transition-colors duration-300 group-hover:text-brand-cyan">
            EXPLORE
          </span>
          <div className="flex flex-col items-center gap-1">
            <motion.div
              animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-px h-10 origin-top"
              style={{
                background: "linear-gradient(to bottom, rgba(22,119,255,0.85), transparent)",
              }}
            />
          </div>
        </button>
      </motion.div>
    </section>
  );
}
