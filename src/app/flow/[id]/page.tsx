"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { MAIN_NAV } from "@/components/shell/nav";
import { useHydrated } from "@/hooks/useHydrated";
import { MONO_WORD, PINMAP_ROWS, REASONING, SOURCES } from "@/lib/demo/flow";
import { useSessionStore, type ChatMessage, type Session } from "@/stores/sessionStore";
import s from "../flow.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export default function FlowPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const hydrated = useHydrated();
  const sessions = useSessionStore((st) => st.sessions);
  const session = sessions.find((x) => x.id === id);

  const [drawer, setDrawer] = useState<"side" | "art" | null>(null);

  // Unknown ids (old links, cleared storage) fall back to the first sample session.
  useEffect(() => {
    if (hydrated && !session && sessions[0]) router.replace(`/flow/${sessions[0].id}`);
  }, [hydrated, session, sessions, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const burger = (
    <button
      className={s.icon}
      aria-label="Open chats"
      aria-controls="flow-side"
      aria-expanded={drawer === "side"}
      onClick={() => setDrawer("side")}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M3 5h14M3 10h14M3 15h14" />
      </svg>
    </button>
  );

  return (
    <>
      <Backdrop variant="veil" veil={0.55} />
      <div className={s.app}>
        <AppHeader
          variant="bar"
          mobile="drawer"
          leading={burger}
          extra={
            <span className={s.flowBadge}>
              <b>●</b> Flow
            </span>
          }
        />
        <div className={s.cols}>
          <Sidebar
            sessions={sessions}
            currentId={id}
            open={drawer === "side"}
            onNavigate={() => setDrawer(null)}
          />
          <main className={s.center}>
            {hydrated && session ? (
              <Chat key={session.id} session={session} onViewArtifact={() => setDrawer("art")} />
            ) : (
              <div className={s.log} />
            )}
          </main>
          <Artifact open={drawer === "art"} onClose={() => setDrawer(null)} />
        </div>
        <div className={cx(s.scrim, drawer && s.on)} onClick={() => setDrawer(null)} />
      </div>
    </>
  );
}

function Sidebar({
  sessions,
  currentId,
  open,
  onNavigate,
}: {
  sessions: Session[];
  currentId: string;
  open: boolean;
  onNavigate: () => void;
}) {
  const groups = (["Today", "Yesterday", "Earlier"] as const)
    .map((g) => ({ g, items: sessions.filter((x) => x.group === g) }))
    .filter((x) => x.items.length);

  return (
    <aside className={cx(s.side, s.glass, open && s.isOpen)} id="flow-side" aria-label="Chats">
      <Link href="/" className={s.new} onClick={onNavigate}>
        <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M8 3v10M3 8h10" />
        </svg>
        New chat
      </Link>
      {groups.map(({ g, items }) => (
        <div key={g}>
          <p className={s.grp}>{g}</p>
          {items.map((x) => (
            <Link
              key={x.id}
              href={`/flow/${x.id}`}
              className={cx(s.sess, x.id === currentId && s.on)}
              aria-current={x.id === currentId ? "true" : undefined}
              onClick={onNavigate}
            >
              {x.title}
            </Link>
          ))}
        </div>
      ))}
      <div className={s.sideNav}>
        <p className={s.grp}>ChipFlow Studio</p>
        {MAIN_NAV.map((n) => (
          <Link key={n.href} href={n.href} className={s.sess} onClick={onNavigate}>
            {n.label}
          </Link>
        ))}
      </div>
    </aside>
  );
}

function Chat({ session, onViewArtifact }: { session: Session; onViewArtifact: () => void }) {
  const sendMessage = useSessionStore((st) => st.sendMessage);
  const markRevealed = useSessionStore((st) => st.markRevealed);
  const [text, setText] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  const scroll = () => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  };
  const count = session.messages.length;
  useEffect(() => {
    scroll();
  }, [count]);

  // only one AI message streams at a time: the first unrevealed one
  const streamingId = session.messages.find((m) => m.role === "ai" && !m.revealed)?.id;

  return (
    <>
      <div className={s.log} ref={logRef} aria-live="polite">
        {session.messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className={s.user}>
              <p className={s.glass}>{m.text}</p>
            </div>
          ) : (
            <AiMessage
              key={m.id}
              message={m}
              active={m.id === streamingId}
              pending={!m.revealed && m.id !== streamingId}
              onTick={scroll}
              onDone={() => markRevealed(session.id, m.id)}
              onViewArtifact={onViewArtifact}
            />
          ),
        )}
      </div>
      <form
        className={cx(s.comp, s.glass)}
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (!v) return;
          sendMessage(session.id, v);
          setText("");
        }}
      >
        <button type="button" className={s.icon} aria-label="Attach">
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M9 3v12M3 9h12" />
          </svg>
        </button>
        <input value={text} onChange={(e) => setText(e.target.value)} type="text" placeholder="Reply…" aria-label="Reply" />
        <button type="submit" className={cx(s.send, text.trim() && s.on)} aria-label="Send">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
          </svg>
        </button>
      </form>
      <p className={s.hint}>Demo · replies are canned</p>
    </>
  );
}

