<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ChipFlow Studio — notes for AI coding agents

- Stack: Next.js 16 (App Router, `src/app`), React 19, TypeScript, Tailwind CSS v4, Zustand. Path alias `@/*` → `src/*`.
- Pages are styled with CSS Modules next to each route (`*.module.css`); design tokens live in `src/app/globals.css`. Keep the light theme: warm-white → pale-orange background, white frosted glass, ink text `#1f1a17`, single accent coral `#e0583e`.
- Shared chrome (header, ⌘K palette, backdrop, toast) is in `src/components/shell/`. `src/components/ui/` holds shadcn/ui primitives (currently not used by pages).
- All page content is demo data in `src/lib/demo/`; there is no backend or model call yet. Flow replies are canned.
- Product docs: `docs/product-spec.md`, `docs/plan.md`, `docs/ui-design.md`. Screenshots: `docs/screenshots/`.
- Before committing: `npm run lint`, `npm run typecheck`, `npm run build`. Never commit proprietary fonts (`public/fonts/` is git-ignored).
