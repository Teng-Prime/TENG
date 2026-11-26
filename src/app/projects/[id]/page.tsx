import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Info,
  Layers,
  Lock,
  MessageSquare,
} from "lucide-react";
import Navigation from "@/components/navigation/Navigation";
import Footer from "@/components/footer/Footer";
import KineticText from "@/components/animations/KineticText";
import { projects } from "@/data/projects";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

const TELEMETRY_LABELS: Record<
  string,
  { code: string; secondaryAccent: string; pattern: "blueprint" | "neural" | "editorial" | "cloud" }
> = {
  "01": {
    code: "ARCH // BLUEPRINT-01",
    secondaryAccent: "#FF8A3D",
    pattern: "blueprint",
  },
  "02": {
    code: "NEURAL // IRIS-02",
    secondaryAccent: "#00D9FF",
    pattern: "neural",
  },
  "03": {
    code: "PRESS // EDITION-03",
    secondaryAccent: "#1677FF",
    pattern: "editorial",
  },
  "04": {
    code: "CLOUD // TELEMETRY-04",
    secondaryAccent: "#10B981",
    pattern: "cloud",
  },
};

export function generateStaticParams() {
  return projects.map((project) => ({
    id: project.id,
  }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = projects.find((item) => item.id === params.id);

  if (!project) {
    return {
      title: "Project Not Found | TENG",
      description: "The requested portfolio project could not be located.",
    };
  }

  return {
    title: `${project.title} | TENG Portfolio`,
    description: project.description,
    openGraph: {
      title: `${project.title} — TENG Portfolio`,
      description: project.description,
      type: "article",
    },
  };
}

function HeaderSignaturePattern({
  pattern,
  accent,
  secondaryAccent,
}: {
  pattern: "blueprint" | "neural" | "editorial" | "cloud";
  accent: string;
  secondaryAccent: string;
}) {
  if (pattern === "neural") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="detail-neural" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 0 24 L 16 24 L 24 14 L 48 14 M 24 48 L 24 30 L 34 24"
              fill="none"
              stroke={accent}
              strokeWidth="0.9"
            />
            <circle cx="24" cy="14" r="2.2" fill={secondaryAccent} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#detail-neural)" />
      </svg>
    );
  }

  if (pattern === "editorial") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="detail-editorial" width="36" height="28" patternUnits="userSpaceOnUse">
            <line
              x1="0"
              y1="9"
              x2="36"
              y2="9"
              stroke={accent}
              strokeWidth="0.6"
              strokeDasharray="6 3"
            />
            <line
              x1="18"
              y1="0"
              x2="18"
              y2="28"
              stroke="#F5F7FF"
              strokeWidth="0.3"
              strokeOpacity="0.25"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#detail-editorial)" />
      </svg>
    );
  }

  if (pattern === "cloud") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="detail-cloud" width="48" height="42" patternUnits="userSpaceOnUse">
            <polygon
              points="24,2 44,12 44,30 24,40 4,30 4,12"
              fill="none"
              stroke={secondaryAccent}
              strokeWidth="0.85"
            />
            <circle cx="24" cy="21" r="2" fill="#00D9FF" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#detail-cloud)" />
      </svg>
    );
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="detail-blueprint" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M 34 0 L 0 0 0 34" fill="none" stroke={accent} strokeWidth="0.7" />
          <circle cx="0" cy="0" r="1.8" fill={secondaryAccent} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#detail-blueprint)" />
    </svg>
  );
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  const index = projects.findIndex((item) => item.id === params.id);
  if (index === -1) {
    notFound();
  }

  const project = projects[index];
  const prevProject =
    projects[(index - 1 + projects.length) % projects.length];
  const nextProject = projects[(index + 1) % projects.length];

  const hasValidLive = project.live.trim().startsWith("http");
  const hasValidGithub = project.github.trim().startsWith("http");
  const accent = project.accentColor || "#1677FF";
  const telemetry = TELEMETRY_LABELS[project.number] ?? {
    code: `SYS // NODE-${project.number}`,
    secondaryAccent: "#00D9FF",
    pattern: "blueprint",
  };
  const primaryGlow =
    project.number === "04" ? telemetry.secondaryAccent : accent;

  return (
    <div className="min-h-screen flex flex-col bg-[#05070B] text-[#F5F7FF]">
      <Navigation />

      <main className="relative flex-1 pt-28 pb-24 overflow-hidden">
        {/* Background radial glow & subtle grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #F5F7FF 1px, transparent 1px), linear-gradient(to bottom, #F5F7FF 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="pointer-events-none absolute -top-40 right-0 w-[620px] h-[620px] rounded-full blur-3xl opacity-18"
          style={{
            background: `radial-gradient(circle, ${primaryGlow} 0%, transparent 70%)`,
          }}
        />
        <div
          className="pointer-events-none absolute bottom-10 -left-32 w-[480px] h-[480px] rounded-full blur-3xl opacity-12"
          style={{
            background: `radial-gradient(circle, ${telemetry.secondaryAccent} 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-12">
          {/* ── Breadcrumb Back Link ── */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 animate-fade-in">
            <Link
              href="/#projects"
              data-cursor="button"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#F5F7FF]/65 hover:text-[#00D9FF] transition-colors"
            >
              <ArrowLeft size={15} />
              Back to Projects
            </Link>

            <div className="flex items-center gap-3">
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase tracking-[0.22em]"
                style={{ color: telemetry.secondaryAccent }}
              >
                <Activity size={11} />
                {telemetry.code}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#F5F7FF]/45">
                Case Study // {project.number} of{" "}
                {String(projects.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* ── Full-Width Futuristic Project Header ── */}
          <header
            data-cursor="explore"
            className="relative rounded-3xl border bg-[#080D18]/90 backdrop-blur-xl p-7 sm:p-10 lg:p-12 mb-10 overflow-hidden animate-fade-in"
            style={{
              borderColor: `${primaryGlow}48`,
              boxShadow: `0 25px 70px -20px rgba(0, 0, 0, 0.85), 0 0 48px ${primaryGlow}22`,
            }}
          >
            {/* Gradient header band & unique project pattern */}
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${project.color} opacity-[0.12]`}
            />
            <HeaderSignaturePattern
              pattern={telemetry.pattern}
              accent={accent}
              secondaryAccent={telemetry.secondaryAccent}
            />

            {/* Ghosted number */}
            <div
              className="pointer-events-none select-none absolute -bottom-6 right-6 font-display font-black leading-none"
              style={{
                fontSize: "clamp(6rem, 15vw, 12rem)",
                color: "transparent",
                WebkitTextStroke: `1.5px ${primaryGlow}38`,
              }}
            >
              {project.number}
            </div>

            <div className="relative z-10 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2.5 mb-6">
                <span
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest border"
                  style={{
                    color: primaryGlow,
                    borderColor: `${primaryGlow}55`,
                    backgroundColor: `${primaryGlow}18`,
                  }}
                >
                  <Layers size={12} />
                  {project.category}
                </span>

                <span className="px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest border border-white/10 bg-white/[0.04] text-[#F5F7FF]/70">
                  {project.categoryFilter}
                </span>

                {project.featured && (
                  <span className="px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest border border-[#00D9FF]/35 bg-[#00D9FF]/10 text-[#00D9FF]">
                    ★ Featured Work
                  </span>
                )}
              </div>

              <KineticText
                text={project.title}
                mode="chars"
                as="h1"
                triggerOnMount
                className="font-display font-black text-[#F5F7FF] tracking-tight leading-[0.98] mb-5"
                style={{ fontSize: "clamp(2.1rem, 5vw, 4.2rem)" }}
              />

              <KineticText
                text={project.description}
                mode="words"
                as="p"
                delay={0.18}
                triggerOnMount
                className="text-[#F5F7FF]/75 text-base sm:text-lg leading-relaxed max-w-3xl"
              />

              {/* Architectural Telemetry Strip */}
              <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
                <div className="rounded-xl border border-white/10 bg-[#05070B]/65 px-3.5 py-2.5 backdrop-blur-md">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#F5F7FF]/40">
                    Node Index
                  </span>
                  <span
                    className="font-mono text-sm font-bold"
                    style={{ color: primaryGlow }}
                  >
                    #{project.number}
                  </span>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#05070B]/65 px-3.5 py-2.5 backdrop-blur-md">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#F5F7FF]/40">
                    Stack Modules
                  </span>
                  <span className="font-mono text-sm font-bold text-[#F5F7FF]">
                    {String(project.technologies.length).padStart(2, "0")} Core
                  </span>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#05070B]/65 px-3.5 py-2.5 backdrop-blur-md">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#F5F7FF]/40">
                    System Layers
                  </span>
                  <span className="font-mono text-sm font-bold text-[#F5F7FF]">
                    {String(project.architecture.length).padStart(2, "0")} Tiers
                  </span>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#05070B]/65 px-3.5 py-2.5 backdrop-blur-md">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#F5F7FF]/40">
                    Repo Status
                  </span>
                  <span className="font-mono text-sm font-bold text-[#00D9FF]">
                    {hasValidGithub ? "Public" : "Private"}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom accent line */}
            <div
              className="mt-8 h-px w-full opacity-70"
              style={{
                background: `linear-gradient(90deg, ${primaryGlow}, ${telemetry.secondaryAccent}, transparent)`,
              }}
            />
          </header>

          {/* ── Content Grid ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            {/* Left Main Narrative */}
            <div className="lg:col-span-8 space-y-8">
              {/* Overview */}
              <section
                className="rounded-2xl border border-white/10 bg-[#080D18]/75 backdrop-blur-xl p-6 sm:p-8 animate-fade-in"
                style={{ animationDelay: "80ms", animationFillMode: "both" }}
              >
                <KineticText
                  text="01 — Project Overview"
                  mode="tracking"
                  as="h2"
                  className="font-mono text-xs uppercase tracking-[0.25em] text-[#00D9FF] mb-4"
                />
                <p className="text-[#F5F7FF]/80 text-base leading-relaxed">
                  {project.longDescription}
                </p>
              </section>

              {/* Key Highlights */}
              <section
                className="rounded-2xl border border-white/10 bg-[#080D18]/75 backdrop-blur-xl p-6 sm:p-8 animate-fade-in"
                style={{ animationDelay: "140ms", animationFillMode: "both" }}
              >
                <KineticText
                  text="02 — Core Capabilities & Highlights"
                  mode="tracking"
                  as="h2"
                  className="font-mono text-xs uppercase tracking-[0.25em] text-[#00D9FF] mb-5"
                />
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/15 transition-colors p-4"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0"
                        style={{ color: primaryGlow }}
                      />
                      <span className="text-sm text-[#F5F7FF]/80 leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Architecture */}
              <section
                className="rounded-2xl border border-white/10 bg-[#080D18]/75 backdrop-blur-xl p-6 sm:p-8 animate-fade-in"
                style={{ animationDelay: "200ms", animationFillMode: "both" }}
              >
                <KineticText
                  text="03 — System Architecture"
                  mode="tracking"
                  as="h2"
                  className="font-mono text-xs uppercase tracking-[0.25em] text-[#00D9FF] mb-5"
                />
                <div className="space-y-3">
                  {project.architecture.map((layer, idx) => (
                    <div
                      key={layer}
                      data-cursor="explore"
                      className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/15 transition-all px-4 py-3.5"
                    >
                      <span
                        className="font-mono text-xs font-bold px-2.5 py-1 rounded-md border shrink-0"
                        style={{
                          color: primaryGlow,
                          borderColor: `${primaryGlow}44`,
                          backgroundColor: `${primaryGlow}14`,
                        }}
                      >
                        L{idx + 1}
                      </span>
                      <span className="text-sm text-[#F5F7FF]/80">{layer}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              {/* Technology Stack */}
              <div
                className="rounded-2xl border border-white/10 bg-[#080D18]/75 backdrop-blur-xl p-6 animate-fade-in"
                style={{ animationDelay: "120ms", animationFillMode: "both" }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Cpu size={15} style={{ color: primaryGlow }} />
                  <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-[#F5F7FF]/85">
                    Tech Stack
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono px-3 py-1.5 rounded-lg border transition-colors hover:bg-white/[0.08]"
                      style={{
                        color: "#F5F7FF",
                        borderColor: `${primaryGlow}38`,
                        backgroundColor: `${primaryGlow}14`,
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Honest Links & Availability Notice */}
              <div
                className="rounded-2xl border border-white/10 bg-[#080D18]/75 backdrop-blur-xl p-6 space-y-4 animate-fade-in"
                style={{ animationDelay: "180ms", animationFillMode: "both" }}
              >
                <div className="flex items-center gap-2">
                  <Info size={15} className="text-[#00D9FF]" />
                  <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-[#F5F7FF]/85">
                    Access &amp; Availability
                  </h2>
                </div>

                {(!hasValidLive || !hasValidGithub) && (
                  <p className="text-xs text-[#F5F7FF]/60 leading-relaxed rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                    Public live deployment and/or source repository URLs are
                    currently private or unpublished for this project. Reach out
                    if you&apos;d like a walkthrough or technical demo.
                  </p>
                )}

                <div className="space-y-2.5">
                  {hasValidLive ? (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="button"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold text-[#05070B] transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: accent }}
                    >
                      <ExternalLink size={14} />
                      Open Live Deployment
                    </a>
                  ) : (
                    <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-xs font-mono text-[#F5F7FF]/50">
                      <span className="inline-flex items-center gap-2">
                        <Lock size={13} />
                        Live Preview
                      </span>
                      <span>Unpublished</span>
                    </div>
                  )}

                  {hasValidGithub ? (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="button"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/15 text-xs font-semibold text-[#F5F7FF] hover:border-white/35 hover:bg-white/[0.04] transition-colors"
                    >
                      <Github size={14} />
                      View Source on GitHub
                    </a>
                  ) : (
                    <div className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-white/10 bg-white/[0.02] text-xs font-mono text-[#F5F7FF]/50">
                      <span className="inline-flex items-center gap-2">
                        <Github size={13} />
                        Source Repository
                      </span>
                      <span>Private</span>
                    </div>
                  )}

                  <Link
                    href="/#contact"
                    data-cursor="button"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold text-[#05070B] transition-opacity hover:opacity-90"
                    style={{
                      background:
                        "linear-gradient(135deg, #1677FF 0%, #00D9FF 100%)",
                    }}
                  >
                    <MessageSquare size={14} />
                    Request Walkthrough / Contact
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* ── Prev / Next Project Navigation ── */}
          <nav
            aria-label="Project navigation"
            className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-8 border-t border-white/10"
          >
            <Link
              href={`/projects/${prevProject.id}`}
              data-cursor="button"
              className="group rounded-2xl border border-white/10 bg-[#080D18]/75 p-5 hover:border-[#00D9FF]/45 transition-all"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#F5F7FF]/45 group-hover:text-[#00D9FF] transition-colors">
                <ArrowLeft size={13} />
                Previous Project
              </span>
              <p className="mt-2 font-display font-bold text-base sm:text-lg text-[#F5F7FF] group-hover:text-[#00D9FF] transition-colors">
                {prevProject.number} — {prevProject.title}
              </p>
            </Link>

            <Link
              href={`/projects/${nextProject.id}`}
              data-cursor="button"
              className="group rounded-2xl border border-white/10 bg-[#080D18]/75 p-5 text-left sm:text-right hover:border-[#00D9FF]/45 transition-all"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#F5F7FF]/45 group-hover:text-[#00D9FF] transition-colors">
                Next Project
                <ArrowRight size={13} />
              </span>
              <p className="mt-2 font-display font-bold text-base sm:text-lg text-[#F5F7FF] group-hover:text-[#00D9FF] transition-colors">
                {nextProject.number} — {nextProject.title}
              </p>
            </Link>
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  );
}
