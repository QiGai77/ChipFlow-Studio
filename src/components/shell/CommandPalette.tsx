"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { PALETTE_ITEMS } from "@/lib/demo/palette";
import { usePaletteStore } from "@/stores/paletteStore";
import s from "./CommandPalette.module.css";

/** Global ⌘K palette (ported from the Docs demo): filter, ↑↓, Enter, Esc. */
export function CommandPalette() {
  const open = usePaletteStore((st) => st.open);
  const setOpen = usePaletteStore((st) => st.setOpen);
  const toggle = usePaletteStore((st) => st.toggle);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toggle]);

  if (!open) return null;
  return <Palette onClose={() => setOpen(false)} />;
}

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lastFocus = useRef<Element | null>(null);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return PALETTE_ITEMS.filter((it) => !query || `${it.t} ${it.g}`.toLowerCase().includes(query));
  }, [q]);
  const cur = Math.min(sel, Math.max(shown.length - 1, 0));

  useEffect(() => {
    lastFocus.current = document.activeElement;
    inputRef.current?.focus();
    return () => {
      (lastFocus.current as HTMLElement | null)?.focus?.();
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`.${s.sel}`)?.scrollIntoView({ block: "nearest" });
  }, [cur]);

  const go = (i: number) => {
    const it = shown[i];
    if (!it) return;
    onClose();
    router.push(it.href);
  };

  return (
    <div
      className={s.scrim}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        else if (e.key === "ArrowDown") {
          e.preventDefault();
          setSel(Math.min(cur + 1, shown.length - 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setSel(Math.max(cur - 1, 0));
        } else if (e.key === "Enter") {
          e.preventDefault();
          go(cur);
        }
      }}
    >
      <div className={s.pal}>
        <div className={s.in}>
          <Search size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            placeholder="Search pages, docs, projects…"
            autoComplete="off"
            aria-controls="cf-pal-list"
          />
        </div>
        <ul className={s.list} id="cf-pal-list" role="listbox" ref={listRef}>
          {shown.length ? (
            shown.map((it, i) => (
              <li key={`${it.g}-${it.t}`} role="option" aria-selected={i === cur}>
                <a
                  href={it.href}
                  className={i === cur ? s.sel : undefined}
                  onMouseMove={() => i !== cur && setSel(i)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(i);
                  }}
                >
                  <span>{it.t}</span>
                  <small>{it.g}</small>
                </a>
              </li>
            ))
          ) : (
            <li className={s.empty}>No results for “{q}”</li>
          )}
        </ul>
        <p className={s.foot}>↑↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}
