'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

/* ─── Above-the-fold static imports ─────────────────────────────────────── */
import LoadingScreen from '@/components/animations/LoadingScreen';
import Navigation from '@/components/navigation/Navigation';
import Hero from '@/components/hero/Hero';

function SectionSkeleton({
  bgClass = 'bg-brand-bg',
  minHeightClass = 'min-h-[600px]',
  label,
}: {
  bgClass?: string;
  minHeightClass?: string;
  label: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-label={`Loading ${label}`}
      className={`section ${bgClass} ${minHeightClass} flex items-center justify-center`}
    >
      <div className="section-container flex flex-col items-center gap-4 opacity-40">
        <div className="h-3 w-28 rounded-full bg-brand-cyan/30 animate-pulse" />
        <div className="h-10 w-64 max-w-full rounded-lg bg-white/10 animate-pulse" />
        <div className="h-4 w-96 max-w-full rounded-full bg-white/5 animate-pulse" />
      </div>
    </div>
  );
}

/* ─── Below-the-fold lazy imports ───────────────────────────────────────── */
const About = dynamic(() => import('@/components/about/About'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-bg" minHeightClass="min-h-[760px]" label="About" />,
});

const Skills = dynamic(() => import('@/components/skills/Skills'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-navy" minHeightClass="min-h-[760px]" label="Skills" />,
});

const Projects = dynamic(() => import('@/components/projects/Projects'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-navy" minHeightClass="min-h-[820px]" label="Projects" />,
});

const Journey = dynamic(() => import('@/components/journey/Journey'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-bg" minHeightClass="min-h-[760px]" label="Journey" />,
});

const Services = dynamic(() => import('@/components/services/Services'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-dark" minHeightClass="min-h-[720px]" label="Services" />,
});

const Universe = dynamic(() => import('@/components/universe/Universe'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-bg" minHeightClass="min-h-screen" label="Digital Universe" />,
});

const Contact = dynamic(() => import('@/components/contact/Contact'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-navy" minHeightClass="min-h-[720px]" label="Contact" />,
});

const Footer = dynamic(() => import('@/components/footer/Footer'), {
  ssr: true,
  loading: () => <SectionSkeleton bgClass="bg-brand-bg" minHeightClass="min-h-[320px]" label="Footer" />,
});

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <main className="relative" data-intro-done={introDone ? 'true' : 'false'}>
      {/* Cinematic loading screen — unmounts itself after completion */}
      <LoadingScreen onComplete={() => setIntroDone(true)} />

      {/* Sticky navigation */}
      <Navigation />

      {/* ── Sections ── */}
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Journey />
      <Services />
      <Universe />
      <Contact />
      <Footer />
    </main>
  );
}
