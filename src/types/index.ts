/* ==========================================================================
   TENG Portfolio — Shared TypeScript Interfaces
   ========================================================================== */

/* ─── Navigation ─────────────────────────────────────────────────────────── */
export interface NavItem {
  /** Display label shown in the navigation */
  label: string;
  /** Hash anchor or path to scroll/navigate to */
  href: string;
  /** Optional icon name (lucide-react) */
  icon?: string;
  /** Whether the link opens in a new tab */
  external?: boolean;
}

/* ─── Social Links ───────────────────────────────────────────────────────── */
export interface SocialLink {
  /** Platform name (e.g. "GitHub", "LinkedIn") */
  platform: string;
  /** Full URL */
  url: string;
  /** lucide-react icon name or custom SVG path */
  icon: string;
  /** Accessible label */
  ariaLabel: string;
  /** Brand hex color for hover tint */
  color?: string;
}

/* ─── Skills ─────────────────────────────────────────────────────────────── */
export interface Skill {
  /** Technology or tool name */
  name: string;
  /** Proficiency level 0–100 */
  level: number;
  /** lucide-react icon name or custom icon key */
  icon?: string;
  /** Number of years of experience */
  years?: number;
  /** Short description / note */
  description?: string;
  /** URL to official docs or site */
  url?: string;
}

export interface SkillCategory {
  /** Category display name */
  title: string;
  /** Short description of the skill group */
  description?: string;
  /** Brand accent color for the category (hex) */
  color: string;
  /** lucide-react icon name */
  icon: string;
  /** Skills belonging to this category */
  skills: Skill[];
}

/* ─── Projects ───────────────────────────────────────────────────────────── */
export type ProjectStatus = 'live' | 'wip' | 'archived' | 'concept';

export interface Project {
  /** Unique slug / identifier */
  id: string;
  /** Display name */
  title: string;
  /** Short one-liner shown in cards */
  tagline: string;
  /** Long description shown in detail view */
  description: string;
  /** Hero / thumbnail image URL */
  image: string;
  /** Additional screenshot URLs */
  screenshots?: string[];
  /** Technologies / stack used */
  tags: string[];
  /** Live URL */
  liveUrl?: string;
  /** Source code URL */
  repoUrl?: string;
  /** Case-study or blog URL */
  caseStudyUrl?: string;
  /** Current status */
  status: ProjectStatus;
  /** Whether to show on the featured / homepage grid */
  featured: boolean;
  /** Accent color for card gradient (hex) */
  color?: string;
  /** Year completed or started */
  year: number;
}

/* ─── Experience / Journey ───────────────────────────────────────────────── */
export type ExperienceType = 'work' | 'education' | 'freelance' | 'achievement';

export interface Experience {
  /** Unique identifier */
  id: string;
  /** Job title / degree / achievement title */
  title: string;
  /** Company, institution, or context */
  organization: string;
  /** Organization website */
  organizationUrl?: string;
  /** Start date — ISO string or year string */
  startDate: string;
  /** End date — ISO string, year, or "Present" */
  endDate: string | 'Present';
  /** Whether this is the current role */
  current: boolean;
  /** Location or "Remote" */
  location?: string;
  /** Rich description / bullet points */
  description: string;
  /** Key highlights or accomplishments */
  highlights?: string[];
  /** Technologies used */
  technologies?: string[];
  /** Type of entry for icon / styling */
  type: ExperienceType;
  /** Accent color (hex) */
  color?: string;
}

/* ─── Services ───────────────────────────────────────────────────────────── */
export interface Service {
  /** Unique identifier */
  id: string;
  /** Service display title */
  title: string;
  /** Short description shown on the card */
  description: string;
  /** Extended details for expanded view */
  details?: string;
  /** lucide-react icon name */
  icon: string;
  /** Deliverables or what's included */
  deliverables?: string[];
  /** Starting price or price range (optional) */
  priceRange?: string;
  /** Typical turnaround time */
  timeline?: string;
  /** Accent color for card gradient (hex) */
  color: string;
  /** Whether this is a featured / highlighted service */
  featured?: boolean;
}
