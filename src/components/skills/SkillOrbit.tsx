"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { gsap } from "gsap";
import { skills as skillCategories, type Skill } from "@/data/skills";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";

const AvatarScene = dynamic(() => import("@/components/avatar/AvatarScene"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-full rounded-full animate-pulse"
      style={{
        background:
          "radial-gradient(circle at 35% 30%, #F5F7FF 0%, #1677FF 45%, #080D18 90%)",
      }}
    />
  ),
});

/* ─────────────────────────── helpers ─────────────────────────── */

const SHORT_LABELS: Record<string, string> = {
  html5: "H5",
  css3: "C3",
  javascript: "JS",
  react: "Re",
  nextjs: "Nx",
  tailwindcss: "TW",
  nodejs: "Nd",
  express: "Ex",
  mysql: "SQL",
  amazonaws: "AWS",
  docker: "Dk",
  jenkins: "Jk",
  git: "Git",
  github: "GH",
  terraform: "TF",
};

function renderSkillGlyph(skill: Skill): string {
  if (!/^[a-z0-9_-]+$/i.test(skill.icon)) {
    return skill.icon;
  }
  return (
    SHORT_LABELS[skill.icon.toLowerCase()] ??
    skill.name.slice(0, 2).toUpperCase()
  );
}

const DEFAULT_ORBIT_SKILLS: Skill[] = [
  skillCategories[0].skills[3], // React
  skillCategories[0].skills[4], // Next.js
  skillCategories[1].skills[0], // Node.js
  skillCategories[2].skills[1], // Docker
  skillCategories[2].skills[0], // AWS
  skillCategories[3].skills[0], // AI
  skillCategories[3].skills[3], // Workflow Automation
  skillCategories[4].skills[0], // Network Security
  skillCategories[0].skills[2], // JavaScript
];

interface OrbitRingConfig {
  radius: number;
  duration: number;
  reverse?: boolean;
  tiltDeg: number;
  dashed?: boolean;
}

const BASE_RINGS: OrbitRingConfig[] = [
  { radius: 86, duration: 14, reverse: false, tiltDeg: 18 },
  { radius: 124, duration: 22, reverse: true, tiltDeg: -14, dashed: true },
  { radius: 160, duration: 32, reverse: false, tiltDeg: 10 },
];

export interface SkillOrbitProps {
  activeColor?: string;
  activeSkills?: Skill[];
  categoryLabel?: string;
}

