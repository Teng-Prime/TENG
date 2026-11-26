"use client";

import { useRef, useEffect, useState, useCallback, type RefObject } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, Variants } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Cpu, Calendar, Zap } from "lucide-react";
import { profile } from "@/data/profile";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";

const AvatarScene = dynamic(() => import("@/components/avatar/AvatarScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div
        className="w-36 h-36 rounded-full animate-pulse"
        style={{
          background:
            "radial-gradient(circle, rgba(0,217,255,0.5) 0%, rgba(22,119,255,0.3) 45%, transparent 72%)",
          boxShadow: "0 0 60px rgba(22,119,255,0.45)",
        }}
      />
    </div>
  ),
});

/* ─────────────────────────── helpers ─────────────────────────── */

function useCounter(target: number, duration = 1800, start = false, reducedMotion = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (reducedMotion) {
      setCount(target);
      return;
    }
    let startTime: number | null = null;
    let rafId = 0;

    const tick = (ts: number) => {
      if (startTime === null) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, target, duration, reducedMotion]);
  return count;
}

const STAT_ICONS: Record<string, typeof Layers> = {
  Layers,
  Cpu,
  Calendar,
  Zap,
};

/* ─────────────────────────── stat card ─────────────────────────── */

interface StatMeta {
  label: string;
  value: string;
  icon: string;
}

