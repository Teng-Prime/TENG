"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, useInView } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mail, Github, Linkedin, Facebook, ArrowUpRight, Radio } from "lucide-react";
import ContactForm from "./ContactForm";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";

gsap.registerPlugin(ScrollTrigger);

const AvatarScene = dynamic(() => import("@/components/avatar/AvatarScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-label="Loading communication avatar"
      className="w-full h-full flex items-center justify-center"
    >
      <div
        className="w-24 h-24 rounded-full border border-brand-cyan/40 animate-pulse"
        style={{
          background:
            "radial-gradient(circle at 35% 35%, rgba(0,217,255,0.45), rgba(22,119,255,0.25), rgba(5,7,11,0.9))",
          boxShadow: "0 0 35px rgba(22,119,255,0.45)",
        }}
      />
    </div>
  ),
});

interface SocialItem {
  id: string;
  label: string;
  handle: string;
  href: string;
  icon: React.ElementType;
  accent: string;
  external: boolean;
}

const SOCIAL_LINKS: SocialItem[] = [
  {
    id: "mail",
    label: "Email",
    handle: "ngylyteng@gmail.com",
    href: "mailto:ngylyteng@gmail.com",
    icon: Mail,
    accent: "#00D9FF",
    external: false,
  },
  {
    id: "github",
    label: "GitHub",
    handle: "github.com/Teng-Prime",
    href: "https://github.com/Teng-Prime",
    icon: Github,
    accent: "#F5F7FF",
    external: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "linkedin.com/in/lyteng-ngy-340310404",
    href: "https://www.linkedin.com/in/lyteng-ngy-340310404/",
    icon: Linkedin,
    accent: "#1677FF",
    external: true,
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "facebook.com/TengDev",
    href: "https://www.facebook.com/TengDev/",
    icon: Facebook,
    accent: "#855CFF",
    external: true,
  },
];

interface SphereParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}

// Deterministic particle coordinates around the communication hologram for clean SSR hydration
const SPHERE_PARTICLES: SphereParticle[] = [
  { id: 1, x: -96, y: -62, size: 4, color: "#00D9FF", duration: 3.4, delay: 0.1, driftX: 8, driftY: -12 },
  { id: 2, x: 102, y: -48, size: 3, color: "#1677FF", duration: 4.1, delay: 0.4, driftX: -10, driftY: -8 },
  { id: 3, x: -112, y: 20, size: 3.5, color: "#855CFF", duration: 3.8, delay: 0.8, driftX: 12, driftY: 10 },
  { id: 4, x: 96, y: 64, size: 4.5, color: "#00D9FF", duration: 4.5, delay: 0.2, driftX: -6, driftY: 14 },
  { id: 5, x: -46, y: -102, size: 3, color: "#F5F7FF", duration: 3.2, delay: 1.0, driftX: 6, driftY: -10 },
  { id: 6, x: 52, y: -96, size: 2.5, color: "#855CFF", duration: 4.0, delay: 0.6, driftX: -8, driftY: 8 },
  { id: 7, x: -58, y: 94, size: 3, color: "#1677FF", duration: 3.6, delay: 1.2, driftX: 10, driftY: -6 },
  { id: 8, x: 24, y: 106, size: 3.5, color: "#00D9FF", duration: 4.3, delay: 0.3, driftX: -9, driftY: -11 },
  { id: 9, x: 114, y: 8, size: 2.5, color: "#F5F7FF", duration: 3.9, delay: 0.9, driftX: -12, driftY: 7 },
  { id: 10, x: -14, y: -110, size: 4, color: "#1677FF", duration: 4.4, delay: 0.5, driftX: 7, driftY: 11 },
];

