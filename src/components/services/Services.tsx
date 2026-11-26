"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Globe, Code2, Brain, Cloud, Sparkles, X, CheckCircle2, ArrowRight } from "lucide-react";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";
import KineticText from "@/components/animations/KineticText";

gsap.registerPlugin(ScrollTrigger);

interface Service {
  number: string;
  icon: React.ElementType;
  title: string;
  description: string;
  overview: string;
  deliverables: string[];
  stack: string[];
  color: string;
  glowColor: string;
}

const SERVICES: Service[] = [
  {
    number: "01",
    icon: Globe,
    title: "WEB DEVELOPMENT",
    description:
      "Modern, responsive, scalable web applications built with cutting-edge technologies and best practices.",
    overview:
      "Full-stack web platforms engineered for speed, accessibility, and SEO—from sleek product landing experiences to complex database-backed dashboards.",
    deliverables: [
      "Responsive Next.js & React frontend architecture",
      "REST / App Router APIs & relational database design",
      "Core Web Vitals optimization & accessibility compliance",
      "Clean TypeScript codebase ready for long-term scaling",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "MySQL"],
    color: "#1677FF",
    glowColor: "rgba(22, 119, 255, 0.4)",
  },
  {
    number: "02",
    icon: Code2,
    title: "SOFTWARE DEVELOPMENT",
    description:
      "Custom software and digital solutions crafted for performance, reliability, and seamless user experience.",
    overview:
      "Tailored internal tools, desktop apps, and operational management systems designed around your exact business workflows and security needs.",
    deliverables: [
      "Custom desktop & cross-platform applications",
      "Role-based access control, attendance & payroll workflows",
      "System integration across legacy & modern APIs",
      "Automated validation, error handling & maintainable architecture",
    ],
    stack: ["TypeScript", "Electron", "Express.js", "PostgreSQL", "REST APIs"],
    color: "#00D9FF",
    glowColor: "rgba(0, 217, 255, 0.4)",
  },
  {
    number: "03",
    icon: Brain,
    title: "AI & AUTOMATION",
    description:
      "AI-powered systems and intelligent workflows that automate complexity and unlock new capabilities.",
    overview:
      "Practical AI integrations and multi-step automation pipelines that turn manual research, content creation, and data processing into fast, reliable workflows.",
    deliverables: [
      "LLM-powered content generation & publishing pipelines",
      "Intelligent agent workflows & structured prompt engineering",
      "Webhook & API orchestration for repetitive tasks",
      "Human-in-the-loop review interfaces & guardrails",
    ],
    stack: ["AI APIs", "Python", "Node.js", "Automation", "Webhooks"],
    color: "#855CFF",
    glowColor: "rgba(133, 92, 255, 0.4)",
  },
  {
    number: "04",
    icon: Cloud,
    title: "DEVOPS & CLOUD",
    description:
      "Infrastructure, deployment pipelines, and automation strategies for modern cloud-native applications.",
    overview:
      "Reproducible cloud environments and zero-friction CI/CD pipelines so your team ships faster with confidence and strong observability.",
    deliverables: [
      "Infrastructure as Code with Terraform",
      "CI/CD build, test & deployment pipelines",
      "Containerized services, reverse proxies & TLS setup",
      "Environment hardening, monitoring & rollback workflows",
    ],
    stack: ["AWS", "Docker", "Jenkins", "GitHub Actions", "Terraform"],
    color: "#1677FF",
    glowColor: "rgba(22, 119, 255, 0.4)",
  },
  {
    number: "05",
    icon: Sparkles,
    title: "CREATIVE TECHNOLOGY",
    description:
      "Interactive experiences and futuristic web interfaces that push the boundaries of digital creativity.",
    overview:
      "High-craft motion systems, interactive 3D WebGL scenes, and custom canvas visuals that make digital brands memorable without sacrificing usability.",
    deliverables: [
      "Interactive Three.js / WebGL & 2D Canvas experiences",
      "Choreographed Framer Motion & GSAP scroll storytelling",
      "Custom shaders, particle fields & micro-interactions",
      "Reduced-motion & mobile-graceful progressive enhancement",
    ],
    stack: ["Three.js", "Framer Motion", "GSAP", "Canvas 2D", "WebGL"],
    color: "#00D9FF",
    glowColor: "rgba(0, 217, 255, 0.4)",
  },
];