function StatCard({
  stat,
  index,
  reducedMotion,
}: {
  stat: StatMeta;
  index: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const { playHover } = useSound();

  // Parse numeric prefix so we can animate numeric stats while keeping text stats intact
  const numeric = parseInt(stat.value.replace(/\D/g, ""), 10);
  const suffix = stat.value.replace(/\d/g, "");
  const isNumeric = !isNaN(numeric) && /^\d/.test(stat.value.trim());
  const count = useCounter(
    isNumeric ? numeric : 0,
    1800,
    inView && isNumeric,
    reducedMotion
  );
  const Icon = STAT_ICONS[stat.icon] ?? Zap;

  return (
    <motion.div
      ref={ref}
      initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : index * 0.12 }}
      onMouseEnter={() => playHover()}
      className="relative group rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 overflow-hidden hover:border-blue-500/40 transition-colors duration-300"
    >
      {/* glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_0%,rgba(22,119,255,0.16),transparent_70%)]" />

      <div className="relative z-10 flex items-center justify-between mb-2">
        <p className="text-xs uppercase tracking-widest text-white/40">
          {stat.label}
        </p>
        <Icon className="w-4 h-4 text-blue-400/70 group-hover:text-cyan-400 transition-colors duration-300" />
      </div>
      <p className="relative z-10 text-2xl sm:text-3xl font-black text-white">
        {isNumeric ? (
          <>
            {count}
            {suffix}
          </>
        ) : (
          stat.value
        )}
      </p>
    </motion.div>
  );
}

/* ─────────────────────────── avatar visual ─────────────────────────── */

interface AvatarVisualProps {
  mouse: { x: number; y: number };
  reducedMotion: boolean;
  card1ParallaxRef: RefObject<HTMLDivElement>;
  card2ParallaxRef: RefObject<HTMLDivElement>;
  card3ParallaxRef: RefObject<HTMLDivElement>;
}

function AvatarVisual({
  mouse,
  reducedMotion,
  card1ParallaxRef,
  card2ParallaxRef,
  card3ParallaxRef,
}: AvatarVisualProps) {
  return (
    <div className="relative w-full max-w-sm mx-auto select-none">
      {/* tall holographic chamber card */}
      <div
        data-cursor="explore"
        className="relative rounded-3xl overflow-hidden group/chamber"
        style={{
          background: "linear-gradient(160deg,#0d1626 0%,#050a12 100%)",
          border: "1.5px solid rgba(22,119,255,0.5)",
          boxShadow:
            "0 0 40px rgba(22,119,255,0.25), 0 0 80px rgba(22,119,255,0.08), inset 0 0 60px rgba(0,217,255,0.04)",
          height: "520px",
        }}
      >
        {/* holographic grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="about-holo-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="#1677FF"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#about-holo-grid)" />
        </svg>

        {/* ambient blue energy orb backdrop */}
        <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <motion.div
            animate={
              reducedMotion
                ? undefined
                : { scale: [1, 1.08, 1], opacity: [0.65, 0.95, 0.65] }
            }
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{
              width: 240,
              height: 240,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(0,217,255,0.38) 0%, rgba(22,119,255,0.22) 45%, transparent 72%)",
              boxShadow:
                "0 0 60px rgba(22,119,255,0.45), 0 0 120px rgba(0,217,255,0.18)",
            }}
          />
        </div>

        {/* concentric rings */}
        {[230, 290, 350].map((size, i) => (
          <motion.div
            key={size}
            className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-500/20 pointer-events-none"
            style={{
              width: size,
              height: size,
              borderStyle: i === 1 ? "dashed" : "solid",
            }}
            animate={
              reducedMotion
                ? undefined
                : { rotate: i % 2 === 0 ? 360 : -360 }
            }
            transition={{
              duration: 12 + i * 4,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}

        {/* 3D Digital Identity Avatar Scene */}
        <div className="absolute inset-x-3 top-5 bottom-28 z-10">
          <AvatarScene
            variant="about"
            mouseX={mouse.x}
            mouseY={mouse.y}
            className="w-full h-full"
          />
        </div>

        {/* TENG identity nameplate */}
        <div className="absolute bottom-8 left-0 right-0 z-20 flex flex-col items-center pointer-events-none">
          <span
            className="text-5xl font-black tracking-[0.3em] text-transparent bg-clip-text"
            style={{
              backgroundImage:
                "linear-gradient(135deg,#1677FF,#00D9FF,#855CFF)",
            }}
          >
            TENG
          </span>
          <span className="text-xs tracking-[0.4em] text-white/45 mt-1 uppercase">
            Think · Build · Innovate
          </span>
        </div>

        {/* scan line sweep */}
        {!reducedMotion && (
          <motion.div
            className="absolute left-0 right-0 h-px z-20 pointer-events-none bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
            animate={{ top: ["0%", "100%"] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
          />
        )}

        {/* interactive rim shimmer on chamber hover */}
        <div
          className="absolute inset-0 rounded-3xl opacity-0 group-hover/chamber:opacity-100 transition-opacity duration-500 pointer-events-none z-20"
          style={{
            boxShadow: "inset 0 0 38px rgba(0,217,255,0.16)",
          }}
        />

        {/* corner accents */}
        {[
          "top-4 left-4 border-t border-l",
          "top-4 right-4 border-t border-r",
          "bottom-4 left-4 border-b border-l",
          "bottom-4 right-4 border-b border-r",
        ].map((cls) => (
          <div
            key={cls}
            className={`absolute w-6 h-6 border-blue-400/60 z-20 pointer-events-none ${cls}`}
          />
        ))}
      </div>

      {/* floating info cards — outer wrapper owns GSAP scroll parallax, inner motion.div owns gentle float */}
      <div
        ref={card1ParallaxRef}
        className="absolute left-2 sm:-left-8 top-14 z-30 pointer-events-none"
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-xl px-4 py-2 text-sm font-semibold text-white"
          style={{
            background: "rgba(22,119,255,0.16)",
            border: "1px solid rgba(22,119,255,0.45)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(22,119,255,0.18)",
          }}
        >
          <span className="text-blue-400">⚡</span> Full Stack Dev
        </motion.div>
      </div>

      <div
        ref={card2ParallaxRef}
        className="absolute right-2 sm:-right-8 top-28 z-30 pointer-events-none"
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="rounded-xl px-4 py-2 text-sm font-semibold text-white"
          style={{
            background: "rgba(133,92,255,0.16)",
            border: "1px solid rgba(133,92,255,0.45)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(133,92,255,0.18)",
          }}
        >
          <span className="text-purple-400">🤖</span> AI Creator
        </motion.div>
      </div>

      <div
        ref={card3ParallaxRef}
        className="absolute right-2 sm:-right-6 bottom-24 z-30 pointer-events-none"
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="rounded-xl px-4 py-2 text-sm font-semibold text-white"
          style={{
            background: "rgba(0,217,255,0.14)",
            border: "1px solid rgba(0,217,255,0.45)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(0,217,255,0.14)",
          }}
        >
          <span className="text-cyan-400">🛡️</span> Security Minded
        </motion.div>
      </div>
    </div>
  );
}

/* ─────────────────────────── main ─────────────────────────── */

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.14, ease: [0.25, 0.4, 0.25, 1] },
  }),
};

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);

  // Dedicated GSAP refs (strictly separated from Framer Motion nodes)
  const atmoLayerRef = useRef<HTMLDivElement>(null);
  const atmoPulseOrbRef = useRef<HTMLDivElement>(null);
  const headingContainerRef = useRef<HTMLDivElement>(null);
  const headingLine1Ref = useRef<HTMLSpanElement>(null);
  const headingLine2Ref = useRef<HTMLSpanElement>(null);
  const headingSweepRef = useRef<HTMLDivElement>(null);

  const philosophyWrapRef = useRef<HTMLDivElement>(null);
  const philosophyLine0Ref = useRef<HTMLDivElement>(null);
  const philosophyText0Ref = useRef<HTMLSpanElement>(null);
  const philosophyLine1Ref = useRef<HTMLDivElement>(null);
  const philosophyLine2Ref = useRef<HTMLDivElement>(null);
  const philosophyText2Ref = useRef<HTMLSpanElement>(null);
  const philosophySweep2Ref = useRef<HTMLSpanElement>(null);

  const leftParallaxRef = useRef<HTMLDivElement>(null);
  const rightParallaxRef = useRef<HTMLDivElement>(null);
  const card1ParallaxRef = useRef<HTMLDivElement>(null);
  const card2ParallaxRef = useRef<HTMLDivElement>(null);
  const card3ParallaxRef = useRef<HTMLDivElement>(null);

  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const { reducedMotion, isMobile } = usePerformanceTier();
  const leftInView = useInView(leftRef, { once: true, margin: "-80px" });
  const rightInView = useInView(rightRef, { once: true, margin: "-80px" });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (reducedMotion || isMobile) return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setMouse({ x: nx, y: ny });
      });
    },
    [reducedMotion, isMobile]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setMouse({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReduced || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // 1. Background blue holographic atmosphere pulse intensifying on viewport entry
      if (atmoLayerRef.current) {
        gsap.fromTo(
          atmoLayerRef.current,
          { opacity: 0.28, scale: 0.9 },
          {
            opacity: 1,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 88%",
              end: "center 45%",
              scrub: 1.15,
            },
          }
        );
      }

      if (atmoPulseOrbRef.current) {
        gsap.to(atmoPulseOrbRef.current, {
          scale: 1.16,
          opacity: 0.42,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // 2. Masked clip-path kinetic reveal on "BEYOND THE CODE."
      if (headingContainerRef.current && headingLine1Ref.current && headingLine2Ref.current) {
        const headingTl = gsap.timeline({
          scrollTrigger: {
            trigger: headingContainerRef.current,
            start: "top 86%",
            once: true,
          },
        });

        headingTl
          .fromTo(
            headingLine1Ref.current,
            {
              clipPath: "inset(0 100% 0 0)",
              yPercent: 28,
              skewY: 3,
              opacity: 0,
            },
            {
              clipPath: "inset(0 0% 0 0)",
              yPercent: 0,
              skewY: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power4.out",
            }
          )
          .fromTo(
            headingLine2Ref.current,
            {
              clipPath: "inset(0 100% 0 0)",
              yPercent: 32,
              skewY: 3,
              opacity: 0,
            },
            {
              clipPath: "inset(0 0% 0 0)",
              yPercent: 0,
              skewY: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power4.out",
            },
            "-=0.58"
          );

        if (headingSweepRef.current) {
          headingTl.fromTo(
            headingSweepRef.current,
            { xPercent: -100, opacity: 0 },
            { xPercent: 180, opacity: 0.75, duration: 0.95, ease: "power2.inOut" },
            0.05
          );
        }
      }

      // 3. Distinct choreography for each philosophy line
      if (philosophyWrapRef.current) {
        const triggerConfig = {
          trigger: philosophyWrapRef.current,
          start: "top 86%",
          once: true,
        };

        // 01 THINK DIFFERENTLY. -> Masked horizontal slide + letter-spacing settle
        if (philosophyLine0Ref.current && philosophyText0Ref.current) {
          gsap.fromTo(
            philosophyLine0Ref.current,
            { x: -34, clipPath: "inset(0 100% 0 0)", opacity: 0 },
            {
              x: 0,
              clipPath: "inset(0 0% 0 0)",
              opacity: 1,
              duration: 0.9,
              ease: "power4.out",
              scrollTrigger: triggerConfig,
            }
          );
          gsap.fromTo(
            philosophyText0Ref.current,
            { letterSpacing: "0.22em" },
            {
              letterSpacing: "-0.025em",
              duration: 1.05,
              ease: "power3.out",
              scrollTrigger: triggerConfig,
            }
          );
        }

        // 02 BUILD FEARLESSLY. -> 3D perspective tilt rise (rotateX)
        if (philosophyLine1Ref.current) {
          gsap.fromTo(
            philosophyLine1Ref.current,
            {
              y: 38,
              rotateX: 68,
              scale: 0.95,
              opacity: 0,
              transformOrigin: "50% 100% -18px",
            },
            {
              y: 0,
              rotateX: 0,
              scale: 1,
              opacity: 1,
              duration: 0.95,
              delay: 0.16,
              ease: "power3.out",
              scrollTrigger: triggerConfig,
            }
          );
        }

        // 03 INNOVATE CONSTANTLY. -> Glowing gradient sweep + kinetic scale reveal
        if (philosophyLine2Ref.current && philosophyText2Ref.current) {
          gsap.fromTo(
            philosophyLine2Ref.current,
            { scale: 0.84, opacity: 0, filter: "blur(6px)" },
            {
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.95,
              delay: 0.32,
              ease: "expo.out",
              scrollTrigger: triggerConfig,
            }
          );
          gsap.fromTo(
            philosophyText2Ref.current,
            { backgroundPosition: "160% 50%" },
            {
              backgroundPosition: "0% 50%",
              duration: 1.35,
              delay: 0.32,
              ease: "power2.out",
              scrollTrigger: triggerConfig,
            }
          );
          if (philosophySweep2Ref.current) {
            gsap.fromTo(
              philosophySweep2Ref.current,
              { xPercent: -110, opacity: 0 },
              {
                xPercent: 140,
                opacity: 0.9,
                duration: 0.9,
                delay: 0.42,
                ease: "power2.inOut",
                scrollTrigger: triggerConfig,
              }
            );
          }
        }
      }

      // 4. Scroll-scrubbed subtle parallax depth between columns, chamber, & floating glass cards
      if (!isMobile) {
        const scrubBase = {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.1,
        };

        if (leftParallaxRef.current) {
          gsap.fromTo(
            leftParallaxRef.current,
            { y: 20 },
            { y: -24, ease: "none", scrollTrigger: scrubBase }
          );
        }

        if (rightParallaxRef.current) {
          gsap.fromTo(
            rightParallaxRef.current,
            { y: -16 },
            { y: 26, ease: "none", scrollTrigger: scrubBase }
          );
        }

        if (card1ParallaxRef.current) {
          gsap.fromTo(
            card1ParallaxRef.current,
            { y: 24 },
            { y: -36, ease: "none", scrollTrigger: scrubBase }
          );
        }

        if (card2ParallaxRef.current) {
          gsap.fromTo(
            card2ParallaxRef.current,
            { y: 14 },
            { y: -22, ease: "none", scrollTrigger: scrubBase }
          );
        }

        if (card3ParallaxRef.current) {
          gsap.fromTo(
            card3ParallaxRef.current,
            { y: 30 },
            { y: -44, ease: "none", scrollTrigger: scrubBase }
          );
        }
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, isMobile]);

  const philosophyStyles = [
    "linear-gradient(90deg,#F5F7FF,#1677FF)",
    "linear-gradient(90deg,#F5F7FF,#00D9FF)",
    "linear-gradient(90deg,#F5F7FF 0%,#00D9FF 32%,#855CFF 65%,#F5F7FF 100%)",
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen py-24 overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg,#05070B 0%,#080D18 55%,#101522 100%)",
      }}
    >
      {/* Background holographic atmosphere decorations */}
      <div
        ref={atmoLayerRef}
        className="absolute inset-0 pointer-events-none will-change-transform"
      >
        <div
          className="absolute -top-40 -left-40 w-[440px] h-[440px] rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle,#1677FF,transparent 70%)" }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle,#855CFF,transparent 70%)" }}
        />
        <div
          ref={atmoPulseOrbRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[820px] rounded-full blur-3xl opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(0,217,255,0.42) 0%, rgba(22,119,255,0.22) 38%, transparent 70%)",
          }}
        />
        {/* Subtle holographic horizon rings */}
        <div
          className="hidden md:block absolute top-1/2 left-[62%] -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full border border-blue-500/10"
          style={{
            boxShadow: "0 0 80px rgba(22,119,255,0.08)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Asymmetric 2-column grid on desktop */}
        <div className="grid lg:grid-cols-[55%_45%] gap-16 items-center">
          {/* ── LEFT (outer parallax wrapper separated from inner Framer Motion) ── */}
          <div ref={leftParallaxRef} className="will-change-transform">
            <div ref={leftRef}>
              {/* badge */}
              <motion.div
                variants={fadeUp}
                initial={reducedMotion ? "visible" : "hidden"}
                animate={leftInView || reducedMotion ? "visible" : "hidden"}
                custom={0}
                className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 mb-6"
              >
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                <span className="text-xs font-semibold tracking-[0.25em] text-blue-400 uppercase">
                  ABOUT ME
                </span>
              </motion.div>

              {/* heading — GSAP masked clip-path wipe */}
              <div
                ref={headingContainerRef}
                className="relative mb-4 overflow-hidden"
              >
                <h2 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black leading-none">
                  <span className="block overflow-hidden">
                    <span
                      ref={headingLine1Ref}
                      className="inline-block text-transparent bg-clip-text will-change-transform"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg,#F5F7FF 0%,#1677FF 55%,#00D9FF 100%)",
                      }}
                    >
                      BEYOND
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span
                      ref={headingLine2Ref}
                      className="inline-block text-transparent bg-clip-text will-change-transform"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg,#F5F7FF 0%,#1677FF 50%,#00D9FF 100%)",
                      }}
                    >
                      THE CODE.
                    </span>
                  </span>
                </h2>
                {/* Kinetic laser wipe highlight */}
                <div
                  ref={headingSweepRef}
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-24 opacity-0 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent skew-x-[-18deg]"
                />
              </div>

              {/* subheading */}
              <div className="text-lg text-white/50 font-medium mb-6 flex flex-wrap items-baseline gap-x-1.5">
                <KineticText
                  text="Technology is my playground."
                  mode="words"
                  as="span"
                  delay={0.08}
                />
                <KineticText
                  text="Innovation is my mindset."
                  mode="words"
                  as="span"
                  delay={0.22}
                  className="text-white/80"
                />
              </div>

              {/* bio */}
              <motion.p
                variants={fadeUp}
                initial={reducedMotion ? "visible" : "hidden"}
                animate={leftInView || reducedMotion ? "visible" : "hidden"}
                custom={3}
                className="text-white/60 leading-relaxed mb-10 max-w-lg"
              >
                {profile.bio}
              </motion.p>

              {/* philosophy block — 3 distinct GSAP ScrollTrigger kinetic motions */}
              <div ref={philosophyWrapRef} className="mb-10 space-y-2.5">
                {profile.philosophy.map((line, i) => {
                  const gradient = philosophyStyles[i] ?? philosophyStyles[0];

                  if (i === 0) {
                    return (
                      <div key={line} className="overflow-hidden">
                        <div
                          ref={philosophyLine0Ref}
                          className="flex items-center gap-4 will-change-transform"
                        >
                          <span
                            className="text-xs font-bold text-blue-500/60 tracking-widest w-6 shrink-0"
                            style={{ fontVariantNumeric: "tabular-nums" }}
                          >
                            01
                          </span>
                          <span
                            ref={philosophyText0Ref}
                            className="text-2xl lg:text-3xl font-black tracking-tight"
                            style={{
                              background: gradient,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {line}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  if (i === 1) {
                    return (
                      <div key={line} style={{ perspective: 900 }}>
                        <div
                          ref={philosophyLine1Ref}
                          className="flex items-center gap-4 will-change-transform"
                        >
                          <span
                            className="text-xs font-bold text-cyan-400/70 tracking-widest w-6 shrink-0"
                            style={{ fontVariantNumeric: "tabular-nums" }}
                          >
                            02
                          </span>
                          <span
                            className="text-2xl lg:text-3xl font-black tracking-tight"
                            style={{
                              background: gradient,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {line}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={line} className="relative overflow-hidden">
                      <div
                        ref={philosophyLine2Ref}
                        className="relative flex items-center gap-4 will-change-transform"
                      >
                        <span
                          className="text-xs font-bold text-purple-400/70 tracking-widest w-6 shrink-0"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          03
                        </span>
                        <span className="relative inline-block overflow-hidden">
                          <span
                            ref={philosophyText2Ref}
                            className="text-2xl lg:text-3xl font-black tracking-tight inline-block"
                            style={{
                              backgroundImage: gradient,
                              backgroundSize: "220% 100%",
                              backgroundPosition: "0% 50%",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {line}
                          </span>
                          <span
                            ref={philosophySweep2Ref}
                            aria-hidden
                            className="pointer-events-none absolute inset-y-0 left-0 w-20 opacity-0 bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent skew-x-[-20deg]"
                          />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* stats grid */}
              <div className="grid grid-cols-2 gap-4">
                {profile.stats.map((stat, i) => (
                  <StatCard
                    key={stat.label}
                    stat={stat}
                    index={i}
                    reducedMotion={reducedMotion}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT (outer parallax wrapper separated from inner Framer Motion) ── */}
          <div ref={rightParallaxRef} className="will-change-transform">
            <motion.div
              ref={rightRef}
              initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 48 }}
              animate={rightInView || reducedMotion ? { opacity: 1, x: 0 } : {}}
              transition={{
                duration: reducedMotion ? 0 : 0.9,
                ease: [0.25, 0.4, 0.25, 1],
              }}
              className="relative flex justify-center"
            >
              <AvatarVisual
                mouse={mouse}
                reducedMotion={reducedMotion}
                card1ParallaxRef={card1ParallaxRef}
                card2ParallaxRef={card2ParallaxRef}
                card3ParallaxRef={card3ParallaxRef}
              />

              {/* geometric decorative elements */}
              <div
                className="hidden sm:block absolute -top-8 -right-8 w-24 h-24 rounded-full border border-dashed border-blue-500/20 animate-spin pointer-events-none"
                style={{
                  animationDuration: "20s",
                  animationPlayState: reducedMotion ? "paused" : "running",
                }}
              />
              <div
                className="hidden sm:block absolute -bottom-8 -left-8 w-16 h-16 rounded-full border border-dashed border-purple-500/20 animate-spin pointer-events-none"
                style={{
                  animationDuration: "15s",
                  animationDirection: "reverse",
                  animationPlayState: reducedMotion ? "paused" : "running",
                }}
              />
              <div className="hidden sm:block absolute top-1/2 -right-5 w-3 h-3 rotate-45 border border-cyan-400/50 bg-cyan-400/10 pointer-events-none" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
