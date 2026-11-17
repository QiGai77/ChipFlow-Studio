export type PaletteItem = { t: string; g: string; href: string };

/** Everything the ⌘K palette can jump to: pages, docs sections and sample projects. */
export const PALETTE_ITEMS: PaletteItem[] = [
  { t: "Projects", g: "Go to", href: "/" },
  { t: "Studio", g: "Go to", href: "/studio" },
  { t: "Skills", g: "Go to", href: "/skills" },
  { t: "MCP servers", g: "Go to", href: "/mcp" },
  { t: "Docs", g: "Go to", href: "/docs" },
  { t: "Introduction", g: "Getting started", href: "/docs" },
  { t: "Installation", g: "Getting started", href: "/docs" },
  { t: "Prerequisites", g: "Installation", href: "/docs#prerequisites" },
  { t: "Install", g: "Installation", href: "/docs#install" },
  { t: "Run locally", g: "Installation", href: "/docs#run-locally" },
  { t: "Next steps", g: "Installation", href: "/docs#next-steps" },
  { t: "Your first board", g: "Getting started", href: "/docs#next-steps" },
  { t: "Flow mode", g: "Guides", href: "/docs#next-steps" },
  { t: "Studio mode", g: "Guides", href: "/docs" },
  { t: "CLI", g: "Reference", href: "/docs" },
  { t: "API", g: "Reference", href: "/docs" },
  { t: "Fonts fallback", g: "Installation", href: "/docs#install" },
  { t: "Smart Irrigation", g: "Project", href: "/studio?project=smart-irrigation" },
  { t: "Drone FC", g: "Project", href: "/studio?project=drone-fc" },
  { t: "BLE Tracker", g: "Project", href: "/studio?project=ble-tracker" },
];
