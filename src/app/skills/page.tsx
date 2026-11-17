"use client";

import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { useToast } from "@/components/shell/useToast";
import { SKILLS, skillMd, type Skill } from "@/lib/demo/skills";
import s from "./skills.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");
type Filter = "all" | "installed" | "community";

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>(SKILLS);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  // what the grid currently shows; swapped after a short fade so filtering feels physical
  const [applied, setApplied] = useState({ filter: "all" as Filter, query: "", n: 0 });
  const [out, setOut] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const [toast, showToast] = useToast(2200);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const refresh = (next: { filter?: Filter; query?: string }) => {
    const f = next.filter ?? filter;
    const q = next.query ?? query;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setApplied((a) => ({ filter: f, query: q, n: a.n + 1 }));
      return;
    }
    setOut(true);
    setTimeout(() => {
      setApplied((a) => ({ filter: f, query: q, n: a.n + 1 }));
      setOut(false);
    }, 180);
  };

  const visible = skills.filter((sk) => {
    const f = applied.filter === "all" || (applied.filter === "installed" ? sk.inst : !sk.inst);
    const q = applied.query.trim().toLowerCase();
    const m = !q || `${sk.name} ${sk.desc} ${sk.tags.join(" ")}`.toLowerCase().includes(q);
    return f && m;
  });
  const counts = {
    all: skills.length,
    installed: skills.filter((x) => x.inst).length,
    community: skills.filter((x) => !x.inst).length,
  };
  const current = skills.find((x) => x.id === currentId) ?? null;
  // keep the last skill rendered while the sheet slides out
  const shown = current ?? skills.find((x) => x.id === lastId) ?? null;

  const setOn = (id: string, on: boolean) => {
    const sk = skills.find((x) => x.id === id)!;
    setSkills((list) => list.map((x) => (x.id === id ? { ...x, on, inst: on ? true : x.inst } : x)));
    showToast(`${sk.name} ${on ? "enabled" : "disabled"}`);
  };

  const open = (id: string) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setCurrentId(id);
    setLastId(id);
  };
  const close = () => {
    setCurrentId(null);
    lastFocus.current?.focus();
  };

  useEffect(() => {
    if (currentId) closeRef.current?.focus();
  }, [currentId]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCurrentId(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Backdrop variant="veil" veil={0.55} />
      <div className={s.wrap}>
        <AppHeader variant="bar" mobile="wrap" />
        <main>
          <div className={s.headrow}>
            <div>
              <h1 className={s.title}>Skills</h1>
              <p className={s.sub}>Teach the agent how your team builds boards.</p>
            </div>
            <div className={s.actions}>
              <label className={cx(s.search, s.glass)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="7" cy="7" r="5" />
                  <path d="M11 11l3.5 3.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  placeholder="Search skills"
                  aria-label="Search skills"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    refresh({ query: e.target.value });
                  }}
                />
              </label>
              <button className={s.btn} type="button" onClick={() => showToast("New skill draft created")}>
                + New skill
              </button>
            </div>
          </div>

          <div className={cx(s.seg, s.glass)} role="tablist" aria-label="Filter skills">
            {(["all", "installed", "community"] as const).map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => {
                  setFilter(f);
                  refresh({ filter: f });
                }}
              >
                {f[0].toUpperCase() + f.slice(1)} <span className={s.badge}>{counts[f]}</span>
              </button>
            ))}
          </div>

          <section className={s.stats} aria-label="This week">
            <div className={cx(s.stat, s.glass)}>
              <p>Runs this week</p>
              <b>
                184 <span className={s.up}>↑12%</span>
              </b>
            </div>
            <div className={cx(s.stat, s.glass)}>
              <p>Avg. time saved</p>
              <b>18 min</b>
            </div>
            <div className={cx(s.stat, s.glass)}>
              <p>Success rate</p>
              <b>96%</b>
            </div>
          </section>

          <section className={cx(s.grid, out && s.out)} aria-label="Skills" aria-live="polite" key={applied.n}>
            {visible.length ? (
              visible.map((sk, i) => (
                <article
                  key={sk.id}
                  className={cx(s.card, s.glass)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open ${sk.name}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                  onClick={() => open(sk.id)}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                      e.preventDefault();
                      open(sk.id);
                    }
                  }}
                >
                  <div className={s.cardTop}>
                    <div className={s.icon} aria-hidden="true">
                      {sk.icon}
                    </div>
                    <button
                      className={s.sw}
                      type="button"
                      role="switch"
                      aria-checked={sk.on}
                      aria-label={`Enable ${sk.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOn(sk.id, !sk.on);
                      }}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div>
                    <h3>{sk.name}</h3>
                    <p>{sk.desc}</p>
                  </div>
                  <div className={s.tags}>
                    {sk.tags.map((t) => (
                      <span key={t} className={s.tag}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className={s.meta}>
                    <span>v{sk.v}</span>
                    <span>{sk.uses.toLocaleString("en-US")} uses</span>
                  </div>
                </article>
              ))
            ) : (
              <p className={s.empty}>No skills match.</p>
            )}
          </section>
        </main>
      </div>

      <div className={cx(s.scrim, current && s.on)} onClick={close} />
      <aside
        className={cx(s.sheet, s.glass, current && s.on)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-title"
        aria-hidden={!current}
      >
        {shown && (
          <>
            <div className={s.sheetHead}>
              <div className={s.icon}>{shown.icon}</div>
              <h2 id="skill-title">{shown.name}</h2>
              <button ref={closeRef} className={s.close} type="button" aria-label="Close" onClick={close}>
                ✕
              </button>
            </div>
            <p className={s.desc}>{shown.desc}</p>
            <div className={s.tags}>
              {shown.tags.map((t) => (
                <span key={t} className={s.tag}>
                  {t}
                </span>
              ))}
            </div>
            <p className={s.label}>SKILL.md</p>
            <pre className={s.md}>{skillMd(shown)}</pre>
            <div className={s.meta}>
              <span>v{shown.v}</span>
              <span>{shown.uses.toLocaleString("en-US")} uses</span>
            </div>
            <button className={cx(s.btn, shown.on && s.ghost)} type="button" onClick={() => setOn(shown.id, !shown.on)}>
              {shown.on ? "Disable" : shown.inst ? "Enable" : "Install"}
            </button>
          </>
        )}
      </aside>
      {toast}
    </>
  );
}
