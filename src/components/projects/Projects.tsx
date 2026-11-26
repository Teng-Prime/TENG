"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Cpu, Github, Radio } from "lucide-react";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import ProjectCard from "./ProjectCard";
import KineticText from "@/components/animations/KineticText";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";

const AvatarScene = dynamic(() => import("@/components/avatar/AvatarScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-24 h-24 rounded-full border border-[#00D9FF]/40 border-dashed animate-spin" />
    </div>
  ),
});

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type FilterType = "ALL" | "FULLSTACK" | "AI" | "DEVOPS";

const FILTER_TABS: FilterType[] = ["ALL", "FULLSTACK", "AI", "DEVOPS"];

const PROJECT_AURA_ACCENTS: Record<string, string> = {
  "01": "#FF8A3D",
  "02": "#855CFF",
  "03": "#00D9FF",
  "04": "#10B981",
};

function matchesFilter(project: Project, filter: FilterType): boolean {
  if (filter === "ALL") return true;
  return project.categoryFilter === filter.toLowerCase();
}

export default function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
  const [focusedProjectId, setFocusedProjectId] = useState<string>(
    projects[0]?.id ?? ""
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const { playHover, playClick, playWhoosh } = useSound();
  const { isDesktop, reducedMotion } = usePerformanceTier();

  const headingRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const pinWrapperRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardWrapperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressPctRef = useRef<HTMLSpanElement>(null);
  const horizontalTriggerRef = useRef<ScrollTrigger | null>(null);
  const lastSlideRef = useRef(0);

  const isHeadingInView = useInView(headingRef, { once: true, margin: "-80px" });

  const filteredProjects = projects.filter((project) =>
    matchesFilter(project, activeFilter)
  );
  const isAllFilter = activeFilter === "ALL";
  const allowHorizontalShowcase = isAllFilter && !reducedMotion;
  const isHorizontalCardVariant = allowHorizontalShowcase && isDesktop;

  const focusedProject =
    projects.find((p) => p.id === focusedProjectId) ?? projects[0];
  const dynamicAuraPrimary = focusedProject?.accentColor || "#1677FF";
  const dynamicAuraSecondary =
    (focusedProject && PROJECT_AURA_ACCENTS[focusedProject.number]) || "#855CFF";

  const handleConsoleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!consoleRef.current) return;
      const rect = consoleRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      setMousePos({ x, y });
    },
    []
  );

  const handleSelectTelemetry = useCallback(
    (project: Project) => {
      playClick();
      setFocusedProjectId(project.id);
      if (!matchesFilter(project, activeFilter)) {
        setActiveFilter("ALL");
      }
      const idx = projects.findIndex((p) => p.id === project.id);
      if (idx !== -1) {
        setActiveSlideIndex(idx);
      }
    },
    [activeFilter, playClick]
  );

  const handleFilterChange = useCallback(
    (tab: FilterType) => {
      if (tab === activeFilter) return;
      playClick();
      setActiveFilter(tab);
      const firstMatch = projects.find((p) => matchesFilter(p, tab));
      if (firstMatch) {
        setFocusedProjectId(firstMatch.id);
      }
      setActiveSlideIndex(0);
      lastSlideRef.current = 0;
    },
    [activeFilter, playClick]
  );

  const jumpToCard = useCallback(
    (index: number) => {
      playWhoosh();
      const targetProject = projects[index];
      if (targetProject) {
        setFocusedProjectId(targetProject.id);
      }
      setActiveSlideIndex(index);
      lastSlideRef.current = index;

      const st = horizontalTriggerRef.current;
      const trackEl = trackRef.current;
      const viewportEl = viewportRef.current;
      const cardEl = cardWrapperRefs.current[index];
      if (!st || !trackEl || !viewportEl || !cardEl) return;

      const maxShift = Math.max(1, trackEl.scrollWidth - viewportEl.clientWidth);
      const targetOffset =
        index === projects.length - 1
          ? maxShift
          : Math.min(maxShift, Math.max(0, cardEl.offsetLeft));
      const progress = Math.min(1, Math.max(0, targetOffset / maxShift));
      const targetY = Math.round(st.start + (st.end - st.start) * progress);

      if (!reducedMotion && typeof window !== "undefined" && window.__tengLenis) {
        window.__tengLenis.scrollTo(targetY, { duration: 0.9 });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    },
    [playWhoosh, reducedMotion]
  );

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [isHorizontalCardVariant]);

  useIsomorphicLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const pinEl = pinWrapperRef.current;
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;

    if (!allowHorizontalShowcase || !pinEl || !viewportEl || !trackEl) {
      if (trackEl) {
        gsap.set(trackEl, { clearProps: "transform,x" });
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      if (progressPctRef.current) {
        progressPctRef.current.textContent = "00%";
      }
      const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
      const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 200);
      return () => {
        cancelAnimationFrame(rafId);
        window.clearTimeout(timerId);
      };
    }

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getScrollDistance = () =>
          Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);

        const tween = gsap.to(trackEl, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pinEl,
            start: "top 76px",
            end: () => `+=${Math.max(600, getScrollDistance())}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              horizontalTriggerRef.current = self;
            },
            onUpdate: (self) => {
              horizontalTriggerRef.current = self;
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress})`;
              }
              if (progressPctRef.current) {
                progressPctRef.current.textContent = `${String(
                  Math.round(self.progress * 100)
                ).padStart(2, "0")}%`;
              }

              const dist = getScrollDistance();
              if (dist > 0) {
                const currentX = self.progress * dist;
                let closestIdx = 0;
                let minDelta = Infinity;
                cardWrapperRefs.current.forEach((cardEl, idx) => {
                  if (!cardEl) return;
                  const delta = Math.abs(cardEl.offsetLeft - currentX);
                  if (delta < minDelta) {
                    minDelta = delta;
                    closestIdx = idx;
                  }
                });

                if (lastSlideRef.current !== closestIdx) {
                  lastSlideRef.current = closestIdx;
                  setActiveSlideIndex(closestIdx);
                  const currentProj = projects[closestIdx];
                  if (currentProj) {
                    setFocusedProjectId(currentProj.id);
                  }
                }
              }
            },
          },
        });

        horizontalTriggerRef.current = tween.scrollTrigger ?? null;

        return () => {
          horizontalTriggerRef.current = null;
        };
      }
    );

    const refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 240);

    return () => {
      cancelAnimationFrame(refreshRaf);
      window.clearTimeout(refreshTimer);
      mm.revert();
      horizontalTriggerRef.current = null;
    };
  }, [allowHorizontalShowcase]);

  cardWrapperRefs.current = cardWrapperRefs.current.slice(
    0,
    filteredProjects.length
  );

  const leftTelemetry = projects.slice(0, 2);
  const rightTelemetry = projects.slice(2, 4);

  return (
    <section
      id="projects"
      className="relative py-28 md:py-36 overflow-x-clip"
      style={{ backgroundColor: "#080D18" }}
    >
      {/* Clipped background container so ambient orbs never bleed while pin:true remains unobstructed */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Subtle architectural background grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #F5F7FF 1px, transparent 1px), linear-gradient(to bottom, #F5F7FF 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        {/* Dynamic Ambient Radial Lighting synced to focused project */}
        <div
          className="absolute -top-40 -left-40 w-[640px] h-[640px] rounded-full blur-3xl opacity-20 transition-all duration-700"
          style={{
            background: `radial-gradient(circle, ${dynamicAuraPrimary} 0%, transparent 70%)`,
          }}
        />
        <div
          className="absolute bottom-0 -right-32 w-[600px] h-[600px] rounded-full blur-3xl opacity-15 transition-all duration-700"
          style={{
            background: `radial-gradient(circle, ${dynamicAuraSecondary} 0%, transparent 70%)`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* ── Section Heading ── */}
        <div ref={headingRef} className="mb-14">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={isHeadingInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4 mb-6"
          >
            <span className="font-mono text-[#00D9FF] text-xs sm:text-sm tracking-[0.28em] uppercase">
              03 — Selected Works
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-[#1677FF]/50 via-[#00D9FF]/25 to-transparent" />
          </motion.div>

          <div className="overflow-hidden">
            <h2
              className="font-display font-black text-[#F5F7FF] leading-[0.92] tracking-tight"
              style={{ fontSize: "clamp(2.85rem, 8.5vw, 7.5rem)" }}
            >
              <KineticText
                text="MADE TO"
                mode="chars"
                as="span"
                className="inline-block mr-3 sm:mr-5"
              />
              <motion.span
                initial={{ y: "90%", opacity: 0 }}
                animate={isHeadingInView ? { y: 0, opacity: 1 } : {}}
                transition={{
                  duration: 0.75,
                  delay: 0.16,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="inline-block"
                style={{
                  background:
                    "linear-gradient(135deg, #1677FF 0%, #00D9FF 55%, #855CFF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                MATTER.
              </motion.span>
            </h2>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={isHeadingInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.25, duration: 0.6 }}
            className="mt-6 text-[#F5F7FF]/60 text-base sm:text-lg max-w-2xl leading-relaxed"
          >
            Real-world platforms, desktop AI pipelines, multilingual publishing
            systems, and automated cloud architectures engineered for impact and
            scale.
          </motion.p>
        </div>

        {/* ── Holographic Project Command Strip (Avatar + Telemetry Nodes) ── */}
        <motion.div
          ref={consoleRef}
          onMouseMove={handleConsoleMouseMove}
          onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
          initial={{ opacity: 0, y: 28 }}
          animate={isHeadingInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-12 rounded-3xl border border-[#1677FF]/25 bg-[#05070B]/75 backdrop-blur-xl p-5 sm:p-7 overflow-hidden"
          style={{
            boxShadow:
              "0 20px 60px -20px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          {/* Console header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <Radio size={14} className="text-[#00D9FF] animate-pulse" />
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#00D9FF]">
                Holographic Project Command
              </span>
            </div>
            {focusedProject && (
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#F5F7FF]/55 hidden sm:inline">
                  Active Node:{" "}
                  <strong className="text-[#F5F7FF]">
                    {focusedProject.number} — {focusedProject.title}
                  </strong>
                </span>
                <Link
                  href={`/projects/${focusedProject.id}`}
                  data-cursor="button"
                  onClick={() => playClick()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider border border-[#00D9FF]/40 bg-[#00D9FF]/10 text-[#00D9FF] hover:bg-[#00D9FF]/20 transition-colors"
                >
                  Inspect {focusedProject.number}
                  <ArrowUpRight size={12} />
                </Link>
              </div>
            )}
          </div>

          {/* Telemetry layout: Left Nodes | Avatar Core | Right Nodes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-5">
            {/* Left Telemetry Nodes (01 & 02) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {leftTelemetry.map((proj) => {
                const isSelected = focusedProjectId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    data-cursor="button"
                    onClick={() => handleSelectTelemetry(proj)}
                    onMouseEnter={() => {
                      setFocusedProjectId(proj.id);
                      playHover();
                    }}
                    className={`text-left rounded-2xl border p-4 transition-all duration-300 ${
                      isSelected
                        ? "bg-white/[0.06]"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.04]"
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: proj.accentColor,
                            boxShadow: `0 0 24px ${proj.accentColor}2A`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="font-mono text-xs font-bold tracking-widest"
                        style={{ color: proj.accentColor }}
                      >
                        NODE // {proj.number}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-[#F5F7FF]/45">
                        {proj.categoryFilter}
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm text-[#F5F7FF] truncate">
                      {proj.title}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {proj.technologies.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] text-[#F5F7FF]/65"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Center Holographic Avatar */}
            <div
              data-cursor="explore"
              className="lg:col-span-4 relative flex items-center justify-center h-56 sm:h-64"
            >
              <div
                className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-40 transition-all duration-700"
                style={{
                  background: `radial-gradient(circle, ${dynamicAuraPrimary}66 0%, transparent 70%)`,
                }}
              />
              <div className="pointer-events-none absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-[#00D9FF]/25 border-dashed animate-[spin_22s_linear_infinite]" />
              <div className="relative w-full h-full">
                <AvatarScene
                  variant="projects"
                  mouseX={mousePos.x}
                  mouseY={mousePos.y}
                  className="w-full h-full"
                />
              </div>
              <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080D18]/85 border border-white/10 text-[10px] font-mono uppercase tracking-widest text-[#F5F7FF]/70 whitespace-nowrap">
                <Cpu size={11} className="text-[#00D9FF]" />
                {projects.length} Systems Online
              </div>
            </div>

            {/* Right Telemetry Nodes (03 & 04) */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {rightTelemetry.map((proj) => {
                const isSelected = focusedProjectId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    data-cursor="button"
                    onClick={() => handleSelectTelemetry(proj)}
                    onMouseEnter={() => {
                      setFocusedProjectId(proj.id);
                      playHover();
                    }}
                    className={`text-left rounded-2xl border p-4 transition-all duration-300 ${
                      isSelected
                        ? "bg-white/[0.06]"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.04]"
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: proj.accentColor,
                            boxShadow: `0 0 24px ${proj.accentColor}2A`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="font-mono text-xs font-bold tracking-widest"
                        style={{ color: proj.accentColor }}
                      >
                        NODE // {proj.number}
                      </span>
                      <span className="text-[10px] font-mono uppercase text-[#F5F7FF]/45">
                        {proj.categoryFilter}
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm text-[#F5F7FF] truncate">
                      {proj.title}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {proj.technologies.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.04] text-[#F5F7FF]/65"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ── Filter Tabs ── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={isHeadingInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.35, duration: 0.55 }}
          className="flex flex-wrap items-center gap-3 mb-10"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTER_TABS.map((tab) => {
            const count = projects.filter((p) => matchesFilter(p, tab)).length;
            const isActive = activeFilter === tab;

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                data-cursor="button"
                aria-selected={isActive}
                onMouseEnter={() => playHover()}
                onClick={() => handleFilterChange(tab)}
                className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-mono tracking-widest uppercase border transition-colors duration-300 ${
                  isActive
                    ? "text-[#F5F7FF] border-[#1677FF]"
                    : "text-[#F5F7FF]/55 border-white/10 hover:text-[#F5F7FF] hover:border-[#00D9FF]/40 bg-white/[0.02]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#1677FF] to-[#00D9FF]/80 shadow-[0_0_24px_rgba(22,119,255,0.45)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {tab}
                  <span
                    className={`text-[11px] ${
                      isActive ? "text-[#F5F7FF]/90" : "text-[#F5F7FF]/35"
                    }`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </span>
              </button>
            );
          })}
        </motion.div>

        {/* ── Showcase Host (permanently mounted so ScrollTrigger pin-spacer stays React-safe) ── */}
        <div>
          <div ref={pinWrapperRef} className="relative">
            {/* Horizontal Gallery Progress HUD — Desktop ALL mode only */}
            {allowHorizontalShowcase && (
              <div className="hidden lg:flex items-center justify-between gap-6 mb-5 px-5 py-3.5 rounded-2xl border border-white/10 bg-[#05070B]/85 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse transition-colors duration-500"
                    style={{
                      backgroundColor: dynamicAuraPrimary,
                      boxShadow: `0 0 12px ${dynamicAuraPrimary}`,
                    }}
                  />
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[#00D9FF]">
                    SCROLL HORIZONTALLY
                    <ArrowRight size={14} className="animate-pulse" />
                  </span>
                </div>

                {/* Progress Track */}
                <div className="flex-1 flex items-center gap-3 max-w-md">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      ref={progressBarRef}
                      className="h-full w-full origin-left rounded-full"
                      style={{
                        transform: "scaleX(0)",
                        background:
                          "linear-gradient(90deg, #1677FF 0%, #00D9FF 55%, #855CFF 100%)",
                      }}
                    />
                  </div>
                  <span
                    ref={progressPctRef}
                    className="font-mono text-[11px] text-[#F5F7FF]/60 w-9 text-right tabular-nums"
                  >
                    00%
                  </span>
                </div>

                {/* Clickable 01-04 Jump Pills */}
                <div
                  className="flex items-center gap-2 shrink-0"
                  aria-label="Jump to project panel"
                >
                  {projects.map((proj, idx) => {
                    const isActivePill = activeSlideIndex === idx;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        data-cursor="button"
                        onClick={() => jumpToCard(idx)}
                        onMouseEnter={() => {
                          playHover();
                          setFocusedProjectId(proj.id);
                        }}
                        aria-label={`Jump to project ${proj.number}: ${proj.title}`}
                        className={`px-3 py-1.5 rounded-full font-mono text-xs tracking-widest border transition-all duration-300 ${
                          isActivePill
                            ? "text-[#05070B] font-bold"
                            : "text-[#F5F7FF]/60 border-white/10 bg-white/[0.03] hover:text-[#F5F7FF] hover:border-white/30"
                        }`}
                        style={
                          isActivePill
                            ? {
                                backgroundColor: proj.accentColor,
                                borderColor: proj.accentColor,
                                boxShadow: `0 0 18px ${proj.accentColor}66`,
                              }
                            : undefined
                        }
                      >
                        {proj.number}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Viewport Container */}
            <div
              ref={viewportRef}
              className={
                allowHorizontalShowcase ? "lg:overflow-hidden lg:py-2" : ""
              }
            >
              <div
                ref={trackRef}
                className={
                  allowHorizontalShowcase
                    ? "grid grid-cols-1 md:grid-cols-2 gap-8 lg:flex lg:flex-nowrap lg:items-stretch lg:gap-8 lg:w-max lg:pr-12"
                    : `grid gap-8 ${
                        filteredProjects.length === 1
                          ? "grid-cols-1 lg:grid-cols-12"
                          : "grid-cols-1 md:grid-cols-2"
                      }`
                }
              >
                {filteredProjects.map((project, idx) => (
                  <div
                    key={project.id}
                    ref={(el) => {
                      cardWrapperRefs.current[idx] = el;
                    }}
                    className={
                      allowHorizontalShowcase
                        ? "lg:w-[72vw] lg:max-w-[920px] lg:shrink-0"
                        : filteredProjects.length === 1
                        ? "lg:col-span-8"
                        : ""
                    }
                  >
                    <ProjectCard
                      project={project}
                      totalCount={projects.length}
                      large={project.featured}
                      variant={isHorizontalCardVariant ? "horizontal" : "grid"}
                      highlighted={focusedProjectId === project.id}
                      onHoverStart={(id) => {
                        setFocusedProjectId(id);
                        const foundIdx = projects.findIndex((p) => p.id === id);
                        if (foundIdx !== -1 && !allowHorizontalShowcase) {
                          setActiveSlideIndex(foundIdx);
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {filteredProjects.length === 0 && (
              <div className="text-center py-20 rounded-2xl border border-white/10 bg-white/[0.02] text-[#F5F7FF]/45 font-mono text-sm">
                No projects found for filter &ldquo;{activeFilter}&rdquo;.
              </div>
            )}
          </div>
        </div>

        {/* ── Bottom GitHub CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="mt-16 text-center"
        >
          <p className="text-[#F5F7FF]/45 font-mono text-xs mb-4 tracking-[0.25em] uppercase">
            Explore More Code &amp; Experiments
          </p>
          <a
            href={profile.social.github}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="button"
            onMouseEnter={() => playHover()}
            onClick={() => playClick()}
            className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full border border-[#1677FF]/40 text-[#00D9FF] font-semibold text-sm hover:bg-[#1677FF]/10 hover:border-[#00D9FF] transition-all duration-300"
          >
            <Github size={16} />
            View all on GitHub
            <ArrowUpRight size={15} />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
