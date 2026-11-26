"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Lock,
} from "lucide-react";
import type { Project } from "@/data/projects";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";

export interface ProjectCardProps {
  project: Project;
  totalCount?: number;
  className?: string;
  large?: boolean;
  highlighted?: boolean;
  variant?: "horizontal" | "grid";
  onHoverStart?: (projectId: string) => void;
}

type RevealMode =
  | "diagonal-shutter"
  | "radial-iris"
  | "horizontal-curtain"
  | "vertical-laser";

interface ProjectSignature {
  telemetryCode: string;
  revealLabel: string;
  patternKind: "blueprint" | "neural" | "editorial" | "cloud";
  revealMode: RevealMode;
  primaryGlow: string;
  secondaryGlow: string;
  rimGradient: string;
}

const COLOR_MAP: Record<string, { gradient: string; accent: string }> = {
  blue: {
    gradient: "from-[#1677FF] via-blue-600 to-[#00D9FF]",
    accent: "#1677FF",
  },
  purple: {
    gradient: "from-[#855CFF] via-purple-600 to-indigo-600",
    accent: "#855CFF",
  },
  cyan: {
    gradient: "from-[#00D9FF] via-cyan-500 to-[#1677FF]",
    accent: "#00D9FF",
  },
  orange: {
    gradient: "from-orange-500 via-amber-500 to-red-600",
    accent: "#FF6B35",
  },
};

const CARD_SIGNATURES: Record<string, ProjectSignature> = {
  "01": {
    telemetryCode: "ARCH // BLUEPRINT-01",
    revealLabel: "DIAGONAL SHUTTER",
    patternKind: "blueprint",
    revealMode: "diagonal-shutter",
    primaryGlow: "#1677FF",
    secondaryGlow: "#FF8A3D",
    rimGradient:
      "linear-gradient(135deg, rgba(255,138,61,0.34) 0%, rgba(22,119,255,0.28) 52%, rgba(0,217,255,0.14) 100%)",
  },
  "02": {
    telemetryCode: "NEURAL // IRIS-02",
    revealLabel: "APERTURE IRIS",
    patternKind: "neural",
    revealMode: "radial-iris",
    primaryGlow: "#855CFF",
    secondaryGlow: "#00D9FF",
    rimGradient:
      "radial-gradient(circle at 76% 24%, rgba(133,92,255,0.4) 0%, rgba(0,217,255,0.26) 48%, transparent 80%)",
  },
  "03": {
    telemetryCode: "PRESS // EDITION-03",
    revealLabel: "CURTAIN EDITION",
    patternKind: "editorial",
    revealMode: "horizontal-curtain",
    primaryGlow: "#00D9FF",
    secondaryGlow: "#1677FF",
    rimGradient:
      "linear-gradient(90deg, rgba(0,217,255,0.32) 0%, rgba(22,119,255,0.18) 58%, transparent 100%)",
  },
  "04": {
    telemetryCode: "CLOUD // TELEMETRY-04",
    revealLabel: "LASER SCAN",
    patternKind: "cloud",
    revealMode: "vertical-laser",
    primaryGlow: "#10B981",
    secondaryGlow: "#00D9FF",
    rimGradient:
      "linear-gradient(180deg, rgba(16,185,129,0.34) 0%, rgba(0,217,255,0.24) 55%, rgba(16,185,129,0.08) 100%)",
  },
};

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `rgba(22, 119, 255, ${alpha})`;
  }
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveTheme(project: Project) {
  const named =
    COLOR_MAP[project.colorKey] ||
    COLOR_MAP[project.color?.toLowerCase?.() ?? ""];
  const gradient = project.color?.startsWith("from-")
    ? project.color
    : named?.gradient || "from-[#1677FF] via-[#00D9FF] to-[#855CFF]";
  const accent = project.accentColor || named?.accent || "#1677FF";
  const signature = CARD_SIGNATURES[project.number] ?? {
    telemetryCode: `SYS // NODE-${project.number}`,
    revealLabel: "SYSTEM REVEAL",
    patternKind: "blueprint",
    revealMode: "horizontal-curtain",
    primaryGlow: accent,
    secondaryGlow: "#00D9FF",
    rimGradient: `linear-gradient(135deg, ${hexToRgba(accent, 0.3)} 0%, transparent 75%)`,
  };
  return { gradient, accent, signature };
}

