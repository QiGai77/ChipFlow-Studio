export const MAIN_NAV = [
  { label: "Projects", href: "/", match: (p: string) => p === "/" },
  { label: "Studio", href: "/studio", match: (p: string) => p.startsWith("/studio") },
  { label: "Skills", href: "/skills", match: (p: string) => p.startsWith("/skills") },
  { label: "MCP", href: "/mcp", match: (p: string) => p.startsWith("/mcp") },
  { label: "Docs", href: "/docs", match: (p: string) => p.startsWith("/docs") },
] as const;
