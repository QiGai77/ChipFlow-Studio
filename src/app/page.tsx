"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { useToast } from "@/components/shell/useToast";
import { useHydrated } from "@/hooks/useHydrated";
import { RECENT_PROJECTS, STARTER_CHIPS, TYPEWRITER_DEMO, greeting, type FolderProject } from "@/lib/demo/home";
import { useSessionStore } from "@/stores/sessionStore";
import s from "./home.module.css";

export default function HomePage() {
  const hydrated = useHydrated();
  const hello = hydrated ? greeting(new Date()) : "Good afternoon";

  return (
    <>
      <Backdrop variant="cinematic" />
      <div className={s.app}>
        <AppHeader variant="float" mobile="wrap" />
        <main>
          <section className={s.hero}>
            <h1>{hello}, Qi</h1>
            <p>What are we building today?</p>
            <Composer />
          </section>
          <RecentProjects />
        </main>
      </div>
    </>
  );
}

function Composer() {
  const router = useRouter();
  const createSession = useSessionStore((st) => st.createSession);
  const [toast, showToast] = useToast();

  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [demo, setDemo] = useState(true);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const demoRef = useRef(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Idle typewriter demo: starts after 2.5s, types and deletes the sample prompt until the user acts.
  useEffect(() => {
    const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
    let i = 0;
    let dir = 1;
    const step = () => {
      if (!demoRef.current) return;
      i += dir;
      setValue(TYPEWRITER_DEMO.slice(0, i));
      let wait = dir > 0 ? 45 + Math.random() * 50 : 18;
      if (i >= TYPEWRITER_DEMO.length) {
        dir = -1;
        wait = 2200;
      } else if (i <= 0) {
        dir = 1;
        wait = 900;
      }
      later(step, wait);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) later(step, 2500);

    const stop = () => {
      if (!demoRef.current) return;
      demoRef.current = false;
      timers.current.forEach(clearTimeout);
      setDemo(false);
      setValue("");
    };
    const evs = ["pointerdown", "keydown", "touchstart"] as const;
    evs.forEach((ev) => window.addEventListener(ev, stop, { capture: true, passive: true }));
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      evs.forEach((ev) => window.removeEventListener(ev, stop, { capture: true }));
    };
  }, []);

  const open = focused || value.length > 0;
  const hasText = value.trim().length > 0;

  const start = useCallback(
    (prompt: string) => {
      const p = prompt.trim();
      if (!p || busy) {
        inputRef.current?.focus();
        return;
      }
      setBusy(true);
      const id = createSession(p);
      showToast("Creating session… opening Flow");
      setTimeout(() => router.push(`/flow/${id}`), 650);
    },
    [busy, createSession, router, showToast],
  );

  return (
    <>
      <form
        ref={formRef}
        className={[s.composer, "glass-frost", open && s.isOpen, hasText && s.hasText].filter(Boolean).join(" ")}
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          start(value);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.row) inputRef.current?.focus();
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!formRef.current?.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        <div className={s.row} data-row="1">
          <button className={s.ico} type="button" aria-label="Attach">
            <PlusIcon />
          </button>
          <textarea
            ref={inputRef}
            className={s.input}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                start(value);
              }
            }}
            placeholder="Ask anything about your next board…"
            aria-label="Ask anything about your next board"
            readOnly={demo && !focused}
          />
          <button className={s.ico} type="button" aria-label="Voice input">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
        </div>
        <div className={s.tools}>
          <button className={s.ico} type="button" aria-label="Attach">
            <PlusIcon />
          </button>
          <button className={s.sel} type="button">
            Plan ▾
          </button>
          <button className={s.sel} type="button">
            Sonnet 4.5 ▾
          </button>
          <button className={s.send} type="submit" aria-label="Send">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </div>
      </form>

      <div className={s.chips}>
        {STARTER_CHIPS.map((c) => (
          <button
            key={c.label}
            className={`${s.chip} glass-frost`}
            type="button"
            onClick={() => {
              setValue(c.fill);
              start(c.fill);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>
      {toast}
    </>
  );
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function RecentProjects() {
  const router = useRouter();
  const [fan, setFan] = useState<string | null>(null);
  const pointer = useRef<string>("mouse");

  useEffect(() => {
    const close = () => setFan(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const openProject = (p: FolderProject) => router.push(`/studio?project=${p.id}`);

  return (
    <section className={s.recent} aria-labelledby="recent-h">
      <h2 id="recent-h">Recent projects</h2>
      <div className={s.folders}>
        {RECENT_PROJECTS.map((p) => (
          <div
            key={p.id}
            className={[s.folder, fan === p.id && s.isFan].filter(Boolean).join(" ")}
            tabIndex={0}
            role="button"
            aria-label={`${p.name}, ${p.mcu}, ${p.progress}% — open in Studio`}
            onPointerDown={(e) => (pointer.current = e.pointerType)}
            onClick={(e) => {
              e.stopPropagation();
              // Mouse: hover already fans, so a click opens. Touch: first tap fans, second opens.
              if (pointer.current === "mouse" || fan === p.id) openProject(p);
              else setFan(p.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (fan === p.id) openProject(p);
                else setFan(p.id);
              }
            }}
          >
            <div className={`${s.back} ${s[p.tone]}`} />
            <div className={s.card}>
              <Image src="/images/card_pinmap.jpg" alt="" width={300} height={400} />
              <b>Pinmap</b>
            </div>
            <div className={s.card}>
              <Image src="/images/card_schematic.jpg" alt="" width={300} height={400} />
              <b>Schematic</b>
            </div>
            <div className={`${s.card} ${s.code}`} aria-hidden="true">
              <s>{"// main.c"}</s>
              {"\n"}
              <i>#include</i> <u>&quot;{p.code.include}&quot;</u>
              {"\n"}
              <i>int</i> main(<i>void</i>) {"{"}
              {"\n  HAL_Init();\n  "}
              {p.code.init}
              {"\n  "}
              <i>while</i> (1) {"{"}
              {p.code.loop.map((l) => `\n    ${l}`).join("")}
              {"\n  }\n}"}
              <b>main.c</b>
            </div>
            <div className={`${s.front} glass-frost`}>
              <h3>{p.name}</h3>
              <div>
                <div className={s.meta}>
                  <span className={s.mcu}>{p.mcu}</span>
                  <span className={s.pct}>{p.progress}%</span>
                </div>
                <div className={s.bar}>
                  <span style={{ width: `${p.progress}%` }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