// Deterministic waveform bar specs for live holographic signal telemetry
const WAVEFORM_BARS = [
  { id: 1, base: 0.28, peak: 0.72, duration: 0.75, delay: 0.0 },
  { id: 2, base: 0.35, peak: 0.95, duration: 0.62, delay: 0.08 },
  { id: 3, base: 0.22, peak: 0.68, duration: 0.85, delay: 0.16 },
  { id: 4, base: 0.4, peak: 1.0, duration: 0.58, delay: 0.05 },
  { id: 5, base: 0.26, peak: 0.82, duration: 0.72, delay: 0.22 },
  { id: 6, base: 0.32, peak: 0.9, duration: 0.65, delay: 0.12 },
  { id: 7, base: 0.2, peak: 0.64, duration: 0.9, delay: 0.28 },
  { id: 8, base: 0.38, peak: 0.96, duration: 0.6, delay: 0.18 },
  { id: 9, base: 0.25, peak: 0.78, duration: 0.78, delay: 0.09 },
  { id: 10, base: 0.3, peak: 0.88, duration: 0.66, delay: 0.25 },
  { id: 11, base: 0.22, peak: 0.7, duration: 0.82, delay: 0.14 },
  { id: 12, base: 0.34, peak: 0.92, duration: 0.68, delay: 0.03 },
];

interface SocialGlassCardProps {
  item: SocialItem;
  idx: number;
  isInView: boolean;
  reducedMotion: boolean;
  onHover: () => void;
  onClick: () => void;
}

