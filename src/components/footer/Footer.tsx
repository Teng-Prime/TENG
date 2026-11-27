"use client";

import { useState, useEffect, useCallback, useRef, MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Mail,
  Github,
  Linkedin,
  Facebook,
  ArrowUp,
  MapPin,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";

gsap.registerPlugin(ScrollTrigger);

interface FooterNavLink {
  label: string;
  href: string;
}

interface FooterSocialLink {
  label: string;
  href: string;
  icon: React.ElementType;
  external: boolean;
}

interface FloatingParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  duration: number;
  delay: number;
  driftY: number;
}

const NAV_LINKS: FooterNavLink[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Journey", href: "#journey" },
  { label: "Services", href: "#services" },
  { label: "Universe", href: "#universe" },
  { label: "Contact", href: "#contact" },
];

const SOCIAL_LINKS: FooterSocialLink[] = [
  { label: "GitHub", href: "https://github.com/Teng-Prime", icon: Github, external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/lyteng-ngy-340310404/", icon: Linkedin, external: true },
  { label: "Facebook", href: "https://www.facebook.com/TengDev/", icon: Facebook, external: true },
  { label: "Email", href: "mailto:ngylyteng@gmail.com", icon: Mail, external: false },
];

// Deterministic particle positions for clean SSR hydration
const FOOTER_PARTICLES: FloatingParticle[] = [
  { id: 1, left: "8%", top: "24%", size: 3, color: "#1677FF", duration: 5.2, delay: 0.2, driftY: -18 },
  { id: 2, left: "19%", top: "68%", size: 2, color: "#00D9FF", duration: 6.4, delay: 0.9, driftY: -14 },
  { id: 3, left: "31%", top: "36%", size: 2.5, color: "#855CFF", duration: 5.8, delay: 0.4, driftY: -22 },
  { id: 4, left: "44%", top: "78%", size: 3, color: "#1677FF", duration: 7.0, delay: 1.3, driftY: -16 },
  { id: 5, left: "58%", top: "20%", size: 2, color: "#00D9FF", duration: 5.5, delay: 0.7, driftY: -20 },
  { id: 6, left: "69%", top: "62%", size: 3.5, color: "#855CFF", duration: 6.8, delay: 0.1, driftY: -15 },
  { id: 7, left: "82%", top: "32%", size: 2.5, color: "#00D9FF", duration: 5.9, delay: 1.1, driftY: -24 },
  { id: 8, left: "91%", top: "72%", size: 3, color: "#1677FF", duration: 6.2, delay: 0.5, driftY: -18 },
];

export default function Footer() {
  const router = useRouter();
  const footerRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLSpanElement>(null);
  const { reducedMotion: prefersReducedMotion } = usePerformanceTier();
  const { playHover, playClick, playWhoosh } = useSound();

  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeColumn, setActiveColumn] = useState<number>(0);

  // Magnetic motion values for Back-to-Top button
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothX = useSpring(magX, { stiffness: 220, damping: 18, mass: 0.2 });
  const smoothY = useSpring(magY, { stiffness: 220, damping: 18, mass: 0.2 });

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // GSAP ScrollTrigger reveal + depth parallax on huge "TENG." watermark
  useEffect(() => {
    if (prefersReducedMotion || !footerRef.current || !watermarkRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        watermarkRef.current,
        {
          y: 64,
          opacity: 0,
          letterSpacing: "0.08em",
        },
        {
          y: 0,
          opacity: 0.055,
          letterSpacing: "-0.04em",
          ease: "power3.out",
          duration: 1.1,
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, footerRef);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const handleSmoothNav = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      playClick();
      if (!href.startsWith("#")) return;
      e.preventDefault();
      const targetId = href.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        if (!prefersReducedMotion && window.__tengLenis) {
          window.__tengLenis.scrollTo(el, { offset: 0, duration: 1.05 });
        } else {
          el.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }
        return;
      }

      // On subpages (e.g. /projects/[id]), navigate back to the home section anchor
      router.push("/" + href);
    },
    [router, prefersReducedMotion, playClick]
  );

  const scrollToTop = useCallback(() => {
    playClick();
    playWhoosh();
    if (!prefersReducedMotion && window.__tengLenis) {
      window.__tengLenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }, [prefersReducedMotion, playClick, playWhoosh]);

  const handleTopBtnMouseMove = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      if (prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      magX.set(dx * 0.35);
      magY.set(dy * 0.35);
    },
    [magX, magY, prefersReducedMotion]
  );

  const handleTopBtnMouseLeave = useCallback(() => {
    magX.set(0);
    magY.set(0);
  }, [magX, magY]);

  return (
    <>
      <footer
        ref={footerRef}
        className="relative overflow-hidden pt-20 pb-12"
        style={{
          background: "linear-gradient(180deg, #080D18 0%, #05070B 100%)",
        }}
      >
        {/* Top animated blue gradient border */}
        <div className="absolute top-0 inset-x-0 h-[1px] bg-white/10">
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { backgroundPosition: ["0% 50%", "200% 50%"] }
            }
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="h-full w-full opacity-80"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent 0%, #1677FF 25%, #00D9FF 50%, #855CFF 75%, transparent 100%)",
              backgroundSize: "200% 100%",
            }}
          />
        </div>

        {/* Subtle floating particles in background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {FOOTER_PARTICLES.map((particle) => (
            <motion.span
              key={particle.id}
              animate={
                prefersReducedMotion
                  ? { y: 0, opacity: 0.3 }
                  : {
                      y: [0, particle.driftY, 0],
                      opacity: [0.15, 0.65, 0.15],
                    }
              }
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full"
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.color,
                boxShadow: `0 0 10px ${particle.color}`,
              }}
            />
          ))}
        </div>

        {/* Huge low-opacity background "TENG." gradient typography revealed by GSAP ScrollTrigger */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden"
        >
          <span
            ref={watermarkRef}
            className="font-display font-black tracking-tighter leading-[0.8] text-[26vw] sm:text-[22vw] lg:text-[18rem] opacity-[0.055]"
            style={{
              background: "linear-gradient(180deg, #1677FF 0%, #00D9FF 50%, transparent 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            TENG.
          </span>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 lg:px-12">
          {/* 4-column grid with interactive Framer Motion layoutId top highlight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-white/10">
            {/* Column 1: Brand & Description */}
            <div
              onMouseEnter={() => setActiveColumn(0)}
              className="relative pt-4 space-y-4"
            >
              {activeColumn === 0 && (
                <motion.div
                  layoutId="footer-column-line"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="absolute top-0 left-0 right-12 h-[2px] rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #1677FF, #00D9FF)",
                    boxShadow: "0 0 12px rgba(0, 217, 255, 0.65)",
                  }}
                />
              )}
              <a
                href="/#home"
                data-cursor="button"
                onMouseEnter={playHover}
                onClick={(e) => handleSmoothNav(e, "#home")}
                className="inline-block font-display text-2xl font-black tracking-tight text-brand-white hover:opacity-90 transition-opacity"
              >
                TENG
                <span className="text-brand-cyan">.</span>
              </a>
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-brand-blue">
                <KineticText text="THINK. BUILD. INNOVATE." mode="words" as="span" />
              </p>
              <p className="text-sm text-white/50 leading-relaxed max-w-xs">
                Engineering next-generation web applications, intelligent AI automation, and
                futuristic interactive digital experiences.
              </p>
            </div>

            {/* Column 2: Navigation Links */}
            <div
              onMouseEnter={() => setActiveColumn(1)}
              className="relative pt-4 space-y-4"
            >
              {activeColumn === 1 && (
                <motion.div
                  layoutId="footer-column-line"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="absolute top-0 left-0 right-12 h-[2px] rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #1677FF, #00D9FF)",
                    boxShadow: "0 0 12px rgba(0, 217, 255, 0.65)",
                  }}
                />
              )}
              <h3 className="text-xs font-bold tracking-[0.25em] uppercase text-white/80">
                Navigation
              </h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={`/${link.href}`}
                      data-cursor="button"
                      onMouseEnter={playHover}
                      onClick={(e) => handleSmoothNav(e, link.href)}
                      className="relative text-sm text-white/50 hover:text-brand-cyan transition-colors duration-200 inline-flex items-center gap-1.5 group pb-0.5"
                    >
                      <span className="relative">
                        <span>{link.label}</span>
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-0.5 left-0 right-0 h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 bg-gradient-to-r from-brand-blue to-brand-cyan"
                        />
                      </span>
                      <ArrowRight
                        className="w-3 h-3 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 text-brand-cyan transition-all duration-200"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Social Links */}
            <div
              onMouseEnter={() => setActiveColumn(2)}
              className="relative pt-4 space-y-4"
            >
              {activeColumn === 2 && (
                <motion.div
                  layoutId="footer-column-line"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="absolute top-0 left-0 right-12 h-[2px] rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #1677FF, #00D9FF)",
                    boxShadow: "0 0 12px rgba(0, 217, 255, 0.65)",
                  }}
                />
              )}
              <h3 className="text-xs font-bold tracking-[0.25em] uppercase text-white/80">
                Connect
              </h3>
              <ul className="space-y-2.5">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        data-cursor="button"
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        onMouseEnter={playHover}
                        onClick={playClick}
                        className="group relative inline-flex items-center gap-2.5 text-sm text-white/50 hover:text-brand-white transition-colors duration-200 pb-0.5"
                      >
                        <Icon
                          className="w-4 h-4 text-brand-blue group-hover:text-brand-cyan transition-colors"
                          aria-hidden="true"
                        />
                        <span className="relative">
                          <span>{item.label}</span>
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 left-0 right-0 h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 bg-gradient-to-r from-brand-blue to-brand-cyan"
                          />
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 opacity-0 -translate-x-1 translate-y-0.5 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 text-brand-cyan transition-all duration-200"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Column 4: Contact Info */}
            <div
              onMouseEnter={() => setActiveColumn(3)}
              className="relative pt-4 space-y-4"
            >
              {activeColumn === 3 && (
                <motion.div
                  layoutId="footer-column-line"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="absolute top-0 left-0 right-12 h-[2px] rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #1677FF, #00D9FF)",
                    boxShadow: "0 0 12px rgba(0, 217, 255, 0.65)",
                  }}
                />
              )}
              <h3 className="text-xs font-bold tracking-[0.25em] uppercase text-white/80">
                Contact Info
              </h3>
              <div className="space-y-3 text-sm text-white/50">
                <a
                  href="mailto:ngylyteng@gmail.com"
                  data-cursor="button"
                  onMouseEnter={playHover}
                  onClick={playClick}
                  className="group relative inline-flex items-center gap-2.5 hover:text-brand-cyan transition-colors pb-0.5"
                >
                  <Mail className="w-4 h-4 text-brand-cyan shrink-0" aria-hidden="true" />
                  <span className="relative">
                    <span>ngylyteng@gmail.com</span>
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 left-0 right-0 h-px origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 bg-gradient-to-r from-brand-blue to-brand-cyan"
                    />
                  </span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
                    aria-hidden="true"
                  />
                </a>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-purple shrink-0" aria-hidden="true" />
                  <span>Available Worldwide</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-white/65">
                  <Sparkles className="w-3.5 h-3.5 text-brand-cyan" aria-hidden="true" />
                  <span>Open for select collaborations</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Row */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <p>© {new Date().getFullYear()} TENG. All rights reserved.</p>
            <p className="tracking-widest uppercase text-white/30">
              Crafted with Next.js &amp; Framer Motion
            </p>
          </div>
        </div>
      </footer>

      {/* Magnetic Pulsing Back to Top button (visible only after scrolling down) */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            data-cursor="button"
            onClick={scrollToTop}
            onMouseEnter={playHover}
            onMouseMove={handleTopBtnMouseMove}
            onMouseLeave={handleTopBtnMouseLeave}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 20, scale: 0.85 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.85 }
            }
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            transition={{ duration: 0.25 }}
            aria-label="Scroll back to top"
            style={
              prefersReducedMotion
                ? undefined
                : {
                    x: smoothX,
                    y: smoothY,
                  }
            }
            className="group fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full flex items-center justify-center bg-brand-navy/90 backdrop-blur-xl border border-brand-blue/40 text-brand-cyan shadow-glow-blue hover:border-brand-cyan hover:shadow-glow-cyan transition-colors duration-300"
          >
            {/* Ambient magnetic pulse ring */}
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.45], opacity: [0.55, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0 rounded-full border border-brand-cyan/50"
              />
            )}
            <ArrowUp
              className="relative z-10 w-5 h-5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
