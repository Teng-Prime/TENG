"use client";

import {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
} from "react";
import { motion, AnimatePresence, useInView, Variants } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skills, type Skill, type SkillCategory } from "@/data/skills";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";
import SkillOrbit from "./SkillOrbit";

/* ─────────────────── category color map ─────────────────── */
const CAT_COLORS: Record<
  string,
  { accent: string; glow: string; border: string; label: string }
> = {
  frontend: {
    accent: "#1677FF",
    glow: "rgba(22,119,255,0.35)",
    border: "rgba(22,119,255,0.45)",
    label: "Frontend",
  },
  backend: {
    accent: "#00D9FF",
    glow: "rgba(0,217,255,0.35)",
    border: "rgba(0,217,255,0.45)",
    label: "Backend",
  },
  devops: {
    accent: "#855CFF",
    glow: "rgba(133,92,255,0.35)",
    border: "rgba(133,92,255,0.45)",
    label: "DevOps",
  },
  ai: {
    accent: "#22C55E",
    glow: "rgba(34,197,94,0.35)",
    border: "rgba(34,197,94,0.45)",
    label: "AI & Auto",
  },
  security: {
    accent: "#F97316",
    glow: "rgba(249,115,22,0.35)",
    border: "rgba(249,115,22,0.45)",
    label: "Security",
  },
};

const ICON_SHORT: Record<string, string> = {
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

const LEVEL_NAMES: Record<number, string> = {
  1: "Explorer",
  2: "Foundational",
  3: "Proficient",
  4: "Advanced",
  5: "Expert",
};

/* Deterministic particle scatter offsets so SSR & hydration remain consistent */
const PARTICLE_OFFSETS: Array<{ x: number; y: number }> = [
  { x: -54, y: 42 },
  { x: 48, y: -38 },
  { x: -34, y: -48 },
  { x: 62, y: 34 },
  { x: -64, y: -18 },
  { x: 36, y: 52 },
  { x: 18, y: -56 },
  { x: -46, y: 28 },
];

function getSkillGlyph(skill: Skill): string {
  if (!/^[a-z0-9_-]+$/i.test(skill.icon)) {
    return skill.icon;
  }
  return (
    ICON_SHORT[skill.icon.toLowerCase()] ??
    skill.name.slice(0, 2).toUpperCase()
  );
}

/* ─────────────────── progress ring ─────────────────── */
function ProgressRing({
  level,
  color,
  size = 52,
  reducedMotion = false,
}: {
  level: number;
  color: string;
  size?: number;
  reducedMotion?: boolean;
}) {
  const strokeWidth = 3;
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const filled = (level / 5) * circ;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="absolute inset-0 -rotate-90 pointer-events-none"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={
          reducedMotion
            ? { strokeDashoffset: circ - filled }
            : { strokeDashoffset: circ }
        }
        animate={{ strokeDashoffset: circ - filled }}
        transition={{
          duration: reducedMotion ? 0 : 0.9,
          ease: "easeOut",
          delay: reducedMotion ? 0 : 0.15,
        }}
      />
    </svg>
  );
}