interface ServiceCardProps {
  service: Service;
  onSelect: (service: Service) => void;
  reducedMotion: boolean;
  onHoverSound: () => void;
  onClickSound: () => void;
}

function ServiceCard({
  service,
  onSelect,
  reducedMotion,
  onHoverSound,
  onClickSound,
}: ServiceCardProps) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  const Icon = service.icon;

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = tiltRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const dx = (relX - rect.width / 2) / (rect.width / 2);
      const dy = (relY - rect.height / 2) / (rect.height / 2);

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty("--spot-x", `${relX.toFixed(1)}px`);
        el.style.setProperty("--spot-y", `${relY.toFixed(1)}px`);
        if (!reducedMotion) {
          const rx = (dy * -7.5).toFixed(2);
          const ry = (dx * 7.5).toFixed(2);
          el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
        }
      });
    },
    [reducedMotion]
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    onHoverSound();
  }, [onHoverSound]);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsHovered(false);
    if (tiltRef.current) {
      tiltRef.current.style.transform = reducedMotion
        ? "none"
        : "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
  }, [reducedMotion]);

  const handleActivate = useCallback(() => {
    onClickSound();
    onSelect(service);
  }, [onClickSound, onSelect, service]);

  return (
    /* Outer wrapper dedicated exclusively to GSAP ScrollTrigger depth entrance */
    <div className="service-card-outer relative h-full" style={{ transformStyle: "preserve-3d" }}>
      {/* Inner container dedicated to isolated hover 3D tilt + spotlight tracking */}
      <div
        ref={tiltRef}
        role="button"
        tabIndex={0}
        data-cursor="explore"
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleActivate}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleActivate();
          }
        }}
        aria-label={`Inspect ${service.title} service details`}
        className="relative group h-full cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
        style={{
          transform: reducedMotion
            ? "none"
            : "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)",
          transition: isHovered
            ? "transform 0.08s linear"
            : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: reducedMotion ? "auto" : "transform",
        }}
      >
        {/* Ghost number background */}
        <div
          aria-hidden="true"
          className="absolute -top-6 -left-2 text-[9rem] font-black leading-none select-none pointer-events-none z-0 transition-all duration-300"
          style={{
            color: service.color,
            opacity: isHovered ? 0.14 : 0.05,
            fontFamily: "monospace",
            transform: isHovered && !reducedMotion ? "translateY(-4px)" : "translateY(0)",
          }}
        >
          {service.number}
        </div>

        {/* Card surface */}
        <div
          className="relative z-10 h-full rounded-2xl p-6 overflow-hidden transition-all duration-300"
          style={{
            background: "rgba(255,255,255,0.03)",
            backdropFilter: "blur(12px)",
            border: isHovered
              ? `1px solid ${service.color}66`
              : "1px solid rgba(255,255,255,0.07)",
            boxShadow: isHovered
              ? `0 12px 42px -10px ${service.glowColor}, inset 0 0 36px rgba(255,255,255,0.015)`
              : "0 0 0 transparent",
          }}
        >
          {/* Cursor-following spotlight border gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              padding: "1.5px",
              background: `radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${service.color}, rgba(0, 217, 255, 0.45) 38%, transparent 72%)`,
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              maskComposite: "exclude",
            }}
          />

          {/* Cursor-following soft radial ambient spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(340px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${service.color}26, transparent 68%)`,
            }}
          />

          {/* Top-left subtle baseline glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
            style={{
              background: `radial-gradient(ellipse at top left, ${service.color}1F 0%, transparent 65%)`,
            }}
          />

          {/* Header row: icon + service index badge */}
          <div className="relative z-10 flex items-center justify-between mb-5">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300"
              style={{
                background: isHovered
                  ? `linear-gradient(135deg, ${service.color}33, ${service.color}12)`
                  : "rgba(255,255,255,0.05)",
                border: `1px solid ${service.color}45`,
                boxShadow: isHovered ? `0 0 22px ${service.glowColor}` : "none",
              }}
            >
              <Icon
                size={22}
                style={{ color: service.color }}
                className="transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              />
            </div>

            <span
              className="text-[11px] font-mono font-bold tracking-[0.22em] px-2.5 py-1 rounded-full border transition-colors duration-300"
              style={{
                color: isHovered ? service.color : "rgba(255,255,255,0.45)",
                borderColor: isHovered ? `${service.color}55` : "rgba(255,255,255,0.08)",
                background: isHovered ? `${service.color}14` : "rgba(255,255,255,0.02)",
              }}
            >
              SYS // {service.number}
            </span>
          </div>

          {/* Title */}
          <h3
            className="relative z-10 text-sm font-bold tracking-[0.15em] mb-2 transition-colors duration-300"
            style={{ color: isHovered ? service.color : "#F5F7FF" }}
          >
            {service.title}
          </h3>

          {/* Description */}
          <p className="relative z-10 text-sm leading-relaxed text-white/55 mb-6">
            {service.description}
          </p>

          {/* Learn more action */}
          <span
            className="relative z-10 inline-flex items-center gap-2 text-xs font-semibold tracking-widest transition-all duration-300"
            style={{ color: isHovered ? service.color : "rgba(255,255,255,0.5)" }}
          >
            <span>LEARN MORE</span>
            <motion.span
              animate={{ x: isHovered && !reducedMotion ? 5 : 0 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
            >
              →
            </motion.span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headerDividerRef = useRef<HTMLDivElement>(null);
  const gradientHeadlineRef = useRef<HTMLSpanElement>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const { reducedMotion } = usePerformanceTier();
  const { playHover, playClick, playWhoosh } = useSound();

  // GSAP ScrollTrigger layered depth entrance (isolated on outer wrapper refs)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (gradientHeadlineRef.current) {
        gsap.fromTo(
          gradientHeadlineRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: 0.12,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      if (headerDividerRef.current) {
        gsap.fromTo(
          headerDividerRef.current,
          { scaleX: 0, opacity: 0 },
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.85,
            delay: 0.25,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      const cardOuters = gsap.utils.toArray<HTMLElement>(
        ".service-card-outer",
        gridRef.current
      );
      if (cardOuters.length > 0) {
        gsap.fromTo(
          cardOuters,
          {
            opacity: 0,
            y: 56,
            scale: 0.92,
            rotateX: 8,
            transformPerspective: 1000,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            duration: 0.8,
            stagger: 0.11,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    const rafRefresh = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafRefresh);
      ctx.revert();
    };
  }, [reducedMotion]);

  // Close breakdown modal on Escape
  useEffect(() => {
    if (!selectedService) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        playClick();
        setSelectedService(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedService, playClick]);

  const handleCloseModal = useCallback(() => {
    playClick();
    setSelectedService(null);
  }, [playClick]);

  const handleInquireService = useCallback(
    (service: Service) => {
      playClick();
      playWhoosh();
      setSelectedService(null);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("teng:select-service", {
            detail: {
              title: service.title,
              subject: `Inquiry: ${service.title}`,
            },
          })
        );
        window.history.replaceState(null, "", "#contact");
        const contactEl = document.getElementById("contact");
        if (contactEl) {
          if (!reducedMotion && window.__tengLenis) {
            window.__tengLenis.scrollTo(contactEl, { offset: 0, duration: 1.05 });
          } else {
            contactEl.scrollIntoView({
              behavior: reducedMotion ? "auto" : "smooth",
            });
          }
        }
      }
    },
    [playClick, playWhoosh, reducedMotion]
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative py-28 md:py-36 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #080D18 0%, #101522 100%)",
      }}
    >
      {/* Background grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(22,119,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(22,119,255,0.5) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 -left-32 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(22,119,255,0.08)" }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(133,92,255,0.08)" }}
      />

      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-20">
          <p className="text-xs font-bold tracking-[0.3em] mb-4" style={{ color: "#1677FF" }}>
            <KineticText text="WHAT I DO" mode="words" as="span" />
          </p>

          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none mb-6"
            style={{ color: "#F5F7FF" }}
          >
            <KineticText text="TURNING IDEAS" mode="chars" as="span" className="block" />
            <span
              ref={gradientHeadlineRef}
              className="block"
              style={{
                background: "linear-gradient(90deg, #1677FF, #00D9FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              INTO REALITY.
            </span>
          </h2>

          <div
            ref={headerDividerRef}
            className="h-px w-24 origin-left"
            style={{ background: "linear-gradient(90deg, #1677FF, transparent)" }}
          />
        </div>

        {/* Services grid: 2 + 2 + 1 layout */}
        <div ref={gridRef} className="space-y-6">
          {/* Row 1: 2 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES.slice(0, 2).map((service) => (
              <ServiceCard
                key={service.number}
                service={service}
                onSelect={setSelectedService}
                reducedMotion={reducedMotion}
                onHoverSound={playHover}
                onClickSound={playClick}
              />
            ))}
          </div>

          {/* Row 2: 2 cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SERVICES.slice(2, 4).map((service) => (
              <ServiceCard
                key={service.number}
                service={service}
                onSelect={setSelectedService}
                reducedMotion={reducedMotion}
                onHoverSound={playHover}
                onClickSound={playClick}
              />
            ))}
          </div>

          {/* Row 3: 1 card centered */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-start-1 md:col-span-2 md:max-w-lg md:mx-auto w-full">
              <ServiceCard
                service={SERVICES[4]}
                onSelect={setSelectedService}
                reducedMotion={reducedMotion}
                onHoverSound={playHover}
                onClickSound={playClick}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Service Breakdown Modal */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-modal-title"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-2xl p-6 sm:p-8 bg-brand-navy/95 border border-white/15 shadow-2xl overflow-hidden"
            >
              {/* Top glow line */}
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-[2px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${selectedService.color}, transparent)`,
                }}
              />

              {/* Close button */}
              <button
                type="button"
                data-cursor="button"
                onClick={handleCloseModal}
                onMouseEnter={playHover}
                aria-label="Close service details"
                className="absolute top-5 right-5 w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 text-white/60 hover:text-brand-white hover:border-brand-cyan/50 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Modal Header */}
              <div className="flex items-center gap-3.5 mb-5 pr-10">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    background: `${selectedService.color}20`,
                    border: `1px solid ${selectedService.color}50`,
                  }}
                >
                  <selectedService.icon
                    size={22}
                    style={{ color: selectedService.color }}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <span
                    className="text-[11px] font-mono font-bold tracking-[0.25em]"
                    style={{ color: selectedService.color }}
                  >
                    SERVICE {selectedService.number}
                  </span>
                  <h3
                    id="service-modal-title"
                    className="text-lg sm:text-xl font-bold tracking-wide text-brand-white"
                  >
                    {selectedService.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-white/70 leading-relaxed mb-6">
                {selectedService.overview}
              </p>

              {/* Deliverables */}
              <div className="mb-6">
                <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-white/50 mb-3">
                  Key Capabilities &amp; Deliverables
                </h4>
                <ul className="space-y-2.5">
                  {selectedService.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: selectedService.color }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack Badges */}
              <div className="flex flex-wrap gap-2 mb-7">
                {selectedService.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md text-xs font-mono text-white/75 bg-white/5 border border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Footer */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  data-cursor="button"
                  onClick={() => handleInquireService(selectedService)}
                  onMouseEnter={playHover}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-semibold tracking-wider uppercase text-brand-white shadow-glow-blue hover:shadow-[0_0_28px_rgba(0,217,255,0.45)] transition-all duration-300"
                  style={{
                    background: "linear-gradient(135deg, #1677FF 0%, #00D9FF 100%)",
                  }}
                >
                  <span>Inquire About This Service</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-cursor="button"
                  onClick={handleCloseModal}
                  onMouseEnter={playHover}
                  className="py-3.5 px-5 rounded-xl text-sm font-semibold text-white/65 bg-white/5 border border-white/10 hover:text-brand-white hover:border-white/25 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
