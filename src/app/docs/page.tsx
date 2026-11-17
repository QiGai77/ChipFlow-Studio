"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { MAIN_NAV } from "@/components/shell/nav";
import s from "./docs.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

const TOC = [
  { id: "prerequisites", label: "Prerequisites" },
  { id: "install", label: "Install" },
  { id: "run-locally", label: "Run locally" },
  { id: "next-steps", label: "Next steps" },
];

const SIDE = [
  {
    title: "Getting started",
    items: [
      { label: "Introduction", href: "#top" },
      { label: "Installation", href: "#top", current: true },
      { label: "Your first board", href: "#next-steps" },
    ],
  },
  {
    title: "Guides",
    items: [
      { label: "Flow mode", href: "#next-steps" },
      { label: "Studio mode", href: "/studio" },
      { label: "Skills", href: "/skills" },
      { label: "MCP servers", href: "/mcp" },
    ],
  },
  {
    title: "Reference",
    items: [
      { label: "CLI", href: "#top" },
      { label: "API", href: "#top" },
    ],
  },
];

type Pm = "npm" | "pnpm" | "bun";

export default function DocsPage() {
  const [drawer, setDrawer] = useState(false);
  const [pm, setPm] = useState<Pm>("npm");
  const [active, setActive] = useState(0);

  // scrollspy for the on-this-page list
  useEffect(() => {
    const spy = () => {
      let cur = 0;
      TOC.forEach((t, i) => {
        const h = document.getElementById(t.id);
        if (h && h.getBoundingClientRect().top < 160) cur = i;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = TOC.length - 1;
      setActive(cur);
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
    return () => window.removeEventListener("scroll", spy);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const menu = (
    <button
      className={s.menu}
      aria-label="Open docs navigation"
      aria-expanded={drawer}
      aria-controls="docs-side"
      onClick={() => setDrawer((d) => !d)}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    </button>
  );

  return (
    <>
      <Backdrop variant="veil" veil={0.72} />
      <div className={s.shell} id="top">
        <div className={s.headWrap}>
          <AppHeader variant="bar" mobile="drawer" leading={menu} />
        </div>

        <div className={cx(s.drawerScrim, drawer && s.open)} onClick={() => setDrawer(false)} />
        <div className={s.layout}>
          <nav className={cx(s.side, s.glass, drawer && s.open)} id="docs-side" aria-label="Docs">
            <div className={s.sideTabs}>
              <h4>ChipFlow Studio</h4>
              <ul>
                {MAIN_NAV.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={n.href === "/docs" ? "page" : undefined} onClick={() => setDrawer(false)}>
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {SIDE.map((g) => (
              <div key={g.title}>
                <h4>{g.title}</h4>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.label}>
                      <Link
                        href={it.href}
                        aria-current={"current" in it && it.current ? "page" : undefined}
                        onClick={() => setDrawer(false)}
                      >
                        {it.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <article className={cx(s.article, s.glass)}>
            <p className={s.crumb}>
              Docs<span>›</span>Getting started
            </p>
            <h1>Installation</h1>
            <p className={s.lead}>Run ChipFlow Studio locally in under two minutes.</p>

            <h2 id="prerequisites">Prerequisites</h2>
            <ul className={s.list}>
              <li>Node.js 22+</li>
              <li>Git</li>
              <li>
                STM32CubeProgrammer <span className={s.muted}>(optional, for flashing)</span>
              </li>
            </ul>

            <h2 id="install">Install</h2>
            <p>Clone the repository, then install dependencies with your package manager.</p>
            <CodeBlock
              bar={
                <div role="tablist" aria-label="Package manager" style={{ display: "contents" }}>
                  {(["npm", "pnpm", "bun"] as const).map((p) => (
                    <button key={p} role="tab" aria-selected={pm === p} onClick={() => setPm(p)}>
                      {p}
                    </button>
                  ))}
                </div>
              }
              lines={["git clone https://github.com/GaiQi-NJUST/ChipFlow-Studio.git", "cd ChipFlow-Studio", `${pm} install`]}
            />

            <aside className={cx(s.alert, s.glass)} role="note">
              <p>
                <strong>Fonts:</strong> Anthropic Sans isn&apos;t bundled. It&apos;s used when installed locally; licensed
                files go in <code className={s.inline}>public/fonts/</code> (git-ignored), otherwise the app falls back to Inter.
              </p>
            </aside>

            <h2 id="run-locally">Run locally</h2>
            <CodeBlock bar={<span className={s.codeLabel}>terminal</span>} lines={["npm run dev"]} />
            <p>
              Open{" "}
              <a className={s.link} href="http://localhost:3000" target="_blank" rel="noopener noreferrer">
                http://localhost:3000
              </a>
              .
            </p>

            <h2 id="next-steps">Next steps</h2>
            <div className={s.cards}>
              <Link className={cx(s.card, s.glass)} href="/">
                <h3>
                  Your first board <span>→</span>
                </h3>
                <p>Create a project and bring up your first board.</p>
              </Link>
              <Link className={cx(s.card, s.glass)} href="/flow/lora-soil-sensor">
                <h3>
                  Flow mode <span>→</span>
                </h3>
                <p>Build firmware as a visual flow.</p>
              </Link>
            </div>

            <nav className={s.pager} aria-label="Previous and next">
              <a className={s.glass} href="#top">
                <small>Previous</small>
                <b>← Introduction</b>
              </a>
              <Link className={s.glass} href="/">
                <small>Next</small>
                <b>Your first board →</b>
              </Link>
            </nav>
          </article>

          <nav className={cx(s.toc, s.glass)} aria-label="On this page">
            <h4>On this page</h4>
            <ul>
              {TOC.map((t, i) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className={i === active ? s.on : undefined}>
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}

function CodeBlock({ bar, lines }: { bar: React.ReactNode; lines: string[] }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    const done = () => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(lines.join("\n")).then(done, done);
    else done();
  };

  return (
    <div className={s.code}>
      <div className={s.codeBar}>
        {bar}
        <button className={cx(s.copy, copied && s.done)} onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>
          {lines.map((l, i) => (
            <span key={i}>
              <span className={s.prompt}>$ </span>
              {l}
              {i < lines.length - 1 ? "\n" : ""}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
