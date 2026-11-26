export type ExperienceType = "education" | "work" | "milestone";

export type Experience = {
  id: string;
  year: string;
  title: string;
  description: string;
  technologies: string[];
  type: ExperienceType;
};

/**
 * Journey timeline — placeholder milestone entries.
 * Real employers, institutions, and qualifications are intentionally omitted.
 */
export const experience: Experience[] = [
  {
    id: "chapter-01",
    year: "Year 01",
    title: "Chapter 01 — The Beginning",
    description:
      "Every journey starts with a spark. This was the moment curiosity took over — diving headfirst into the fundamentals of programming, logic, and what it means to build something from nothing. The terminal became a creative playground.",
    technologies: ["HTML", "CSS", "JavaScript", "Git"],
    type: "milestone",
  },
  {
    id: "chapter-02",
    year: "Year 02",
    title: "Chapter 02 — Building Foundations",
    description:
      "With the basics locked in, the focus shifted to real-world application. Full-stack concepts clicked into place — connecting front-end interfaces to back-end logic, persisting data, and understanding the entire request-response cycle.",
    technologies: ["React", "Node.js", "Express.js", "MySQL"],
    type: "education",
  },
  {
    id: "chapter-03",
    year: "Year 03",
    title: "Chapter 03 — Shipping Real Projects",
    description:
      "Theory met practice as the first meaningful products were designed, built, and deployed. Each project brought new challenges: scalability, user experience, database design, and the humbling reality of debugging in production.",
    technologies: ["Next.js", "REST APIs", "Tailwind CSS", "Railway"],
    type: "work",
  },
  {
    id: "chapter-04",
    year: "Year 04",
    title: "Chapter 04 — Embracing the Cloud & Automation",
    description:
      "The horizon expanded. Infrastructure-as-code, CI/CD pipelines, container orchestration, and cloud services transformed how software is delivered. Automation became a philosophy, not just a tool — eliminate repetition, amplify impact.",
    technologies: ["AWS", "Docker", "Jenkins", "Terraform", "GitHub Actions"],
    type: "milestone",
  },
  {
    id: "chapter-05",
    year: "Now",
    title: "Chapter 05 — AI, Innovation & What's Next",
    description:
      "The frontier is artificial intelligence. Integrating AI APIs, building automation tools, and exploring the intersection of machine learning and software engineering. The story is still being written — every line of code a new sentence.",
    technologies: ["AI APIs", "Workflow Automation", "API Integrations", "AI Tools"],
    type: "milestone",
  },
];
