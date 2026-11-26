"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Briefcase,
  GraduationCap,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import {
  experience as importedExperience,
  type Experience,
  type ExperienceType,
} from "@/data/experience";
import KineticText from "@/components/animations/KineticText";
import { useSound } from "@/components/ui/SoundProvider";
import { usePerformanceTier } from "@/hooks/usePerformanceTier";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const FALLBACK_EXPERIENCE: Experience[] = [
  {
    id: "chapter-01",
    year: "Year 01",
    title: "Chapter 01 — The Beginning",
    description:
      "Every journey starts with a spark. Diving headfirst into the fundamentals of programming, logic, and what it means to build something from nothing.",
    technologies: ["HTML", "CSS", "JavaScript", "Git"],
    type: "milestone",
  },
  {
    id: "chapter-02",
    year: "Year 02",
    title: "Chapter 02 — Building Foundations",
    description:
      "Connecting front-end interfaces to back-end logic, persisting data, and mastering the full request-response cycle.",
    technologies: ["React", "Node.js", "Express.js", "MySQL"],
    type: "education",
  },
  {
    id: "chapter-03",
    year: "Year 03",
    title: "Chapter 03 — Shipping Real Projects",
    description:
      "Theory met practice as meaningful digital products were designed, built, and deployed into real-world production.",
    technologies: ["Next.js", "REST APIs", "Tailwind CSS", "Railway"],
    type: "work",
  },
  {
    id: "chapter-04",
    year: "Year 04",
    title: "Chapter 04 — Embracing the Cloud & Automation",
    description:
      "Infrastructure-as-code, CI/CD pipelines, containers, and cloud engineering transformed how software is delivered.",
    technologies: ["AWS", "Docker", "Jenkins", "Terraform", "GitHub Actions"],
    type: "milestone",
  },
  {
    id: "chapter-05",
    year: "Now",
    title: "Chapter 05 — AI, Innovation & What's Next",
    description:
      "Integrating AI APIs, building intelligent automation tools, and exploring the frontier of software engineering.",
    technologies: ["AI APIs", "Workflow Automation", "API Integrations", "AI Tools"],
    type: "milestone",
  },
];

const EXPERIENCE_ITEMS: Experience[] =
  Array.isArray(importedExperience) && importedExperience.length > 0
    ? importedExperience
    : FALLBACK_EXPERIENCE;

const TYPE_META: Record<
  ExperienceType,
  {
    label: string;
    color: string;
    rgbaBorder: string;
    rgbaBg: string;
    rgbaGlow: string;
    Icon: typeof GraduationCap;
  }
> = {
  education: {
    label: "Education",
    color: "#1677FF",
    rgbaBorder: "rgba(22, 119, 255, 0.45)",
    rgbaBg: "rgba(22, 119, 255, 0.12)",
    rgbaGlow: "rgba(22, 119, 255, 0.45)",
    Icon: GraduationCap,
  },
  work: {
    label: "Work",
    color: "#00D9FF",
    rgbaBorder: "rgba(0, 217, 255, 0.45)",
    rgbaBg: "rgba(0, 217, 255, 0.12)",
    rgbaGlow: "rgba(0, 217, 255, 0.45)",
    Icon: Briefcase,
  },
  milestone: {
    label: "Milestone",
    color: "#855CFF",
    rgbaBorder: "rgba(133, 92, 255, 0.45)",
    rgbaBg: "rgba(133, 92, 255, 0.12)",
    rgbaGlow: "rgba(133, 92, 255, 0.45)",
    Icon: Sparkles,
  },
};