/* ─────────────────── single skill chip ─────────────────── */
function SkillChip({
  skill,
  catId,
  index,
  reducedMotion,
  onHover,
}: {
  skill: Skill;
  catId: string;
  index: number;
  reducedMotion: boolean;
  onHover: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const colors = CAT_COLORS[catId] ?? CAT_COLORS.frontend;
  const floatDelay = `${(index % 6) * 0.4}s`;
  const glyph = getSkillGlyph(skill);
  const levelLabel = LEVEL_NAMES[skill.level] ?? "Proficient";
  const dots = Array.from({ length: 5 }, (_, i) => i < skill.level);

  return (
    <motion.div
      whileHover={reducedMotion ? undefined : { scale: 1.05, y: -4 }}
      onMouseEnter={() => {
        setHovered(true);
        onHover();
      }}
      onMouseLeave={() => setHovered(false)}
      data-cursor="explore"
      className="relative group cursor-default"
      style={
        reducedMotion
          ? undefined
          : {
              animation: "skillFloat 3.6s ease-in-out infinite",
              animationDelay: floatDelay,
            }
      }
    >
      <div
        className="relative rounded-2xl p-4 flex flex-col items-center gap-2.5 transition-all duration-300"
        style={{
          background: hovered
            ? "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))"
            : "rgba(255,255,255,0.04)",
          border: `1.5px solid ${
            hovered ? colors.border : "rgba(255,255,255,0.09)"
          }`,
          boxShadow: hovered ? `0 8px 32px ${colors.glow}` : "none",
          minWidth: 122,
        }}
      >
        {/* circular badge + progress ring */}
        <div
          className="relative flex items-center justify-center rounded-full"
          style={{
            width: 52,
            height: 52,
            background: hovered ? `${colors.accent}1a` : "rgba(255,255,255,0.03)",
          }}
        >
          <ProgressRing
            level={skill.level}
            color={colors.accent}
            size={52}
            reducedMotion={reducedMotion}
          />
          <span className="text-base font-bold text-white leading-none select-none z-10">
            {glyph}
          </span>
        </div>

        {/* skill name */}
        <span className="text-xs font-semibold text-white/85 text-center leading-tight">
          {skill.name}
        </span>

        {/* level dots */}
        <div className="flex gap-1">
          {dots.map((filled, i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full transition-shadow duration-300"
              style={{
                background: filled ? colors.accent : "rgba(255,255,255,0.15)",
                boxShadow: filled ? `0 0 6px ${colors.accent}` : "none",
              }}
            />
          ))}
        </div>

        {/* subtle hover expand details */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden w-full text-center"
            >
              <div className="pt-1.5 mt-0.5 border-t border-white/10 text-[10px] font-mono tracking-wide">
                <span style={{ color: colors.accent }}>{levelLabel}</span>
                <span className="text-white/40"> · {skill.level}/5</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ─────────────────── geometric constellation SVG network ─────────────────── */

interface NodePoint {
  x: number;
  y: number;
}

interface ConstellationEdge {
  id: string;
  a: NodePoint;
  b: NodePoint;
  index: number;
}

function buildConstellationEdges(points: NodePoint[]): ConstellationEdge[] {
  if (points.length < 2) return [];
  const edgeKeys = new Set<string>();
  const edges: ConstellationEdge[] = [];

  const addEdge = (i: number, j: number) => {
    const lo = Math.min(i, j);
    const hi = Math.max(i, j);
    const key = `${lo}-${hi}`;
    if (lo === hi || edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({
      id: key,
      a: points[lo],
      b: points[hi],
      index: edges.length,
    });
  };

  // Connect each node to its closest 2 spatial neighbors to form geometric constellation links
  points.forEach((p, i) => {
    const sorted = points
      .map((other, j) => ({
        j,
        dist: Math.hypot(other.x - p.x, other.y - p.y),
      }))
      .filter((entry) => entry.j !== i)
      .sort((u, v) => u.dist - v.dist);

    sorted.slice(0, 2).forEach((neighbor) => {
      addEdge(i, neighbor.j);
    });
  });

  // Ensure sequential chain continuity across nearby nodes
  for (let i = 0; i < points.length - 1; i++) {
    const dist = Math.hypot(
      points[i + 1].x - points[i].x,
      points[i + 1].y - points[i].y
    );
    if (dist < 340) {
      addEdge(i, i + 1);
    }
  }

  return edges;
}

function ConstellationNetwork({
  points,
  size,
  accent,
  reducedMotion,
  enableGlow,
}: {
  points: NodePoint[];
  size: { width: number; height: number };
  accent: string;
  reducedMotion: boolean;
  enableGlow: boolean;
}) {
  const edges = useMemo(() => buildConstellationEdges(points), [points]);

  if (size.width === 0 || size.height === 0 || points.length === 0) {
    return null;
  }

  return (
    <svg
      viewBox={`0 0 ${size.width} ${size.height}`}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      aria-hidden
    >
      <defs>
        {enableGlow && (
          <filter
            id="constellation-pulse-glow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* Geometric constellation edges */}
      {edges.map((edge) => (
        <g key={`${accent}-${edge.id}`}>
          {/* Static dashed geometric lattice line */}
          <line
            x1={edge.a.x}
            y1={edge.a.y}
            x2={edge.b.x}
            y2={edge.b.y}
            stroke={accent}
            strokeOpacity={0.22}
            strokeWidth={1.15}
            strokeDasharray="4 6"
            className={reducedMotion ? undefined : "constellation-dash-flow"}
          />

          {/* Glowing energy pulse traveling along edge */}
          {!reducedMotion && (
            <line
              x1={edge.a.x}
              y1={edge.a.y}
              x2={edge.b.x}
              y2={edge.b.y}
              pathLength={100}
              stroke={accent}
              strokeOpacity={0.85}
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeDasharray="16 84"
              filter={enableGlow ? "url(#constellation-pulse-glow)" : undefined}
              className="constellation-energy-pulse"
              style={{
                animationDelay: `${(edge.index % 6) * 0.42}s`,
              }}
            />
          )}
        </g>
      ))}

      {/* Constellation star anchor vertices centered beneath each node */}
      {points.map((pt, idx) => (
        <g key={idx}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r={6}
            fill="none"
            stroke={accent}
            strokeOpacity={0.24}
            strokeWidth={1}
          />
          <circle
            cx={pt.x}
            cy={pt.y}
            r={2.2}
            fill={accent}
            fillOpacity={0.65}
          />
        </g>
      ))}
    </svg>
  );
}

/* ─────────────────── constellation grid (owns GSAP entrance) ─────────────────── */

function ConstellationGrid({
  categoryId,
  categorySkills,
  accent,
  immediateEnter,
  reducedMotion,
  enableGlow,
  onNodeHover,
}: {
  categoryId: string;
  categorySkills: Skill[];
  accent: string;
  immediateEnter: boolean;
  reducedMotion: boolean;
  enableGlow: boolean;
  onNodeHover: () => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [points, setPoints] = useState<NodePoint[]>([]);
  const [bounds, setBounds] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const measurePositions = useCallback(() => {
    const container = gridRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const measured: NodePoint[] = [];

    nodeRefs.current.slice(0, categorySkills.length).forEach((el) => {
      if (!el) return;
      // offsetLeft/offsetTop are unaffected by GSAP transforms, giving exact locked node centers
      measured.push({
        x: el.offsetLeft + el.offsetWidth / 2,
        y: el.offsetTop + el.offsetHeight / 2,
      });
    });

    setBounds({ width, height });
    setPoints(measured);
  }, [categorySkills.length]);

  useLayoutEffect(() => {
    measurePositions();
    const container = gridRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      measurePositions();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [measurePositions]);

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced || !gridRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const nodes = nodeRefs.current
        .slice(0, categorySkills.length)
        .filter((el): el is HTMLDivElement => el !== null);

      if (nodes.length === 0) return;

      const triggerConfig = immediateEnter
        ? undefined
        : {
            trigger: gridRef.current,
            start: "top 86%",
            once: true,
          };

      gsap.fromTo(
        nodes,
        {
          x: (i: number) => PARTICLE_OFFSETS[i % PARTICLE_OFFSETS.length].x,
          y: (i: number) => PARTICLE_OFFSETS[i % PARTICLE_OFFSETS.length].y,
          scale: 0.55,
          opacity: 0,
          filter: "blur(8px)",
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.72,
          stagger: 0.055,
          ease: "back.out(1.2)",
          clearProps: "filter,transform",
          scrollTrigger: triggerConfig,
        }
      );

      // Particle arrival flare sparks locking into each node
      const sparks = gridRef.current?.querySelectorAll<HTMLElement>(
        ".constellation-particle-spark"
      );
      if (sparks && sparks.length > 0) {
        gsap.fromTo(
          sparks,
          { scale: 1.5, opacity: 0.9 },
          {
            scale: 0.5,
            opacity: 0,
            duration: 0.65,
            stagger: 0.055,
            delay: 0.12,
            ease: "power2.out",
            scrollTrigger: triggerConfig,
          }
        );
      }
    }, gridRef);

    return () => ctx.revert();
  }, [categoryId, categorySkills.length, immediateEnter, reducedMotion]);

  return (
    <div ref={gridRef} className="relative min-h-[280px] p-2">
      <ConstellationNetwork
        points={points}
        size={bounds}
        accent={accent}
        reducedMotion={reducedMotion}
        enableGlow={enableGlow}
      />

      <div className="relative z-10 flex flex-wrap gap-4">
        {categorySkills.map((skill, i) => (
          <div
            key={skill.name}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            className="relative will-change-transform"
          >
            {/* Particle lock-in spark overlay */}
            <span
              aria-hidden
              className="constellation-particle-spark pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full opacity-0 z-20"
              style={{
                background: `radial-gradient(circle, ${accent}cc 0%, transparent 70%)`,
              }}
            />
            <SkillChip
              skill={skill}
              catId={categoryId}
              index={i}
              reducedMotion={reducedMotion}
              onHover={onNodeHover}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── tab button ─────────────────── */
function TabButton({
  cat,
  active,
  onClick,
  onHover,
}: {
  cat: SkillCategory;
  active: boolean;
  onClick: () => void;
  onHover: () => void;
}) {
  const colors = CAT_COLORS[cat.id] ?? CAT_COLORS.frontend;
  return (
    <button
      type="button"
      data-cursor="button"
      onClick={onClick}
      onMouseEnter={onHover}
      className="relative px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 outline-none"
      style={{
        background: active ? `${colors.accent}22` : "rgba(255,255,255,0.04)",
        border: `1.5px solid ${active ? colors.border : "rgba(255,255,255,0.1)"}`,
        color: active ? colors.accent : "rgba(255,255,255,0.55)",
        boxShadow: active ? `0 0 18px ${colors.glow}` : "none",
      }}
    >
      {active && (
        <motion.div
          layoutId="skillsTabHighlight"
          className="absolute inset-0 rounded-full"
          style={{ background: `${colors.accent}18` }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        />
      )}
      <span className="relative z-10">{cat.label}</span>
    </button>
  );
}

/* ─────────────────── main ─────────────────── */

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.4, 0.25, 1] },
  },
};

export function Skills() {
  const [activeId, setActiveId] = useState<string>(skills[0].id);
  const [hasSwitchedCategory, setHasSwitchedCategory] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const titleTextRef = useRef<HTMLHeadingElement>(null);

  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });
  const { playHover, playClick } = useSound();
  const { tier, reducedMotion } = usePerformanceTier();

  const activeCategory = skills.find((c) => c.id === activeId) ?? skills[0];
  const colors = CAT_COLORS[activeId] ?? CAT_COLORS.frontend;

  const handleSelectCategory = useCallback(
    (id: string) => {
      if (id === activeId) return;
      playClick();
      setHasSwitchedCategory(true);
      setActiveId(id);
    },
    [activeId, playClick]
  );

  // GSAP ScrollTrigger header masked kinetic reveal
  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced || !titleWrapRef.current || !titleTextRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleTextRef.current,
        {
          clipPath: "inset(0 100% 0 0)",
          y: 28,
          opacity: 0,
        },
        {
          clipPath: "inset(0 0% 0 0)",
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power4.out",
          scrollTrigger: {
            trigger: titleWrapRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <>
      <style>{`
        @keyframes skillFloat {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes constellationDashFlow {
          from { stroke-dashoffset: 20; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes constellationPulseTravel {
          0%   { stroke-dashoffset: 100; opacity: 0.25; }
          35%  { opacity: 0.95; }
          100% { stroke-dashoffset: -16; opacity: 0.2; }
        }
        .constellation-dash-flow {
          animation: constellationDashFlow 2.4s linear infinite;
        }
        .constellation-energy-pulse {
          animation: constellationPulseTravel 2.6s linear infinite;
        }
      `}</style>

      <section
        id="skills"
        ref={sectionRef}
        className="relative min-h-screen py-24 overflow-hidden"
        style={{
          background:
            "linear-gradient(160deg,#080D18 0%,#05070B 50%,#101522 100%)",
        }}
      >
        {/* Background ambient glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-15"
            style={{
              background: `radial-gradient(circle,${colors.accent},transparent)`,
              transition: "background 0.8s ease",
            }}
          />
          <div
            className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-3xl opacity-10"
            style={{
              background: "radial-gradient(circle,#855CFF,transparent)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          {/* ── Header ── */}
          <div ref={headerRef} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <KineticText
                text="TECH STACK"
                mode="tracking"
                as="span"
                className="text-xs font-semibold tracking-[0.25em] text-cyan-400 uppercase"
              />
            </div>

            <div ref={titleWrapRef} className="overflow-hidden mb-4">
              <h2
                ref={titleTextRef}
                className="text-5xl lg:text-7xl font-black text-transparent bg-clip-text will-change-transform"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg,#F5F7FF 0%,#00D9FF 60%,#855CFF 100%)",
                }}
              >
                MY TECH UNIVERSE.
              </h2>
            </div>

            <motion.p
              variants={headingVariants}
              initial={reducedMotion ? "visible" : "hidden"}
              animate={headerInView || reducedMotion ? "visible" : "hidden"}
              transition={{ delay: reducedMotion ? 0 : 0.2 }}
              className="text-white/50 max-w-xl mx-auto"
            >
              Every tool in my arsenal — from frontend pixels to cloud
              infrastructure and AI automation — mastered to build the future.
            </motion.p>
          </div>

          {/* ── Orbit visual + category skills constellation ── */}
          <div className="grid lg:grid-cols-[364px_1fr] gap-10 lg:gap-12 items-start mb-12">
            {/* Interactive 3D-like orbit visual (scaled responsively via usePerformanceTier) */}
            <div className="flex justify-center overflow-visible">
              <SkillOrbit
                activeColor={colors.accent}
                activeSkills={activeCategory.skills}
                categoryLabel={activeCategory.label}
              />
            </div>

            {/* Right side: tabs + constellation chips + level bar */}
            <div>
              {/* Filter buttons */}
              <div className="flex flex-wrap gap-2 mb-8">
                {skills.map((cat) => (
                  <TabButton
                    key={cat.id}
                    cat={cat}
                    active={activeId === cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                    onHover={() => playHover()}
                  />
                ))}
              </div>

              {/* Particle-to-constellation skill nodes + real geometric SVG pulse network */}
              <ConstellationGrid
                key={activeId}
                categoryId={activeId}
                categorySkills={activeCategory.skills}
                accent={colors.accent}
                immediateEnter={hasSwitchedCategory}
                reducedMotion={reducedMotion}
                enableGlow={tier !== "low"}
                onNodeHover={() => playHover()}
              />

              {/* Category proficiency breakdown bar */}
              <motion.div
                key={`bar-${activeId}`}
                initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.45 }}
                className="mt-8 rounded-2xl p-5 border border-white/10"
                style={{ background: "rgba(255,255,255,0.03)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-sm font-semibold"
                    style={{ color: colors.accent }}
                  >
                    {activeCategory.label}
                  </span>
                  <span className="text-xs text-white/40">
                    {activeCategory.skills.length} skills
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {activeCategory.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10"
                      title={`${skill.name} — Level ${skill.level}/5`}
                    >
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: colors.accent }}
                        initial={
                          reducedMotion
                            ? { width: `${(skill.level / 5) * 100}%` }
                            : { width: 0 }
                        }
                        animate={{ width: `${(skill.level / 5) * 100}%` }}
                        transition={{
                          duration: reducedMotion ? 0 : 0.75,
                          ease: "easeOut",
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 mt-1.5">
                  {activeCategory.skills.map((skill) => (
                    <span
                      key={skill.name}
                      className="flex-1 text-center text-[10px] text-white/35 truncate"
                    >
                      {skill.name.split(" ")[0]}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          {/* ── All-category overview strip ── */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-8">
            {skills.map((cat) => {
              const c = CAT_COLORS[cat.id] ?? CAT_COLORS.frontend;
              const avg =
                cat.skills.reduce((s, sk) => s + sk.level, 0) /
                cat.skills.length;
              return (
                <button
                  type="button"
                  key={cat.id}
                  data-cursor="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  onMouseEnter={() => playHover()}
                  className="rounded-xl p-4 border transition-all duration-300 text-left"
                  style={{
                    background:
                      activeId === cat.id
                        ? `${c.accent}18`
                        : "rgba(255,255,255,0.03)",
                    borderColor:
                      activeId === cat.id ? c.border : "rgba(255,255,255,0.08)",
                  }}
                >
                  <p
                    className="text-xs font-semibold mb-2"
                    style={{ color: c.accent }}
                  >
                    {cat.label}
                  </p>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(avg / 5) * 100}%`,
                        background: c.accent,
                        boxShadow: `0 0 6px ${c.glow}`,
                      }}
                    />
                  </div>
                  <p className="text-[10px] text-white/40 mt-1.5">
                    {cat.skills.length} skills · avg {avg.toFixed(1)}/5
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export default Skills;