function ProjectThumbnailPattern({
  patternKind,
  primaryGlow,
  secondaryGlow,
}: {
  patternKind: ProjectSignature["patternKind"];
  primaryGlow: string;
  secondaryGlow: string;
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  if (patternKind === "neural") {
    return (
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`neural-${safeId}`}
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 24 L 16 24 L 24 14 L 48 14 M 24 48 L 24 30 L 34 24"
              fill="none"
              stroke={primaryGlow}
              strokeWidth="0.95"
            />
            <circle cx="24" cy="14" r="2.5" fill={secondaryGlow} />
            <circle cx="34" cy="24" r="1.8" fill="#F5F7FF" fillOpacity="0.7" />
            <circle
              cx="24"
              cy="14"
              r="6"
              fill="none"
              stroke={primaryGlow}
              strokeOpacity="0.45"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#neural-${safeId})`} />
      </svg>
    );
  }

  if (patternKind === "editorial") {
    return (
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`editorial-${safeId}`}
            width="36"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="9"
              x2="36"
              y2="9"
              stroke={primaryGlow}
              strokeWidth="0.6"
              strokeDasharray="6 3"
            />
            <line
              x1="0"
              y1="21"
              x2="24"
              y2="21"
              stroke={secondaryGlow}
              strokeWidth="0.5"
              strokeOpacity="0.7"
            />
            <line
              x1="18"
              y1="0"
              x2="18"
              y2="28"
              stroke="#F5F7FF"
              strokeWidth="0.35"
              strokeOpacity="0.22"
            />
            <circle cx="29" cy="21" r="1.4" fill={primaryGlow} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#editorial-${safeId})`} />
      </svg>
    );
  }

  if (patternKind === "cloud") {
    return (
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`cloud-${safeId}`}
            width="48"
            height="42"
            patternUnits="userSpaceOnUse"
          >
            <polygon
              points="24,2 44,12 44,30 24,40 4,30 4,12"
              fill="none"
              stroke={primaryGlow}
              strokeWidth="0.85"
            />
            <line
              x1="24"
              y1="2"
              x2="24"
              y2="40"
              stroke={secondaryGlow}
              strokeWidth="0.4"
              strokeOpacity="0.5"
            />
            <circle cx="24" cy="21" r="2.2" fill={secondaryGlow} fillOpacity="0.85" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#cloud-${safeId})`} />
      </svg>
    );
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={`blueprint-${safeId}`}
          width="34"
          height="34"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 34 0 L 0 0 0 34"
            fill="none"
            stroke={primaryGlow}
            strokeWidth="0.75"
          />
          <path
            d="M 17 0 L 17 34 M 0 17 L 34 17"
            fill="none"
            stroke={secondaryGlow}
            strokeWidth="0.35"
            strokeOpacity="0.45"
            strokeDasharray="2 3"
          />
          <circle cx="0" cy="0" r="1.9" fill={secondaryGlow} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#blueprint-${safeId})`} />
    </svg>
  );
}