function YearBadge({
  year,
  color,
  glow,
}: {
  year: string;
  color: string;
  glow: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs font-bold uppercase tracking-widest border backdrop-blur-md"
      style={{
        color,
        borderColor: glow,
        backgroundColor: "rgba(8, 13, 24, 0.85)",
        boxShadow: `0 0 20px ${glow.replace("0.45", "0.28")}`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full animate-pulse"
        style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
      />
      {year}
    </span>
  );
}

function TimelineItem({
  item,
  index,
  isIlluminated,
  onCardHover,
}: {
  item: Experience;
  index: number;
  isIlluminated: boolean;
  onCardHover: () => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(rowRef, { once: true, margin: "-90px" });

  // Alternate left (even) and right (odd) on desktop
  const isLeftOnDesktop = index % 2 === 0;
  const meta = TYPE_META[item.type] ?? TYPE_META.milestone;
  const TypeIcon = meta.Icon;
  const paddedNumber = String(index + 1).padStart(2, "0");

  const cardContent = (
    <motion.div
      data-cursor="explore"
      onMouseEnter={onCardHover}
      initial={{
        opacity: 0,
        x: isLeftOnDesktop ? -52 : 52,
        y: 16,
      }}
      animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{
        duration: 0.7,
        delay: 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative rounded-2xl border bg-white/[0.03] backdrop-blur-xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1"
      style={{
        borderColor: isIlluminated
          ? meta.rgbaBorder
          : "rgba(245, 247, 255, 0.09)",
        boxShadow: isIlluminated
          ? `0 16px 45px -16px rgba(0,0,0,0.75), 0 0 26px ${meta.rgbaGlow.replace(
              "0.45",
              "0.14"
            )}`
          : "0 12px 40px -16px rgba(0, 0, 0, 0.7)",
      }}
      whileHover={{
        borderColor: meta.rgbaBorder,
        boxShadow: `0 18px 45px -15px rgba(0,0,0,0.8), 0 0 32px ${meta.rgbaGlow.replace(
          "0.45",
          "0.24"
        )}`,
      }}
    >
      {/* Subtle top-corner ambient glow */}
      <div
        className="pointer-events-none absolute -top-px left-6 right-6 h-px transition-opacity duration-300"
        style={{
          opacity: isIlluminated ? 0.9 : 0.4,
          background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`,
        }}
      />

      {/* Card Header: Glowing year badge + type badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className={isLeftOnDesktop ? "block" : "block md:hidden"}>
          <YearBadge year={item.year} color={meta.color} glow={meta.rgbaGlow} />
        </div>

        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest px-3 py-1 rounded-full border"
          style={{
            color: meta.color,
            borderColor: meta.rgbaBorder,
            backgroundColor: meta.rgbaBg,
          }}
        >
          <TypeIcon size={13} />
          {meta.label}
        </span>
      </div>

      <h3 className="font-display font-bold text-lg sm:text-xl text-[#F5F7FF] tracking-tight mb-3 transition-transform duration-300 group-hover:translate-x-1">
        {item.title}
      </h3>

      <p className="text-[#F5F7FF]/65 text-sm leading-relaxed mb-5">
        {item.description}
      </p>

      {/* Technologies */}
      <div className="flex flex-wrap gap-1.5">
        {item.technologies.map((tech) => (
          <span
            key={tech}
            className="text-[11px] font-mono px-2.5 py-1 rounded-md border transition-colors duration-200"
            style={{
              color: "#F5F7FF",
              borderColor: meta.rgbaBorder.replace("0.45", "0.25"),
              backgroundColor: meta.rgbaBg.replace("0.12", "0.08"),
            }}
          >
            {tech}
          </span>
        ))}
      </div>
    </motion.div>
  );

  return (
    <div
      ref={rowRef}
      data-journey-row
      className="relative grid grid-cols-1 md:grid-cols-2 items-center gap-6 md:gap-0 pl-14 md:pl-0"
    >
      {/* ── Ghosted Milestone Index/Year Parallax Watermark (GSAP ONLY) ── */}
      <div
        data-journey-watermark
        aria-hidden="true"
        className={`pointer-events-none select-none hidden md:flex flex-col absolute top-1/2 -translate-y-1/2 z-0 ${
          isLeftOnDesktop
            ? "right-[6%] items-end text-right"
            : "left-[6%] items-start text-left"
        }`}
      >
        <span
          className="font-display font-black leading-none tracking-tighter transition-opacity duration-500"
          style={{
            fontSize: "clamp(4.5rem, 8vw, 7.5rem)",
            color: "transparent",
            WebkitTextStroke: `1.2px ${
              isIlluminated ? meta.rgbaBorder : "rgba(245, 247, 255, 0.08)"
            }`,
            opacity: isIlluminated ? 0.55 : 0.25,
          }}
        >
          {paddedNumber}
        </span>
        <span
          className="font-mono text-xs uppercase tracking-[0.35em] mt-1 transition-colors duration-500"
          style={{
            color: isIlluminated ? meta.color : "rgba(245, 247, 255, 0.16)",
          }}
        >
          {item.year}
        </span>
      </div>

      {/* ── Central Connecting Node (GSAP illuminated when scroll beam crosses) ── */}
      <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-7 md:top-1/2 md:-translate-y-1/2 z-20 flex items-center justify-center">
        <div
          data-journey-node={index}
          data-illuminated={isIlluminated ? "true" : "false"}
          className="relative flex items-center justify-center w-10 h-10 rounded-full border bg-[#05070B] transition-all duration-500"
          style={{
            borderColor: isIlluminated ? meta.color : "rgba(245,247,255,0.22)",
            boxShadow: isIlluminated
              ? `0 0 26px ${meta.rgbaGlow}, 0 0 48px ${meta.rgbaGlow.replace(
                  "0.45",
                  "0.22"
                )}`
              : "0 0 10px rgba(0,0,0,0.6)",
            transform: isIlluminated ? "scale(1.08)" : "scale(0.96)",
          }}
        >
          <span
            className="w-3 h-3 rounded-full transition-all duration-500"
            style={{
              backgroundColor: isIlluminated
                ? meta.color
                : "rgba(245,247,255,0.3)",
              boxShadow: isIlluminated ? `0 0 14px ${meta.color}` : "none",
            }}
          />
          <span
            data-journey-node-pulse={index}
            className="pointer-events-none absolute inset-0 rounded-full opacity-0"
            style={{ border: `2px solid ${meta.color}` }}
          />
        </div>
      </div>

      {/* ── Desktop Left Column ── */}
      <div className="relative z-10 md:pr-14">
        {isLeftOnDesktop ? (
          cardContent
        ) : (
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="hidden md:flex flex-col items-end text-right"
          >
            <YearBadge year={item.year} color={meta.color} glow={meta.rgbaGlow} />
            <span className="mt-2 font-mono text-xs text-[#F5F7FF]/40 tracking-widest uppercase">
              {paddedNumber} / {meta.label}
            </span>
          </motion.div>
        )}
      </div>

      {/* ── Desktop Right Column ── */}
      <div className="relative z-10 md:pl-14">
        {!isLeftOnDesktop ? (
          cardContent
        ) : (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="hidden md:flex flex-col items-start text-left"
          >
            <span className="font-mono text-xs text-[#F5F7FF]/40 tracking-widest uppercase">
              Milestone {paddedNumber}
            </span>
            <span
              className="mt-1 font-display font-bold text-sm tracking-wide"
              style={{ color: meta.color }}
            >
              {meta.label} Phase
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function WhatsNextNode({ isIlluminated }: { isIlluminated: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div ref={ref} className="relative pt-8 pl-14 md:pl-0">
      {/* Question mark node on the spine */}
      <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-8 z-20">
        <div
          data-journey-node="next"
          className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 bg-[#05070B] transition-all duration-500 ${
            isIlluminated ? "scale-110" : "scale-100"
          }`}
          style={{
            borderColor: isIlluminated ? "#00D9FF" : "rgba(0,217,255,0.4)",
            boxShadow: isIlluminated
              ? "0 0 32px rgba(0, 217, 255, 0.72), 0 0 70px rgba(22, 119, 255, 0.35)"
              : "0 0 18px rgba(0, 217, 255, 0.25)",
          }}
        >
          <span className="font-display font-black text-xl text-[#00D9FF]">
            ?
          </span>
          <span
            data-journey-node-pulse="next"
            className="pointer-events-none absolute inset-0 rounded-full opacity-0 border-2 border-[#00D9FF]"
          />
        </div>
      </div>

      {/* Centered "WHAT'S NEXT" card */}
      <motion.div
        data-cursor="explore"
        initial={{ opacity: 0, y: 32 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="md:mt-16 md:max-w-lg md:mx-auto rounded-2xl border border-dashed border-[#00D9FF]/40 bg-gradient-to-br from-[#1677FF]/10 via-[#080D18]/80 to-[#855CFF]/10 backdrop-blur-xl p-7 text-left md:text-center"
        style={{
          boxShadow: "0 0 40px rgba(0, 217, 255, 0.08)",
        }}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 text-[#00D9FF] font-mono text-[11px] uppercase tracking-widest mb-4">
          <HelpCircle size={13} />
          Next Chapter
        </div>

        <h3 className="font-display font-black text-2xl sm:text-3xl text-[#F5F7FF] tracking-tight mb-2">
          WHAT&apos;S NEXT
        </h3>
        <p className="text-[#F5F7FF]/65 text-sm sm:text-base">
          The story continues... Building bolder systems, deeper AI
          automation, and the next wave of digital products.
        </p>
      </motion.div>
    </div>
  );
}

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const spineTrackRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLDivElement>(null);
  const travelerOrbRef = useRef<HTMLDivElement>(null);

  const [litIndices, setLitIndices] = useState<Record<string, boolean>>({});
  const { reducedMotion } = usePerformanceTier();
  const { playHover } = useSound();

  const isHeadingInView = useInView(headingRef, { once: true, margin: "-80px" });

  useIsomorphicLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const sectionEl = sectionRef.current;
    const timelineEl = timelineRef.current;
    const spineTrackEl = spineTrackRef.current;
    const spineFillEl = spineFillRef.current;
    const travelerOrbEl = travelerOrbRef.current;

    if (
      !sectionEl ||
      !timelineEl ||
      !spineTrackEl ||
      !spineFillEl ||
      !travelerOrbEl
    ) {
      return;
    }

    if (reducedMotion) {
      gsap.set(spineFillEl, { scaleY: 1 });
      gsap.set(travelerOrbEl, { y: spineTrackEl.clientHeight });
      const allLit: Record<string, boolean> = { next: true };
      EXPERIENCE_ITEMS.forEach((_, idx) => {
        allLit[String(idx)] = true;
      });
      setLitIndices(allLit);
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Progressive Timeline Spine Draw (GSAP ScrollTrigger ONLY)
      gsap.fromTo(
        spineFillEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: timelineEl,
            start: "top 72%",
            end: "bottom 72%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );

      // 2. Glowing Traveler Orb along the spine tip
      gsap.fromTo(
        travelerOrbEl,
        { y: 0 },
        {
          y: () => spineTrackEl.clientHeight,
          ease: "none",
          scrollTrigger: {
            trigger: timelineEl,
            start: "top 72%",
            end: "bottom 72%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );

      // 3. Node pulse illumination when scroll beam crosses each milestone
      const nodeEls =
        gsap.utils.toArray<HTMLElement>("[data-journey-node]");
      nodeEls.forEach((nodeEl) => {
        const key = nodeEl.getAttribute("data-journey-node") ?? "";
        const pulseRing = nodeEl.querySelector<HTMLElement>(
          "[data-journey-node-pulse]"
        );

        ScrollTrigger.create({
          trigger: nodeEl,
          start: "top 74%",
          onEnter: () => {
            setLitIndices((prev) =>
              prev[key] ? prev : { ...prev, [key]: true }
            );
            if (pulseRing) {
              gsap.fromTo(
                pulseRing,
                { scale: 1, opacity: 0.8 },
                {
                  scale: 2.35,
                  opacity: 0,
                  duration: 0.75,
                  ease: "power2.out",
                  overwrite: "auto",
                }
              );
            }
          },
          onLeaveBack: () => {
            setLitIndices((prev) =>
              !prev[key] ? prev : { ...prev, [key]: false }
            );
          },
        });
      });

      // 4. Parallax depth shift on ghosted milestone index/year watermarks (GSAP ONLY)
      const watermarks = gsap.utils.toArray<HTMLElement>(
        "[data-journey-watermark]"
      );
      watermarks.forEach((wmEl, idx) => {
        const rowContainer = wmEl.closest("[data-journey-row]") ?? wmEl;
        const shift = idx % 2 === 0 ? 34 : -34;
        gsap.fromTo(
          wmEl,
          { y: -shift },
          {
            y: shift,
            ease: "none",
            scrollTrigger: {
              trigger: rowContainer,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, sectionEl);

    const refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshRaf);
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative py-28 md:py-36 overflow-x-clip"
      style={{ backgroundColor: "#05070B" }}
    >
      {/* Background ambient glows */}
      <div
        className="pointer-events-none absolute top-20 left-1/4 w-[480px] h-[480px] rounded-full blur-3xl opacity-10"
        style={{ background: "radial-gradient(circle, #1677FF 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute bottom-32 right-1/4 w-[500px] h-[500px] rounded-full blur-3xl opacity-10"
        style={{ background: "radial-gradient(circle, #855CFF 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-12">
        {/* ── Section Heading ── */}
        <div ref={headingRef} className="mb-16 md:mb-24">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={isHeadingInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4 mb-6"
          >
            <span className="font-mono text-[#855CFF] text-xs sm:text-sm tracking-[0.28em] uppercase">
              04 — Evolution
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-[#855CFF]/50 via-[#00D9FF]/25 to-transparent" />
          </motion.div>

          <div className="overflow-hidden">
            <h2
              className="font-display font-black text-[#F5F7FF] leading-[0.92] tracking-tight"
              style={{ fontSize: "clamp(2.85rem, 8.5vw, 7.5rem)" }}
            >
              <KineticText
                text="THE"
                mode="chars"
                as="span"
                className="inline-block mr-3 sm:mr-5"
              />
              <motion.span
                initial={{ y: "90%", opacity: 0 }}
                animate={isHeadingInView ? { y: 0, opacity: 1 } : {}}
                transition={{
                  duration: 0.75,
                  delay: 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="inline-block"
                style={{
                  background:
                    "linear-gradient(135deg, #1677FF 0%, #00D9FF 50%, #855CFF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                JOURNEY.
              </motion.span>
            </h2>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={isHeadingInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="text-[#F5F7FF]/60 text-base sm:text-lg max-w-xl leading-relaxed"
            >
              From first lines of code to full-stack platforms, cloud pipelines,
              and AI-driven automation.
            </motion.p>

            {/* Color Legend */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isHeadingInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.35, duration: 0.55 }}
              className="flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-wider text-[#F5F7FF]/70"
            >
              {(["education", "work", "milestone"] as ExperienceType[]).map(
                (type) => (
                  <span key={type} className="inline-flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{
                        backgroundColor: TYPE_META[type].color,
                        boxShadow: `0 0 10px ${TYPE_META[type].color}`,
                      }}
                    />
                    {TYPE_META[type].label}
                  </span>
                )
              )}
            </motion.div>
          </div>
        </div>

        {/* ── Timeline Container ── */}
        <div ref={timelineRef} className="relative">
          {/* Background guide spine */}
          <div className="absolute left-6 md:left-1/2 -translate-x-1/2 top-0 bottom-16 w-[2px] bg-white/[0.07]" />

          {/* GSAP ScrollTrigger Spine + Glowing Traveler Orb */}
          <div
            ref={spineTrackRef}
            className="pointer-events-none absolute left-6 md:left-1/2 -translate-x-1/2 top-0 bottom-16 w-4 flex justify-center"
          >
            <div
              ref={spineFillRef}
              className="w-[2.5px] h-full rounded-full origin-top will-change-transform"
              style={{
                transform: "scaleY(0)",
                background:
                  "linear-gradient(180deg, #1677FF 0%, #00D9FF 50%, #855CFF 100%)",
                boxShadow: "0 0 14px rgba(0, 217, 255, 0.45)",
              }}
            />

            {/* Glowing tip traveler orb */}
            <div
              ref={travelerOrbRef}
              className="absolute top-0 left-1/2 w-0 h-0"
            >
              <div
                className="-translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#00D9FF]"
                style={{
                  boxShadow:
                    "0 0 16px rgba(0, 217, 255, 0.95), 0 0 32px rgba(22, 119, 255, 0.65)",
                }}
              />
            </div>
          </div>

          {/* Timeline Entries */}
          <div className="space-y-14 md:space-y-20">
            {EXPERIENCE_ITEMS.map((item, index) => (
              <TimelineItem
                key={item.id}
                item={item}
                index={index}
                isIlluminated={Boolean(litIndices[String(index)])}
                onCardHover={() => playHover()}
              />
            ))}
          </div>

          {/* Final "WHAT'S NEXT" node */}
          <WhatsNextNode isIlluminated={Boolean(litIndices.next)} />
        </div>
      </div>
    </section>
  );
}