function AiMessage({
  message,
  active,
  pending,
  onTick,
  onDone,
  onViewArtifact,
}: {
  message: ChatMessage;
  active: boolean;
  pending: boolean;
  onTick: () => void;
  onDone: () => void;
  onViewArtifact: () => void;
}) {
  const words = useMemo(() => message.text.split(" "), [message.text]);
  const [shown, setShown] = useState(message.revealed ? words.length : 0);
  const [typing, setTyping] = useState(!message.revealed && !message.rich);
  const cb = useRef({ onTick, onDone });
  useEffect(() => {
    cb.current = { onTick, onDone };
  });

  useEffect(() => {
    if (!active) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t: ReturnType<typeof setTimeout>;
    let i = 0;
    const tick = () => {
      i = reduce ? words.length : i + 1;
      setShown(i);
      cb.current.onTick();
      if (i >= words.length) {
        cb.current.onDone();
        return;
      }
      t = setTimeout(tick, 55 + Math.random() * 50);
    };
    // rich (first) answer: short pause; follow-ups: typing dots first
    t = setTimeout(() => {
      setTyping(false);
      tick();
    }, reduce ? 300 : message.rich ? 500 : 1100);
    return () => clearTimeout(t);
  }, [active, words, message.rich]);

  if ((active || pending) && typing) {
    return (
      <div>
        <div className={cx(s.typing, s.glass)} aria-label="ChipFlow is typing">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  const done = message.revealed || shown >= words.length;
  const animate = !message.revealed;

  return (
    <div className={s.ai}>
      <div className={s.who}>
        <i /> ChipFlow
      </div>
      {message.rich && (
        <>
          <details className={s.reason}>
            <summary>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 1.5 6.5 5 3 8.5" />
              </svg>
              Reasoning · 6s
            </summary>
            <p>{REASONING}</p>
          </details>
          <div className={cx(s.tool, s.glass)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#e0583e" strokeWidth="1.5">
              <rect x="3" y="3" width="10" height="10" rx="2" />
              <path d="M6 1v2M10 1v2M6 13v2M10 13v2M1 6h2M1 10h2M13 6h2M13 10h2" />
            </svg>
            <code>configure_pins</code>
            <span className={s.done}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="m3 7.5 2.5 2.5L11 4.5" />
              </svg>
              Completed
            </span>
          </div>
        </>
      )}
      <p className={s.answer}>
        {words.slice(0, shown).map((w, i) => {
          const core = w.replace(/[.,:]$/, "");
          const tail = w.slice(core.length);
          return (
            <span key={i} className={animate ? s.w : undefined}>
              {MONO_WORD.test(w) ? (
                <>
                  <code>{core}</code>
                  {tail}
                </>
              ) : (
                w
              )}{" "}
            </span>
          );
        })}
      </p>
      {message.rich && (
        <>
          <div className={cx(s.src, s.hide, done && s.show)}>
            {SOURCES.map((x) => (
              <span key={x} className={s.pill}>
                {x}
              </span>
            ))}
          </div>
          <button className={cx(s.view, s.hide, done && s.show)} aria-controls="flow-art" onClick={onViewArtifact}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#e0583e" strokeWidth="1.5">
              <rect x="2" y="2" width="12" height="12" rx="2" />
              <path d="M5 6h6M5 10h3" />
            </svg>
            View pinmap
          </button>
        </>
      )}
    </div>
  );
}

function Artifact({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);

  return (
    <aside className={cx(s.art, s.glass, open && s.isOpen)} id="flow-art" aria-label="Artifact">
      <div className={s.artTop}>
        <h2>
          Pinmap <span>· STM32WL55JC</span>
        </h2>
        <button className={cx(s.icon, s.close)} aria-label="Close pinmap" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
      <Image src="/images/card_pinmap.jpg" alt="Pinmap preview of the STM32WL55JC" width={640} height={480} />
      <ul className={s.pins}>
        {PINMAP_ROWS.map((r) => (
          <li key={r.pin}>
            <b>{r.pin}</b>
            {r.fn}
            <small>{r.note}</small>
          </li>
        ))}
      </ul>
      <button
        className={s.open}
        onClick={() => {
          setOpening(true);
          setTimeout(() => router.push("/studio?project=smart-irrigation"), 700);
        }}
      >
        {opening ? "Opening in Studio…" : "Open in Studio"}
      </button>
    </aside>
  );
}