function SignatureVisualDecor({
  projectNumber,
  signature,
  isActive,
  prefersReduced,
}: {
  projectNumber: string;
  signature: ProjectSignature;
  isActive: boolean;
  prefersReduced: boolean;
}) {
  if (projectNumber === "01") {
    return (
      <>
        {/* Architectural drafting corner crosshairs */}
        <div
          className="pointer-events-none absolute top-4 right-4 w-8 h-8 border-t border-r transition-all duration-500"
          style={{
            borderColor: hexToRgba(signature.secondaryGlow, isActive ? 0.85 : 0.35),
          }}
        />
        <div
          className="pointer-events-none absolute bottom-4 left-4 w-8 h-8 border-b border-l transition-all duration-500"
          style={{
            borderColor: hexToRgba(signature.primaryGlow, isActive ? 0.85 : 0.35),
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: isActive ? 0.45 : 0.18,
            background: `linear-gradient(135deg, ${hexToRgba(
              signature.secondaryGlow,
              0.24
            )} 0%, transparent 45%, ${hexToRgba(signature.primaryGlow, 0.28)} 100%)`,
          }}
        />
      </>
    );
  }

  if (projectNumber === "02") {
    return (
      <>
        {/* Neural node pulse core */}
        <motion.div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border"
          style={{
            borderColor: hexToRgba(signature.secondaryGlow, 0.45),
            boxShadow: `0 0 32px ${hexToRgba(signature.primaryGlow, 0.3)}`,
          }}
          animate={
            prefersReduced
              ? undefined
              : {
                  scale: isActive ? [1, 1.16, 1] : [0.95, 1.04, 0.95],
                  opacity: isActive ? [0.45, 0.85, 0.45] : [0.2, 0.38, 0.2],
                }
          }
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-dashed"
          style={{ borderColor: hexToRgba(signature.primaryGlow, 0.55) }}
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />
      </>
    );
  }

  if (projectNumber === "03") {
    return (
      <>
        {/* Editorial column typography guide marks */}
        <div className="pointer-events-none absolute inset-y-4 left-1/3 w-px bg-gradient-to-b from-transparent via-[#00D9FF]/25 to-transparent" />
        <div className="pointer-events-none absolute inset-y-4 left-2/3 w-px bg-gradient-to-b from-transparent via-[#1677FF]/25 to-transparent" />
        <div
          className="pointer-events-none absolute bottom-12 right-5 font-mono text-[10px] tracking-[0.28em] uppercase transition-all duration-300"
          style={{
            color: hexToRgba(signature.primaryGlow, isActive ? 0.9 : 0.4),
          }}
        >
          MULTILINGUAL // EDITION
        </div>
      </>
    );
  }

  return (
    <>
      {/* DevOps vertical laser telemetry scanline */}
      {!prefersReduced && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${signature.primaryGlow}, ${signature.secondaryGlow}, transparent)`,
            boxShadow: `0 0 16px ${signature.primaryGlow}, 0 0 28px ${signature.secondaryGlow}`,
          }}
          animate={{ top: ["6%", "92%", "6%"] }}
          transition={{
            duration: isActive ? 2.4 : 4.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isActive ? 0.35 : 0.16,
          background: `radial-gradient(circle at 30% 35%, ${hexToRgba(
            signature.primaryGlow,
            0.35
          )}, transparent 60%), radial-gradient(circle at 80% 75%, ${hexToRgba(
            signature.secondaryGlow,
            0.3
          )}, transparent 60%)`,
        }}
      />
    </>
  );
}

function getRevealVariants(mode: RevealMode, reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    };
  }

  switch (mode) {
    case "diagonal-shutter":
      return {
        initial: {
          opacity: 0,
          clipPath: "polygon(0% 0%, 16% 0%, 0% 16%, 0% 0%)",
        },
        animate: {
          opacity: 1,
          clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        },
        exit: {
          opacity: 0,
          clipPath: "polygon(100% 100%, 100% 84%, 84% 100%, 100% 100%)",
        },
      };
    case "radial-iris":
      return {
        initial: {
          opacity: 0,
          clipPath: "circle(0% at 50% 50%)",
        },
        animate: {
          opacity: 1,
          clipPath: "circle(140% at 50% 50%)",
        },
        exit: {
          opacity: 0,
          clipPath: "circle(0% at 50% 50%)",
        },
      };
    case "horizontal-curtain":
      return {
        initial: {
          opacity: 0,
          clipPath: "inset(0% 100% 0% 0%)",
        },
        animate: {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        exit: {
          opacity: 0,
          clipPath: "inset(0% 0% 0% 100%)",
        },
      };
    case "vertical-laser":
      return {
        initial: {
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
        },
        animate: {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        exit: {
          opacity: 0,
          clipPath: "inset(100% 0% 0% 0%)",
        },
      };
  }
}

export default function ProjectCard({
  project,
  totalCount = 4,
  className = "",
  large = false,
  highlighted = false,
  variant = "grid",
  onHoverStart,
}: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const framerReduced = useReducedMotion();
  const { isDesktop, reducedMotion } = usePerformanceTier();
  const { playHover, playClick } = useSound();

  const prefersReduced = Boolean(framerReduced || reducedMotion);
  const enableTilt = !prefersReduced && isDesktop;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const springConfig = { stiffness: 220, damping: 24, mass: 0.55 };
  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [5.5, -5.5]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-5.5, 5.5]),
    springConfig
  );

  const { gradient, accent, signature } = resolveTheme(project);
  const auraAccent = signature.primaryGlow || accent;

  const glareBackground = useMotionTemplate`radial-gradient(400px circle at ${glareX}% ${glareY}%, ${hexToRgba(
    auraAccent,
    0.22
  )}, transparent 70%)`;

  const hasValidLive = project.live.trim().startsWith("http");
  const hasValidGithub = project.github.trim().startsWith("http");
  const isActive = isHovered || highlighted;
  const isHorizontal = variant === "horizontal";

  const revealVariants = getRevealVariants(signature.revealMode, prefersReduced);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!enableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    mouseX.set(xPct - 0.5);
    mouseY.set(yPct - 0.5);
    glareX.set(xPct * 100);
    glareY.set(yPct * 100);
  }

  function handleMouseEnter() {
    setIsHovered(true);
    playHover();
    onHoverStart?.(project.id);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setIsHovered(false);
  }

  const visualStage = (
    <div
      className={`relative overflow-hidden ${
        isHorizontal
          ? "h-60 sm:h-64 lg:h-auto lg:w-[46%] lg:shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08]"
          : large
          ? "h-56 sm:h-64"
          : "h-48"
      }`}
    >
      {/* Gradient & signature rim lighting */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} transition-opacity duration-500 ${
          isActive ? "opacity-35" : "opacity-22"
        }`}
      />
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: signature.rimGradient,
          opacity: isActive ? 1 : 0.55,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${hexToRgba(
            auraAccent,
            0.12
          )} 0%, rgba(11, 17, 32, 0.92) 100%)`,
        }}
      />

      {/* Zoomable unique pattern signature */}
      <motion.div
        className="absolute inset-0"
        animate={
          isActive
            ? { scale: 1.07, opacity: 1 }
            : { scale: 1, opacity: 0.78 }
        }
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <ProjectThumbnailPattern
          patternKind={signature.patternKind}
          primaryGlow={signature.primaryGlow}
          secondaryGlow={signature.secondaryGlow}
        />
      </motion.div>

      {/* Project-specific lighting & kinetic geometry */}
      <SignatureVisualDecor
        projectNumber={project.number}
        signature={signature}
        isActive={isActive}
        prefersReduced={prefersReduced}
      />

      {/* Ambient corner aura */}
      <motion.div
        className="absolute -top-12 -right-12 w-52 h-52 rounded-full blur-3xl pointer-events-none"
        style={{ backgroundColor: auraAccent }}
        animate={
          prefersReduced
            ? { scale: 1, opacity: isActive ? 0.35 : 0.18 }
            : {
                scale: [1, 1.22, 1],
                opacity: isActive ? [0.28, 0.48, 0.28] : [0.14, 0.25, 0.14],
              }
        }
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Top HUD badges */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 p-5">
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border backdrop-blur-md"
          style={{
            color: auraAccent,
            borderColor: hexToRgba(auraAccent, 0.4),
            backgroundColor: hexToRgba(auraAccent, 0.12),
          }}
        >
          <Layers size={11} />
          {project.category}
        </span>

        {project.featured && (
          <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 text-[#00D9FF] backdrop-blur-md">
            ★ Featured
          </span>
        )}
      </div>

      {/* Horizontal-mode middle architecture telemetry strip */}
      {isHorizontal && (
        <div className="hidden lg:flex relative z-10 flex-col gap-2 px-5 pt-2 pb-24">
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F5F7FF]/45">
            {signature.telemetryCode}
          </span>
          <div className="space-y-1.5 mt-1">
            {project.architecture.slice(0, 3).map((layer, idx) => (
              <div
                key={layer}
                className="flex items-center gap-2 text-[11px] font-mono text-[#F5F7FF]/65 bg-[#05070B]/50 border border-white/[0.06] rounded-lg px-2.5 py-1.5 backdrop-blur-sm"
              >
                <span
                  className="font-bold shrink-0"
                  style={{ color: signature.secondaryGlow }}
                >
                  L{idx + 1}
                </span>
                <span className="truncate">{layer}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Outlined ghosted project number */}
      <div
        className="absolute -bottom-3 left-5 font-display font-black leading-none select-none pointer-events-none transition-transform duration-500 group-hover:translate-x-1.5"
        style={{
          fontSize: isHorizontal ? "7.25rem" : large ? "6.25rem" : "5rem",
          color: "transparent",
          WebkitTextStroke: `1.5px ${hexToRgba(auraAccent, 0.42)}`,
        }}
      >
        {project.number}
      </div>

      <div
        className="absolute bottom-4 right-5 z-10 font-mono text-xs tracking-widest opacity-75"
        style={{ color: signature.secondaryGlow }}
      >
        {project.number} / {String(totalCount).padStart(2, "0")}
      </div>

      {/* Unique Signature Hover Reveal Mask */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={revealVariants.initial}
            animate={revealVariants.animate}
            exit={revealVariants.exit}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-6 bg-[#05070B]/92 backdrop-blur-md border-b lg:border-b-0"
            style={{ borderColor: hexToRgba(auraAccent, 0.35) }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.24em]"
                  style={{ color: signature.secondaryGlow }}
                >
                  {signature.revealLabel}
                </span>
                <span
                  className="font-mono text-xs uppercase tracking-widest"
                  style={{ color: auraAccent }}
                >
                  System Overview — {project.number}
                </span>
              </div>
              <ArrowUpRight size={16} style={{ color: auraAccent }} />
            </div>

            <p className="text-[#F5F7FF]/88 text-xs sm:text-sm leading-relaxed line-clamp-4 sm:line-clamp-5">
              {project.longDescription || project.description}
            </p>

            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#F5F7FF]/45 pt-2 border-t border-white/[0.08]">
              <span>{project.categoryFilter}</span>
              <span>{project.technologies.length} Core Modules</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <motion.div
      ref={cardRef}
      data-cursor="project"
      className={`relative group h-full ${className}`}
      style={{ perspective: 1100 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      whileHover={
        prefersReduced
          ? undefined
          : { y: -6, transition: { duration: 0.28, ease: "easeOut" } }
      }
    >
      <motion.div
        style={{
          rotateX: enableTilt ? rotateX : 0,
          rotateY: enableTilt ? rotateY : 0,
          transformStyle: "preserve-3d",
          borderColor: isActive
            ? hexToRgba(auraAccent, 0.72)
            : "rgba(245, 247, 255, 0.08)",
          boxShadow: isActive
            ? `0 24px 60px -12px rgba(0, 0, 0, 0.78), 0 0 44px ${hexToRgba(
                auraAccent,
                0.32
              )}`
            : "0 12px 32px -12px rgba(0, 0, 0, 0.55)",
        }}
        className={`relative h-full flex flex-col ${
          isHorizontal ? "lg:flex-row" : ""
        } rounded-2xl border bg-[#0B1120]/88 backdrop-blur-xl overflow-hidden transition-[border-color,box-shadow] duration-300`}
      >
        {/* Dynamic spotlight glare */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            background: glareBackground,
            opacity: isHovered ? 1 : 0,
          }}
        />

        {visualStage}

        {/* ── Glass Editorial Body ── */}
        <div
          className={`relative z-10 flex-1 flex flex-col justify-between bg-gradient-to-b from-white/[0.03] to-transparent ${
            isHorizontal ? "p-6 sm:p-8" : "p-6"
          }`}
        >
          <div>
            {isHorizontal && (
              <div className="hidden lg:flex items-center justify-between mb-3">
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.24em]"
                  style={{ color: signature.secondaryGlow }}
                >
                  NODE // {project.number}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#F5F7FF]/40">
                  {project.categoryFilter}
                </span>
              </div>
            )}

            <h3
              className={`font-display font-black text-[#F5F7FF] tracking-tight leading-snug mb-2.5 transition-transform duration-300 group-hover:translate-x-1.5 ${
                isHorizontal
                  ? "text-xl sm:text-2xl xl:text-3xl"
                  : large
                  ? "text-xl sm:text-2xl"
                  : "text-lg sm:text-xl"
              }`}
            >
              {project.title}
            </h3>

            <p className="text-[#F5F7FF]/68 text-sm leading-relaxed mb-4">
              {project.description}
            </p>

            {/* Key highlights preview inside monumental horizontal panel */}
            {isHorizontal && project.highlights.length > 0 && (
              <ul className="hidden lg:grid grid-cols-1 gap-1.5 mb-5">
                {project.highlights.slice(0, 2).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#F5F7FF]/75 leading-relaxed"
                  >
                    <CheckCircle2
                      size={14}
                      className="mt-0.5 shrink-0"
                      style={{ color: auraAccent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            {/* Staggered tech badge highlights */}
            <div className="flex flex-wrap gap-1.5 mb-6">
              {project.technologies.map((tech, idx) => (
                <span
                  key={tech}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-md border transition-all duration-300"
                  style={{
                    color: isHovered ? "#FFFFFF" : "#F5F7FF",
                    borderColor: hexToRgba(
                      auraAccent,
                      isHovered ? 0.62 : 0.28
                    ),
                    backgroundColor: hexToRgba(
                      auraAccent,
                      isHovered ? 0.2 : 0.08
                    ),
                    transform: isHovered ? "translateY(-2px)" : "translateY(0px)",
                    transitionDelay: isHovered ? `${idx * 38}ms` : "0ms",
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Action buttons — strict honest links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-white/[0.06]">
              <Link
                href={`/projects/${project.id}`}
                data-cursor="button"
                onClick={() => playClick()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-lg text-[#05070B] transition-transform duration-200 hover:scale-[1.03]"
                style={{
                  backgroundColor: accent,
                  boxShadow: `0 0 22px ${hexToRgba(accent, 0.36)}`,
                }}
              >
                <ArrowUpRight size={14} />
                View Project
              </Link>

              {hasValidLive && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  onClick={() => playClick()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-lg border border-[#00D9FF]/35 text-[#00D9FF] hover:bg-[#00D9FF]/10 transition-colors duration-200"
                >
                  <ExternalLink size={13} />
                  Live Demo
                </a>
              )}

              {hasValidGithub ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="button"
                  onClick={() => playClick()}
                  aria-label={`${project.title} GitHub repository`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-lg border border-[#F5F7FF]/15 text-[#F5F7FF]/80 hover:border-[#F5F7FF]/40 hover:text-[#F5F7FF] hover:bg-white/[0.04] transition-all duration-200"
                >
                  <Github size={13} />
                  GitHub
                </a>
              ) : (
                <span
                  aria-label="Private repository"
                  className="inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-[#F5F7FF]/55"
                >
                  <Lock size={12} className="text-[#F5F7FF]/45" />
                  Private Repo
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
