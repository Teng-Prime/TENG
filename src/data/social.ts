export type SocialLink = {
  id: string;
  label: string;
  href: string;
  icon: string;   // icon name or emoji
  color: string;
};

export type NavItem = {
  id: string;
  label: string;
  href: string;
};

export const socialLinks: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/Teng-Prime",
    icon: "github",
    color: "#181717",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/lyteng-ngy-340310404/",
    icon: "linkedin",
    color: "#0A66C2",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/TengDev/",
    icon: "facebook",
    color: "#1877F2",
  },
  {
    id: "email",
    label: "Email",
    href: "mailto:ngylyteng@gmail.com",
    icon: "mail",
    color: "#FF6B35",
  },
];

export const navItems: NavItem[] = [
  { id: "home",       label: "Home",       href: "#home" },
  { id: "about",      label: "About",      href: "#about" },
  { id: "skills",     label: "Skills",     href: "#skills" },
  { id: "projects",   label: "Projects",   href: "#projects" },
  { id: "journey",    label: "Journey",    href: "#journey" },
  { id: "contact",    label: "Contact",    href: "#contact" },
];