function SocialGlassCard({
  item,
  idx,
  isInView,
  reducedMotion,
  onHover,
  onClick,
}: SocialGlassCardProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const rafRef = useRef<number>(0);
  const Icon = item.icon;

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const el = linkRef.current;
      if (!el || reducedMotion) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dx = (x - rect.width / 2) / (rect.width / 2);
      const dy = (y - rect.height / 2) / (rect.height / 2);

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${x.toFixed(1)}px`);
        el.style.setProperty("--my", `${y.toFixed(1)}px`);
        el.style.setProperty("--shift-x", `${(dx * 5).toFixed(2)}px`);
        el.style.setProperty("--shift-y", `${(dy * 2.5).toFixed(2)}px`);
      });
    },
    [reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (linkRef.current) {
      linkRef.current.style.setProperty("--shift-x", "0px");
      linkRef.current.style.setProperty("--shift-y", "0px");
    }
  }, []);

  return (
    <motion.a
      ref={linkRef}
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      data-cursor="button"
      aria-label={`${item.label}: ${item.handle}`}
      initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.15 + idx * 0.08 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={onHover}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className="group relative overflow-hidden flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] backdrop-blur-md border border-white/10 hover:border-brand-cyan/50 hover:bg-white/[0.06] hover:shadow-[0_0_26px_rgba(22,119,255,0.2)] transition-all duration-300"
      style={{
        transform: reducedMotion
          ? undefined
          : "translate3d(var(--shift-x, 0px), var(--shift-y, 0px), 0)",
      }}
    >
      {/* Magnetic cursor-following glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), ${item.accent}24, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex items-center gap-3.5 min-w-0">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-white/10 bg-white/5 group-hover:scale-105 transition-transform duration-300"
          style={{ boxShadow: `inset 0 0 12px ${item.accent}22` }}
        >
          <Icon
            className="w-4 h-4 transition-colors duration-300"
            style={{ color: item.accent }}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wider uppercase text-white/85 group-hover:text-brand-white transition-colors">
            {item.label}
          </p>
          <p className="text-xs text-white/45 truncate group-hover:text-brand-cyan/80 transition-colors">
            {item.handle}
          </p>
        </div>
      </div>

      <ArrowUpRight
        className="relative z-10 w-4 h-4 text-white/30 group-hover:text-brand-cyan group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0"
        aria-hidden="true"
      />
    </motion.a>
  );
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const chamberRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const { reducedMotion } = usePerformanceTier();
  const { enabled: soundEnabled, playHover, playClick } = useSound();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [chamberHovered, setChamberHovered] = useState(false);

  // GSAP ScrollTrigger Holographic Communication Chamber HUD activation
  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !chamberRef.current) return;

    const ctx = gsap.context(() => {
      const corners = gsap.utils.toArray<HTMLElement>(".hud-corner", chamberRef.current);
      const radarSweep = chamberRef.current?.querySelector(".comm-radar-sweep");
      const waveBars = gsap.utils.toArray<HTMLElement>(
        ".comm-waveform-bar",
        chamberRef.current
      );

      if (corners.length > 0) {
        gsap.fromTo(
          corners,
          { opacity: 0, scale: 1.35 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: chamberRef.current,
              start: "top 84%",
              once: true,
            },
          }
        );
      }

      if (radarSweep) {
        gsap.fromTo(
          radarSweep,
          { opacity: 0, rotation: 0 },
          {
            opacity: 0.75,
            rotation: 360,
            duration: 5.5,
            repeat: -1,
            ease: "none",
            scrollTrigger: {
              trigger: chamberRef.current,
              start: "top 92%",
              toggleActions: "play pause resume pause",
            },
          }
        );
      }

      waveBars.forEach((bar, i) => {
        const spec = WAVEFORM_BARS[i % WAVEFORM_BARS.length];
        gsap.fromTo(
          bar,
          { scaleY: spec.base },
          {
            scaleY: spec.peak,
            duration: spec.duration,
            delay: spec.delay,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: chamberRef.current,
              start: "top 92%",
              toggleActions: "play pause resume pause",
            },
          }
        );
      });
    }, chamberRef);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      ctx.revert();
    };
  }, [reducedMotion]);

  const handleCommMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      setMousePos({ x: nx, y: ny });
    },
    [reducedMotion]
  );

  const handleCommMouseEnter = useCallback(() => {
    setChamberHovered(true);
    playHover();
  }, [playHover]);

  const handleCommMouseLeave = useCallback(() => {
    setChamberHovered(false);
    setMousePos({ x: 0, y: 0 });
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative py-28 md:py-36 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #05070B 0%, #080D18 100%)",
      }}
    >
      {/* Background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,217,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,255,0.5) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-0 w-96 h-96 rounded-full blur-[140px]"
        style={{ background: "rgba(22, 119, 255, 0.1)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1/4 right-0 w-96 h-96 rounded-full blur-[140px]"
        style={{ background: "rgba(133, 92, 255, 0.08)" }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-14 items-start">
          {/* Left Column (40%): Info, Social Links & Holographic Communication Chamber */}
          <motion.div
            initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="w-full lg:w-[40%] space-y-8"
          >
            {/* Section label + Headline */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/30 mb-5">
                <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
                <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-brand-cyan">
                  Available Worldwide
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05] text-brand-white mb-5">
                <KineticText text="LET'S BUILD" mode="chars" as="span" className="block" />
                <KineticText
                  text="SOMETHING"
                  mode="words"
                  as="span"
                  delay={0.12}
                  className="inline-block mr-2.5"
                />
                <span
                  style={{
                    background: "linear-gradient(90deg, #1677FF, #00D9FF, #855CFF)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  AMAZING.
                </span>
              </h2>

              <p className="text-sm sm:text-base text-white/55 leading-relaxed">
                Have a visionary product, AI workflow, or interactive web experience in mind?
                Let&apos;s connect and engineer something extraordinary together.
              </p>
            </div>

            {/* Social links in glass card style with magnetic glow shift */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {SOCIAL_LINKS.map((item, idx) => (
                <SocialGlassCard
                  key={item.id}
                  item={item}
                  idx={idx}
                  isInView={isInView}
                  reducedMotion={reducedMotion}
                  onHover={playHover}
                  onClick={playClick}
                />
              ))}
            </div>

            {/* Holographic Communication Chamber with 3D Avatar, HUD Corners, Radar Sweep & Live Waveform */}
            <div
              ref={chamberRef}
              data-cursor="explore"
              onMouseMove={handleCommMouseMove}
              onMouseEnter={handleCommMouseEnter}
              onMouseLeave={handleCommMouseLeave}
              className="relative h-64 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md overflow-hidden flex items-center justify-center transition-colors duration-300 hover:border-brand-cyan/35"
            >
              {/* Animated Holographic HUD Frame Corners */}
              <span
                aria-hidden="true"
                className="hud-corner pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-brand-cyan/80 rounded-tl-sm z-20"
              />
              <span
                aria-hidden="true"
                className="hud-corner pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-brand-cyan/80 rounded-tr-sm z-20"
              />
              <span
                aria-hidden="true"
                className="hud-corner pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-brand-blue/80 rounded-bl-sm z-20"
              />
              <span
                aria-hidden="true"
                className="hud-corner pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-brand-blue/80 rounded-br-sm z-20"
              />

              {/* Subtle holographic scan grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at center, rgba(0,217,255,0.45) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />

              {/* Comms HUD Header */}
              <div className="pointer-events-none absolute top-3.5 left-5 right-5 z-20 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-white/50">
                <span className="inline-flex items-center gap-1.5 text-brand-cyan">
                  <Radio className="w-3 h-3 animate-pulse" aria-hidden="true" />
                  COMM LINK // ONLINE
                </span>
                <span>CH-01 · ENCRYPTED</span>
              </div>

              {/* Ambient glow aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-56 h-56 rounded-full blur-2xl transition-opacity duration-300"
                style={{
                  opacity: chamberHovered ? 0.78 : 0.55,
                  background:
                    "radial-gradient(circle, rgba(22,119,255,0.42) 0%, rgba(0,217,255,0.18) 50%, transparent 75%)",
                }}
              />

              {/* Signal Radar Sweep */}
              <div
                aria-hidden="true"
                className="comm-radar-sweep pointer-events-none absolute w-52 h-52 rounded-full"
                style={{
                  background:
                    "conic-gradient(from 0deg, rgba(0, 217, 255, 0.28) 0deg, rgba(22, 119, 255, 0.08) 42deg, transparent 78deg, transparent 360deg)",
                  maskImage: "radial-gradient(circle, transparent 18%, black 22%, black 98%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(circle, transparent 18%, black 22%, black 98%, transparent 100%)",
                  opacity: reducedMotion ? 0.25 : undefined,
                }}
              />

              {/* Outer rotating dashed ring */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-52 h-52 rounded-full border border-dashed border-brand-cyan/30 ${
                  reducedMotion ? "" : "animate-spin-slow"
                }`}
              />

              {/* Inner counter-rotating ring */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-40 h-40 rounded-full border border-brand-purple/35 ${
                  reducedMotion ? "" : "animate-rotate-medium"
                }`}
                style={{ animationDirection: "reverse" }}
              />

              {/* Signal wave pulse */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [0.85, 1.5], opacity: [0.45, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
                  className="pointer-events-none absolute w-36 h-36 rounded-full border border-brand-cyan/40"
                />
              )}

              {/* 3D Communication Avatar */}
              <div className="relative z-10 w-52 h-52">
                <AvatarScene
                  variant="contact"
                  mouseX={mousePos.x}
                  mouseY={mousePos.y}
                  className="w-full h-full"
                />
              </div>

              {/* Floating particles around communication hologram */}
              {SPHERE_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  aria-hidden="true"
                  animate={
                    reducedMotion
                      ? { x: p.x, y: p.y, opacity: 0.45 }
                      : {
                          x: [p.x, p.x + p.driftX, p.x],
                          y: [p.y, p.y + p.driftY, p.y],
                          opacity: [0.25, 0.9, 0.25],
                        }
                  }
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute rounded-full pointer-events-none z-20"
                  style={{
                    width: p.size,
                    height: p.size,
                    backgroundColor: p.color,
                    boxShadow: `0 0 10px ${p.color}`,
                  }}
                />
              ))}

              {/* Bottom Live Audio / Signal Waveform Telemetry Strip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-5 right-5 z-20 flex items-end justify-between"
              >
                <div className="flex items-end gap-[3px] h-5">
                  {WAVEFORM_BARS.map((bar) => (
                    <span
                      key={bar.id}
                      className="comm-waveform-bar w-[3px] h-full rounded-full origin-bottom transition-colors duration-300"
                      style={{
                        transform: reducedMotion ? `scaleY(${bar.base})` : undefined,
                        background:
                          chamberHovered || soundEnabled
                            ? "linear-gradient(to top, #1677FF, #00D9FF)"
                            : "rgba(0, 217, 255, 0.45)",
                        boxShadow:
                          chamberHovered || soundEnabled
                            ? "0 0 8px rgba(0, 217, 255, 0.6)"
                            : "none",
                      }}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-white/40">
                  {chamberHovered ? "SIGNAL LOCKED" : soundEnabled ? "AUDIO SYNC" : "STANDBY RX"}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column (60%): Contact Form */}
          <motion.div
            initial={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="w-full lg:w-[60%]"
          >
            <ContactForm />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
