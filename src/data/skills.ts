export type Skill = {
  name: string;
  icon: string;
  level: number; // 1-5
  color: string;
};

export type SkillCategory = {
  id: string;
  label: string;
  skills: Skill[];
};

export const skills: SkillCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      { name: "HTML5",        icon: "html5",      level: 5, color: "#E34F26" },
      { name: "CSS3",         icon: "css3",        level: 5, color: "#1572B6" },
      { name: "JavaScript",   icon: "javascript",  level: 5, color: "#F7DF1E" },
      { name: "React",        icon: "react",       level: 4, color: "#61DAFB" },
      { name: "Next.js",      icon: "nextjs",      level: 4, color: "#000000" },
      { name: "Tailwind CSS", icon: "tailwindcss", level: 5, color: "#06B6D4" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      { name: "Node.js",    icon: "nodejs",    level: 4, color: "#339933" },
      { name: "Express.js", icon: "express",   level: 4, color: "#000000" },
      { name: "MySQL",      icon: "mysql",     level: 4, color: "#4479A1" },
      { name: "REST APIs",  icon: "🔗",        level: 5, color: "#FF6B35" },
    ],
  },
  {
    id: "devops",
    label: "DevOps & Cloud",
    skills: [
      { name: "AWS",       icon: "amazonaws", level: 3, color: "#FF9900" },
      { name: "Docker",    icon: "docker",    level: 3, color: "#2496ED" },
      { name: "Jenkins",   icon: "jenkins",   level: 3, color: "#D24939" },
      { name: "Git",       icon: "git",       level: 5, color: "#F05032" },
      { name: "GitHub",    icon: "github",    level: 5, color: "#181717" },
      { name: "Railway",   icon: "🚄",        level: 3, color: "#0B0D0E" },
      { name: "CI/CD",     icon: "⚙️",        level: 3, color: "#6E40C9" },
      { name: "Terraform", icon: "terraform", level: 2, color: "#7B42BC" },
    ],
  },
  {
    id: "ai",
    label: "AI & Automation",
    skills: [
      { name: "Artificial Intelligence",  icon: "🤖", level: 4, color: "#FF6B35" },
      { name: "AI Tools",                 icon: "🛠️", level: 4, color: "#6E40C9" },
      { name: "AI Content Creation",      icon: "✨", level: 4, color: "#F7DF1E" },
      { name: "Workflow Automation",      icon: "⚡", level: 4, color: "#00D4FF" },
      { name: "API Integrations",         icon: "🔌", level: 5, color: "#339933" },
    ],
  },
  {
    id: "security",
    label: "Cybersecurity",
    skills: [
      { name: "Network Security",      icon: "🛡️", level: 3, color: "#FF6B35" },
      { name: "Web Security",          icon: "🔒", level: 3, color: "#6E40C9" },
      { name: "Security Fundamentals", icon: "🔐", level: 3, color: "#00D4FF" },
    ],
  },
];