export function SkillOrbit({
  activeColor = "#1677FF",
  activeSkills,
  categoryLabel = "CORE",
}: SkillOrbitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const boostCarrierRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flareRingRef = useRef<HTMLDivElement>(null);
  const flareRingOuterRef = useRef<HTMLDivElement>(null);

  const [hoveredSkill, setHoveredSkill] = useState<Skill | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const { playHover, playClick } = useSound();
  const { tier, isMobile, isTablet, reducedMotion } = usePerformanceTier();

  /* Responsive sizing & complexity scaling */
  const layout = useMemo(() => {
    if (isMobile) {
      return {
        scale: 0.78,
        width: 288,
        height: 332,
        planeSize: 280,
        coreSize: 84,
        nodeSize: 32,
        nebulaSize: 176,
        showOuterRing: tier !== "low",
      };
    }
    if (isTablet) {
      return {
        scale: 0.9,
        width: 330,
        height: 372,
        planeSize: 320,
        coreSize: 98,
        nodeSize: 34,
        nebulaSize: 200,
        showOuterRing: true,
      };
    }
    return {
      scale: 1,
      width: 364,
      height: 406,
      planeSize: 356,
      coreSize: 112,
      nodeSize: 36,
      nebulaSize: 224,
      showOuterRing: true,
    };
  }, [isMobile, isTablet, tier]);

  const rings = useMemo(() => {
    const activeBase = layout.showOuterRing ? BASE_RINGS : BASE_RINGS.slice(0, 2);
    return activeBase.map((r) => ({
      ...r,
      radius: Math.round(r.radius * layout.scale),
    }));
  }, [layout.scale, layout.showOuterRing]);

  /* Interactive 3D perspective tilt driven by pointer position */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 160, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 160, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [15, -15]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || isMobile) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(relX);
    pointerY.set(relY);

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      setMousePos({ x: relX * 2, y: -relY * 2 });
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    pointerX.set(0);
    pointerY.set(0);
    setMousePos({ x: 0, y: 0 });
    setHoveredSkill(null);
    setIsPaused(false);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  /* Track category / activeSkills signature for momentary speed boost + ring flare */
  const skillSignature = useMemo(() => {
    const names = (activeSkills ?? []).map((s) => s.name).join("|");
    return `${categoryLabel}::${names}`;
  }, [categoryLabel, activeSkills]);

  const prevSignatureRef = useRef<string>(skillSignature);
  const ringsRef = useRef(rings);
  ringsRef.current = rings;

  useEffect(() => {
    if (prevSignatureRef.current === skillSignature) {
      return;
    }
    prevSignatureRef.current = skillSignature;
    setSelectedSkill(null);

    if (reducedMotion) return;

    setIsBoosting(true);
    const boostTimer = window.setTimeout(() => setIsBoosting(false), 880);

    const activeRings = ringsRef.current;
    const tweenTargets: HTMLElement[] = [];

    // Smooth zero-jump rotational surge on boost carrier layers + upright counter-rotation on nodes
    activeRings.forEach((ring, ringIdx) => {
      const carrier = boostCarrierRefs.current[ringIdx];
      if (!carrier) return;
      const dir = ring.reverse ? -1 : 1;
      const delta = dir * (112 - ringIdx * 16);
      const currentAngle = Number(gsap.getProperty(carrier, "rotation")) || 0;
      const targetAngle = currentAngle + delta;

      tweenTargets.push(carrier);
      gsap.to(carrier, {
        rotation: targetAngle,
        duration: 0.92,
        ease: "power3.out",
        overwrite: true,
      });

      const counterTargets = Array.from(
        carrier.querySelectorAll<HTMLElement>(`[data-boost-counter="${ringIdx}"]`)
      );
      if (counterTargets.length > 0) {
        tweenTargets.push(...counterTargets);
        gsap.fromTo(
          counterTargets,
          { rotation: -currentAngle },
          {
            rotation: -targetAngle,
            duration: 0.92,
            ease: "power3.out",
            overwrite: true,
          }
        );
      }
    });

    // Concentric energy ring flare pulse from central core
    if (flareRingRef.current) {
      tweenTargets.push(flareRingRef.current);
      gsap.fromTo(
        flareRingRef.current,
        { scale: 0.45, opacity: 0.95 },
        { scale: 1.95, opacity: 0, duration: 0.85, ease: "power2.out", overwrite: true }
      );
    }
    if (flareRingOuterRef.current) {
      tweenTargets.push(flareRingOuterRef.current);
      gsap.fromTo(
        flareRingOuterRef.current,
        { scale: 0.6, opacity: 0.7 },
        {
          scale: 2.25,
          opacity: 0,
          duration: 1.0,
          delay: 0.08,
          ease: "power2.out",
          overwrite: true,
        }
      );
    }

    return () => {
      window.clearTimeout(boostTimer);
      if (tweenTargets.length > 0) {
        gsap.killTweensOf(tweenTargets);
      }
    };
  }, [skillSignature, reducedMotion]);

  /* Distribute skills evenly across the active rings */
  const sourceSkills =
    activeSkills && activeSkills.length > 0
      ? activeSkills
      : DEFAULT_ORBIT_SKILLS;
  const ringCount = rings.length;
  const ringNodes: Skill[][] = Array.from({ length: ringCount }, () => []);
  sourceSkills.forEach((sk, idx) => {
    ringNodes[idx % ringCount].push(sk);
  });

  let fallbackIdx = 0;
  ringNodes.forEach((nodes, ringIdx) => {
    const targetCount = ringIdx === 0 ? 2 : ringIdx === 1 ? 3 : 4;
    while (nodes.length < targetCount) {
      const candidate =
        DEFAULT_ORBIT_SKILLS[fallbackIdx % DEFAULT_ORBIT_SKILLS.length];
      fallbackIdx++;
      if (!nodes.some((n) => n.name === candidate.name)) {
        nodes.push(candidate);
      } else if (fallbackIdx > DEFAULT_ORBIT_SKILLS.length * 2) {
        break;
      }
    }
  });

  const playState = isPaused || reducedMotion ? "paused" : "running";
  const inspectedSkill = hoveredSkill ?? selectedSkill;

  return (
    <>
      <style>{`
        @keyframes orbitCw {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes orbitCcw {
          from { transform: rotate(0deg); }
          to   { transform: rotate(-360deg); }
        }
      `}</style>

      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative flex flex-col items-center justify-center select-none mx-auto"
        style={{ width: layout.width, height: layout.height, perspective: 950 }}
      >
        {/* Interactive 3D orbital plane */}
        <motion.div
          style={{
            rotateX: reducedMotion || isMobile ? 0 : rotateX,
            rotateY: reducedMotion || isMobile ? 0 : rotateY,
            transformStyle: "preserve-3d",
            width: layout.planeSize,
            height: layout.planeSize,
          }}
          className="relative flex items-center justify-center"
        >
          {/* Ambient radial nebula behind the avatar core */}
          <div
            className="absolute rounded-full pointer-events-none transition-all duration-700"
            style={{
              width: layout.nebulaSize,
              height: layout.nebulaSize,
              filter: tier === "low" ? "blur(18px)" : "blur(32px)",
              opacity: isBoosting ? 0.72 : 0.42,
              transform: isBoosting ? "scale(1.12)" : "scale(1)",
              background: `radial-gradient(circle, ${activeColor}88 0%, rgba(133,92,255,0.26) 50%, transparent 75%)`,
            }}
          />

          {/* Energy ring flare pulse layers on category change */}
          <div
            ref={flareRingRef}
            aria-hidden
            className="absolute rounded-full pointer-events-none opacity-0"
            style={{
              width: layout.coreSize * 1.45,
              height: layout.coreSize * 1.45,
              border: `2px solid ${activeColor}`,
              boxShadow: `0 0 28px ${activeColor}, inset 0 0 18px ${activeColor}66`,
            }}
          />
          <div
            ref={flareRingOuterRef}
            aria-hidden
            className="absolute rounded-full pointer-events-none opacity-0"
            style={{
              width: layout.coreSize * 1.45,
              height: layout.coreSize * 1.45,
              border: `1px dashed ${activeColor}`,
              boxShadow: `0 0 22px ${activeColor}88`,
            }}
          />

          {/* Orbit rings + rotating skill nodes */}
          {rings.map((ring, ringIdx) => {
            const diameter = ring.radius * 2;
            const nodes = ringNodes[ringIdx];
            const ringAnim = ring.reverse ? "orbitCcw" : "orbitCw";
            const nodeCounterAnim = ring.reverse ? "orbitCw" : "orbitCcw";

            return (
              <div
                key={`${ringIdx}-${ring.radius}`}
                className="absolute flex items-center justify-center pointer-events-none"
                style={{
                  width: diameter,
                  height: diameter,
                  transform: `rotateX(${ring.tiltDeg}deg)`,
                  transformStyle: "preserve-3d",
                }}
              >
                {/* Circular orbit track */}
                <div
                  className="absolute inset-0 rounded-full transition-all duration-500"
                  style={{
                    border: ring.dashed
                      ? `1px dashed ${activeColor}${isBoosting ? "99" : "48"}`
                      : `1px solid ${activeColor}${isBoosting ? "88" : "36"}`,
                    boxShadow: isBoosting
                      ? `0 0 20px ${activeColor}44, inset 0 0 22px ${activeColor}30`
                      : `inset 0 0 18px ${activeColor}14`,
                  }}
                />

                {/* Rotating carrier */}
                <div
                  className="relative w-full h-full"
                  style={{
                    animation: `${ringAnim} ${ring.duration}s linear infinite`,
                    animationPlayState: playState,
                  }}
                >
                  {/* GSAP speed-boost surge layer (zero angle jump) */}
                  <div
                    ref={(el) => {
                      boostCarrierRefs.current[ringIdx] = el;
                    }}
                    className="relative w-full h-full"
                  >
                    {nodes.map((skill, nodeIdx) => {
                      const angleRad = (nodeIdx / nodes.length) * Math.PI * 2;
                      const x = Math.cos(angleRad) * ring.radius;
                      const y = Math.sin(angleRad) * ring.radius;
                      const isActive =
                        hoveredSkill?.name === skill.name ||
                        selectedSkill?.name === skill.name;
                      const glyph = renderSkillGlyph(skill);

                      return (
                        <div
                          key={`${ringIdx}-${skill.name}`}
                          className="absolute pointer-events-auto"
                          style={{
                            left: "50%",
                            top: "50%",
                            transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
                          }}
                        >
                          {/* Counter-rotate CSS wrapper keeps glyph upright */}
                          <div
                            style={{
                              animation: `${nodeCounterAnim} ${ring.duration}s linear infinite`,
                              animationPlayState: playState,
                            }}
                          >
                            {/* Counter-boost GSAP wrapper cancels surge rotation */}
                            <div data-boost-counter={ringIdx}>
                              <motion.button
                                type="button"
                                data-cursor="explore"
                                aria-label={`${skill.name} — level ${skill.level} of 5`}
                                aria-pressed={selectedSkill?.name === skill.name}
                                onMouseEnter={() => {
                                  setHoveredSkill(skill);
                                  setIsPaused(true);
                                  playHover();
                                }}
                                onMouseLeave={() => {
                                  setHoveredSkill(null);
                                  setIsPaused(false);
                                }}
                                onFocus={() => {
                                  setHoveredSkill(skill);
                                  setIsPaused(true);
                                }}
                                onBlur={() => {
                                  setHoveredSkill(null);
                                  setIsPaused(false);
                                }}
                                onClick={() => {
                                  playClick();
                                  setSelectedSkill((prev) =>
                                    prev?.name === skill.name ? null : skill
                                  );
                                }}
                                whileHover={reducedMotion ? undefined : { scale: 1.25 }}
                                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                                className="relative rounded-full flex items-center justify-center text-xs font-bold text-white cursor-pointer outline-none transition-shadow duration-300"
                                style={{
                                  width: layout.nodeSize,
                                  height: layout.nodeSize,
                                  background:
                                    "radial-gradient(circle at 30% 30%, rgba(25,35,60,0.95), rgba(8,13,24,0.98))",
                                  border: `1.5px solid ${
                                    isActive
                                      ? activeColor
                                      : "rgba(255,255,255,0.22)"
                                  }`,
                                  boxShadow: isActive
                                    ? `0 0 18px ${activeColor}, 0 0 32px ${activeColor}66`
                                    : `0 0 10px ${skill.color}44`,
                                }}
                              >
                                <span className="leading-none">{glyph}</span>
                              </motion.button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Central glowing 3D Avatar core housing */}
          <div
            data-cursor="explore"
            className="relative z-10 rounded-full overflow-hidden flex items-center justify-center transition-all duration-700"
            style={{
              width: layout.coreSize,
              height: layout.coreSize,
              background: `radial-gradient(circle at 50% 45%, ${activeColor}44 0%, rgba(8,13,24,0.92) 72%, #05070B 100%)`,
              boxShadow: isBoosting
                ? `0 0 42px ${activeColor}cc, 0 0 84px ${activeColor}66, inset 0 0 28px ${activeColor}66`
                : `0 0 30px ${activeColor}99, 0 0 64px ${activeColor}44, inset 0 0 20px ${activeColor}44`,
              border: `1.5px solid ${activeColor}${isBoosting ? "cc" : "88"}`,
            }}
          >
            <div className="w-full h-full">
              <AvatarScene
                variant="skills"
                mouseX={mousePos.x}
                mouseY={mousePos.y}
                className="w-full h-full"
              />
            </div>

            {/* Subtle glass rim highlight */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.22) 0%, transparent 45%)",
              }}
            />

            {/* Category core label pill */}
            <div
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full pointer-events-none"
              style={{
                background: "rgba(5,7,11,0.75)",
                border: `1px solid ${activeColor}55`,
              }}
            >
              <span className="block text-[8px] font-bold tracking-[0.18em] text-white/90 uppercase whitespace-nowrap">
                {categoryLabel.split(" ")[0]}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Interactive readout pill beneath the orbit */}
        <div className="h-9 flex items-center justify-center mt-1">
          <AnimatePresence mode="wait">
            {inspectedSkill ? (
              <motion.div
                key={inspectedSkill.name}
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.95 }}
                transition={{ duration: 0.18 }}
                className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-white"
                style={{
                  background: "rgba(16, 21, 34, 0.9)",
                  border: `1px solid ${activeColor}66`,
                  boxShadow: `0 4px 20px ${activeColor}33`,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: activeColor,
                    boxShadow: `0 0 8px ${activeColor}`,
                  }}
                />
                <span>{inspectedSkill.name}</span>
                <span className="text-white/50">·</span>
                <span style={{ color: activeColor }}>
                  Lvl {inspectedSkill.level}/5
                </span>
              </motion.div>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[11px] font-mono tracking-wider text-white/35 text-center px-2"
              >
                {isMobile
                  ? "TAP NODE TO INSPECT"
                  : "MOVE POINTER TO TILT · HOVER NODE TO INSPECT"}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

export default SkillOrbit;
