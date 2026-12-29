// Fallback social links used when MongoDB is unavailable.
export const social = {
  "github": "https://github.com/ammar-tariq",
  "githubHandle": "ammar-tariq",
  "linkedin": "https://linkedin.com/in/ammar10",
  "medium": "https://medium.com/@ammar.tariq10",
  "calendly": "https://calendly.com/ammar-tariq10/new-meeting",
  "whatsapp": "https://wa.link/0ssemy",
  "upwork": "https://www.upwork.com/freelancers/~01ec8705c5f63b783f",
  "website": "https://ammartariq.com",
  "cursorHandle": "ammart10"
} as const;

export const navItems = [
  { id: "work", label: "Work", href: "/work" },
  { id: "services", label: "Services", href: "/services" },
  { id: "engineering", label: "Engineering", href: "/engineering" },
  { id: "about", label: "About", href: "/about" },
] as const;
