export type ProjectCategoryFilter = "fullstack" | "ai" | "devops";
export type ProjectColorKey = "blue" | "purple" | "cyan" | "orange";

export type Project = {
  id: string;
  number: string;
  title: string;
  description: string;
  longDescription: string;
  technologies: string[];
  category: string;
  categoryFilter: ProjectCategoryFilter;
  featured: boolean;
  github: string;
  live: string;
  color: string;
  colorKey: ProjectColorKey;
  accentColor: string;
  highlights: string[];
  architecture: string[];
};

export const projects: Project[] = [
  {
    id: "anjali-hotel",
    number: "01",
    title: "ANJALI HOTEL MANAGEMENT SYSTEM",
    description:
      "A hotel management and PR system featuring orders, employee management, attendance, payroll, and administrative workflows.",
    longDescription:
      "Anjali Hotel Management System is an end-to-end full-stack hospitality and operations platform engineered with Next.js, Node.js, Express.js, and MySQL. It unifies front-desk orders, guest relations, employee records, shift attendance tracking, automated payroll calculation, and executive administrative workflows in a single structured system.",
    technologies: ["Next.js", "Node.js", "Express.js", "MySQL"],
    category: "Full-Stack Web App",
    categoryFilter: "fullstack",
    featured: true,
    github: "",
    live: "",
    color: "from-[#1677FF] via-blue-600 to-[#00D9FF]",
    colorKey: "blue",
    accentColor: "#1677FF",
    highlights: [
      "Unified order processing & guest PR workflow management",
      "Staff directory with role-based administrative permissions",
      "Automated attendance logging linked directly to payroll runs",
      "Relational MySQL schema designed for transactional consistency",
    ],
    architecture: [
      "Next.js client interface with modular operational dashboards",
      "Express.js REST API layer running on Node.js",
      "Normalized MySQL tables for orders, staff, attendance, and payroll",
      "Structured server validation and administrative access controls",
    ],
  },
  {
    id: "ai-content-automation",
    number: "02",
    title: "AI CONTENT AUTOMATION",
    description:
      "An AI-powered content creation and publishing workflow designed to automate digital content production.",
    longDescription:
      "AI Content Automation is a cross-platform desktop application built with Electron and JavaScript that orchestrates multiple AI APIs into repeatable content pipelines. From automated ideation and copy synthesis to formatting and publishing workflows, it reduces manual overhead while keeping creators in control of templates and output quality.",
    technologies: ["Electron", "JavaScript", "AI APIs", "Automation"],
    category: "Desktop Application",
    categoryFilter: "ai",
    featured: true,
    github: "",
    live: "",
    color: "from-[#855CFF] via-purple-600 to-indigo-600",
    colorKey: "purple",
    accentColor: "#855CFF",
    highlights: [
      "Multi-provider AI API orchestration in one desktop workflow",
      "Configurable prompt templates and batch generation pipelines",
      "Automated scheduling and structured publishing queue",
      "Cross-platform desktop execution powered by Electron",
    ],
    architecture: [
      "Electron main/renderer process separation for desktop automation",
      "JavaScript pipeline runner chaining external AI APIs",
      "Local configuration & template persistence layer",
      "Event-driven publishing triggers with retry handling",
    ],
  },
  {
    id: "news-story-platform",
    number: "03",
    title: "NEWS & STORY PLATFORM",
    description:
      "A modern digital publishing and storytelling platform with multilingual content capabilities.",
    longDescription:
      "News & Story Platform is a Next.js and MySQL publishing ecosystem built for modern editorial teams and storytellers. Designed around fast content discovery and multilingual publishing workflows, it supports localized story editions, clean reading typography, structured categorization, and responsive media presentation across devices.",
    technologies: ["Next.js", "JavaScript", "MySQL"],
    category: "Web Platform",
    categoryFilter: "fullstack",
    featured: false,
    github: "",
    live: "",
    color: "from-[#00D9FF] via-cyan-500 to-[#1677FF]",
    colorKey: "cyan",
    accentColor: "#00D9FF",
    highlights: [
      "Multilingual article authoring and localized content delivery",
      "Editorial publishing workflow for news and long-form stories",
      "SEO-friendly Next.js rendering for fast article loads",
      "Category-driven content discovery backed by MySQL",
    ],
    architecture: [
      "Next.js pages & dynamic story routing in JavaScript",
      "Multilingual content schema mapped to MySQL tables",
      "Clean reader-focused UI with responsive editorial layouts",
      "API endpoints for story indexing, filtering, and retrieval",
    ],
  },
  {
    id: "devops-cicd-automation",
    number: "04",
    title: "DEVOPS & CI/CD AUTOMATION",
    description:
      "Cloud infrastructure, automated deployment, and continuous integration workflows.",
    longDescription:
      "DevOps & CI/CD Automation brings reproducible cloud provisioning and zero-friction delivery together using AWS, Terraform, Jenkins, and GitHub. Infrastructure environments are codified declaratively while automated build, verification, and release stages keep deployments reliable, auditable, and consistent across every push.",
    technologies: ["AWS", "Jenkins", "GitHub", "Terraform"],
    category: "DevOps & Cloud",
    categoryFilter: "devops",
    featured: false,
    github: "",
    live: "",
    color: "from-orange-500 via-amber-500 to-red-600",
    colorKey: "orange",
    accentColor: "#FF6B35",
    highlights: [
      "Declarative AWS cloud provisioning via Terraform modules",
      "Automated Jenkins build, test, and deployment pipelines",
      "GitHub webhook integration for continuous integration gates",
      "Repeatable environment setup minimizing configuration drift",
    ],
    architecture: [
      "Terraform IaC definitions for AWS compute, storage, and networking",
      "Jenkins pipeline orchestration triggered by GitHub branches",
      "Automated artifact packaging and environment promotion",
      "Health-check validation and deployment rollback safeguards",
    ],
  },
];
