"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { useToast } from "@/components/shell/useToast";
import {
  CHIP,
  CLOCK_ROWS,
  DIE,
  GENERATED_MAIN_C,
  PERIPHERALS,
  PIN_INFO,
  PROJECT_NAMES,
  buildPads,
  type PadGeom,
} from "@/lib/demo/studio";
import s from "./studio.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

type PinState = { mode: string; pull: "None" | "Up" | "Down"; speed: string; label: string };
type View = { x: number; y: number; k: number };
type Sheet = "explorer" | "inspector" | null;

const PADS = buildPads();

export default function StudioPage() {
  return (
    <Suspense>
      <Studio />
    </Suspense>
  );
}

function Studio() {
  const params = useSearchParams();
  const project = PROJECT_NAMES[params.get("project") ?? ""] ?? "Smart Irrigation";

  const [toast, showToast] = useToast();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [view, setView] = useState<"Pinout" | "Clock" | "Code">("Pinout");
  const [logTab, setLogTab] = useState<"problems" | "terminal">("problems");
  const [periph, setPeriph] = useState(PERIPHERALS);
  const [selected, setSelected] = useState("PA0");
  const [pins, setPins] = useState<Record<string, PinState>>(() =>
    Object.fromEntries(
      Object.entries(PIN_INFO).map(([k, v]) => [k, { mode: v.mode, pull: "None", speed: "Low", label: "" }]),
    ),
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const select = useCallback((name: string, openSheet = false) => {
    setSelected(name);
    if (openSheet && window.matchMedia("(max-width: 900px)").matches) setSheet("inspector");
  }, []);

  const patch = (p: Partial<PinState>) => setPins((st) => ({ ...st, [selected]: { ...st[selected], ...p } }));

  return (
    <div className={s.toastWrap}>
      <Backdrop variant="veil" veil={0.7} />
      <div className={s.shell}>
        <AppHeader variant="bar" mobile="scroll" />

        <div className={cx(s.sub, s.glass)}>
          <p className={s.crumb}>
            {project} › <b>{CHIP.name}</b>
          </p>
          <div className={s.tabs} role="tablist" aria-label="Views">
            {(["Pinout", "Clock", "Code"] as const).map((v) => (
              <button key={v} className={s.tab} role="tab" aria-selected={view === v} onClick={() => setView(v)}>
                {v}
              </button>
            ))}
          </div>
          <button
            className={s.gen}
            onClick={() =>
              showToast(
                <span>
                  <code>main.c</code> generated · 214 lines
                </span>,
              )
            }
          >
            Generate code
          </button>
        </div>

        <div className={s.work}>
          <aside className={cx(s.panel, s.glass, s.sheet, sheet === "explorer" && s.open)} aria-label="Peripherals">
            <button className={s.close} aria-label="Close" onClick={() => setSheet(null)}>
              ×
            </button>
            <p className={s.h}>Peripherals</p>
            <ul className={s.periph}>
              {periph.map((p, i) => (
                <li key={p.name}>
                  <div>
                    {p.name}
                    <small>{p.sub}</small>
                  </div>
                  <button
                    className={s.switch}
                    role="switch"
                    aria-checked={p.on}
                    aria-label={p.name}
                    onClick={() => setPeriph((list) => list.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))}
                  />
                </li>
              ))}
            </ul>
          </aside>

          <div className={s.center}>
            <div className={cx(s.canvas, s.glass)}>
              <div className={s.grid} />
              {view === "Pinout" ? (
                <PinCanvas selected={selected} pins={pins} onSelect={select} />
              ) : view === "Code" ? (
                <div className={s.altView}>
                  <pre>{GENERATED_MAIN_C}</pre>
                </div>
              ) : (
                <div className={s.altView}>
                  <p className={s.h}>Clock tree · {CHIP.name}</p>
                  <table className={s.clock}>
                    <tbody>
                      {CLOCK_ROWS.map(([a, b]) => (
                        <tr key={a}>
                          <td>{a}</td>
                          <td>{b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <section className={cx(s.bottom, s.glass)} aria-label="Output">
              <div className={s.tabs} role="tablist">
                <button className={s.tab} role="tab" aria-selected={logTab === "problems"} onClick={() => setLogTab("problems")}>
                  Problems (1)
                </button>
                <button className={s.tab} role="tab" aria-selected={logTab === "terminal"} onClick={() => setLogTab("terminal")}>
                  Terminal
                </button>
              </div>
              <pre className={s.log}>
                {logTab === "problems" ? (
                  <>
                    <span className={s.c}>⚠ PA9 conflict: TIM1_CH2 and USART1_TX</span>
                    {"  "}
                    <span className={s.d}>pinout.ioc:PA9</span>
                  </>
                ) : (
                  <>
                    <span className={s.d}>$</span> chipflow validate --target {CHIP.name}
                    {"\n"}
                    <span className={s.d}>checked 48 pins · 5 peripherals</span>
                    {"\n"}
                    <span className={s.c}>1 problem</span>
                  </>
                )}
              </pre>
            </section>
          </div>

          <Inspector
            selected={selected}
            state={pins[selected]}
            onSelect={select}
            onPatch={patch}
            open={sheet === "inspector"}
            onClose={() => setSheet(null)}
          />
        </div>
      </div>

      <div className={cx(s.scrim, sheet && s.on)} onClick={() => setSheet(null)} />
      <div className={cx(s.fab, s.glass)}>
        <button onClick={() => setSheet("explorer")}>Peripherals</button>
        <button onClick={() => setSheet("inspector")}>Inspector</button>
      </div>
      {toast}
    </div>
  );
}

function PinCanvas({
  selected,
  pins,
  onSelect,
}: {
  selected: string;
  pins: Record<string, PinState>;
  onSelect: (name: string, openSheet?: boolean) => void;
}) {
  const pads = PADS;
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [v, setV] = useState<View>({ x: 0, y: 0, k: 1 });
  const vRef = useRef(v);
  const [drag, setDrag] = useState(false);
  const [card, setCard] = useState<{ pad: PadGeom; x: number; y: number } | null>(null);
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef<DOMPoint | null>(null);
  const pinch = useRef<number | null>(null);
  const moved = useRef(false);

  const apply = (next: View) => {
    vRef.current = next;
    setV(next);
  };
  const toSvg = (x: number, y: number) => {
    const svg = svgRef.current!;
    const p = svg.createSVGPoint();
    p.x = x;
    p.y = y;
    return p.matrixTransform(svg.getScreenCTM()!.inverse());
  };
  const zoomAt = useCallback((f: number, sx: number, sy: number) => {
    const cur = vRef.current;
    const k = Math.min(3, Math.max(0.5, cur.k * f));
    const r = k / cur.k;
    apply({ x: sx - (sx - cur.x) * r, y: sy - (sy - cur.y) * r, k });
  }, []);

  // wheel needs a non-passive listener to prevent page scroll
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const padByName = useMemo(() => Object.fromEntries(pads.map((p) => [p.name, p])), [pads]);

  const hover = (e: React.PointerEvent) => {
    const t = (e.target as Element).closest?.("[data-pin]");
    if (!t || e.pointerType === "touch") return setCard(null);
    const pad = padByName[t.getAttribute("data-pin")!];
    const r = canvasRef.current!.getBoundingClientRect();
    let x = e.clientX - r.left + 14;
    let y = e.clientY - r.top + 14;
    if (x + 230 > r.width) x = Math.max(8, x - 250);
    if (y + 100 > r.height) y -= 110;
    setCard({ pad, x, y });
  };

  const up = (e: React.PointerEvent) => {
    const wasMoved = moved.current;
    ptrs.current.delete(e.pointerId);
    pinch.current = null;
    setDrag(false);
    const rest = [...ptrs.current.values()];
    last.current = rest.length ? toSvg(rest[0].x, rest[0].y) : null;
    if (e.type === "pointerup" && !wasMoved) {
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-pin]");
      const name = t?.getAttribute("data-pin");
      if (name && PIN_INFO[name]) onSelect(name, true);
    }
  };

  const cardInfo = card ? PIN_INFO[card.pad.name] : undefined;
  const cardState = card ? pins[card.pad.name] : undefined;

  return (
    <div
      ref={canvasRef}
      className={cx(s.canvas, drag && s.drag)}
      style={{ position: "absolute", inset: 0, minHeight: 0, background: "none" }}
      onPointerDown={(e) => {
        if ((e.target as Element).closest(`.${s.zoom}`)) return;
        ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        moved.current = false;
        try {
          canvasRef.current?.setPointerCapture(e.pointerId);
        } catch {}
        const list = [...ptrs.current.values()];
        if (list.length === 1) {
          last.current = toSvg(e.clientX, e.clientY);
          setDrag(true);
        }
        if (list.length === 2) pinch.current = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      }}
      onPointerMove={(e) => {
        if (!ptrs.current.has(e.pointerId)) return hover(e);
        ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const list = [...ptrs.current.values()];
        if (list.length === 2 && pinch.current) {
          const [a, b] = list;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          const m = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
          zoomAt(d / pinch.current, m.x, m.y);
          pinch.current = d;
          moved.current = true;
        } else if (list.length === 1 && last.current) {
          const p = toSvg(e.clientX, e.clientY);
          if (Math.abs(p.x - last.current.x) + Math.abs(p.y - last.current.y) > 2) moved.current = true;
          const cur = vRef.current;
          apply({ ...cur, x: cur.x + p.x - last.current.x, y: cur.y + p.y - last.current.y });
          last.current = toSvg(e.clientX, e.clientY);
        }
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={() => setCard(null)}
    >
      <svg ref={svgRef} viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" aria-label={`${CHIP.name} pinout`}>
        <g transform={`translate(${v.x} ${v.y}) scale(${v.k})`}>
          <rect x={DIE.x} y={DIE.y} width={DIE.size} height={DIE.size} rx={22} fill="#121318" stroke="rgba(255,255,255,.22)" strokeWidth={1.5} />
          <rect x={DIE.x + 14} y={DIE.y + 14} width={DIE.size - 28} height={DIE.size - 28} rx={14} fill="none" stroke="rgba(255,255,255,.06)" />
          <circle cx={DIE.x + 30} cy={DIE.y + 30} r={6} fill="rgba(255,255,255,.18)" />
          <text x={500} y={314} textAnchor="middle" fill="#fff" fontSize={24} fontWeight={600} fontFamily="var(--font-mono)">
            {CHIP.name}
          </text>
          <text x={500} y={342} textAnchor="middle" fill="rgba(255,255,255,.55)" fontSize={13} fontFamily="var(--font-sans)">
            {CHIP.sub}
          </text>
          {pads.map((p) => {
            const it = PIN_INFO[p.name];
            const hot = !!it;
            const isSel = selected === p.name;
            const fill = hot ? (it.conflict ? "#e0583e" : "#fff") : "rgba(255,255,255,.35)";
            const lineCol = it?.conflict ? "#e0583e" : "rgba(255,255,255,.55)";
            return (
              <g key={p.name + p.num}>
                {p.pill && <path d={p.pill.line} stroke={lineCol} strokeWidth={1.2} fill="none" />}
                <g className={cx(s.pin, isSel && s.sel)} data-pin={p.name} data-num={p.num}>
                  <rect className={s.tick} x={p.x} y={p.y} width={p.w} height={p.h} rx={2} fill={fill} opacity={hot ? 1 : 0.7} />
                  {hot ? (
                    <rect x={p.x - 10} y={p.y - 10} width={p.w + 20} height={p.h + 20} fill="transparent" />
                  ) : (
                    <rect x={p.x - 3} y={p.y - 3} width={p.w + 6} height={p.h + 6} fill="transparent" />
                  )}
                </g>
                {p.pill && (
                  <g className={cx(s.pill, s.pin, it?.conflict && s.conflict, isSel && s.sel)} data-pin={p.name}>
                    <rect x={p.pill.x} y={p.pill.y} width={p.pill.w} height={28} rx={14} />
                    {!it?.conflict && <circle cx={p.pill.x + 14} cy={p.pill.y + 14} r={3} fill="#fff" />}
                    <text x={p.pill.x + (it?.conflict ? 12 : 24)} y={p.pill.y + 18}>
                      {p.pill.text}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      <p className={s.hint}>Drag to pan · scroll or pinch to zoom</p>
      <div className={cx(s.zoom, s.glass)}>
        <button aria-label="Zoom in" onClick={() => zoomAt(1.2, 500, 320)}>
          +
        </button>
        <span>{Math.round(v.k * 100)}%</span>
        <button aria-label="Zoom out" onClick={() => zoomAt(1 / 1.2, 500, 320)}>
          −
        </button>
      </div>
      <div
        className={cx(s.card, s.glass, card && s.on)}
        role="tooltip"
        style={card ? { left: card.x, top: card.y } : undefined}
      >
        {card && (
          <>
            <b>{card.pad.name}</b> <span style={{ color: "var(--dim)", fontSize: 12 }}>pin {card.pad.num}</span>
            <p>
              Mode <span className={s.mode}>{cardState ? cardState.mode : "Unassigned"}</span>
            </p>
            <p className={cardInfo?.conflict ? s.bad : undefined}>{cardInfo ? cardInfo.note : "Free · reset state"}</p>
          </>
        )}
      </div>
    </div>
  );
}

function Inspector({
  selected,
  state,
  onSelect,
  onPatch,
  open,
  onClose,
}: {
  selected: string;
  state: PinState;
  onSelect: (n: string) => void;
  onPatch: (p: Partial<PinState>) => void;
  open: boolean;
  onClose: () => void;
}) {
  const info = PIN_INFO[selected];
  const pad = PADS.find((p) => p.name === selected);

  return (
    <aside className={cx(s.panel, s.glass, s.sheet, open && s.open)} aria-label="Inspector">
      <button className={s.close} aria-label="Close" onClick={onClose}>
        ×
      </button>
      <p className={s.h}>Inspector</p>
      <label className={s.field}>
        <span>Selected pin</span>
        <select className={s.input} value={selected} onChange={(e) => onSelect(e.target.value)}>
          {Object.keys(PIN_INFO).map((k) => (
            <option key={k} value={k}>
              {k} · {PIN_INFO[k].mode}
            </option>
          ))}
        </select>
      </label>
      <p className={s.pinname}>{selected}</p>
      <p className={s.pinsub}>
        Pin {pad?.num} · {pad?.side} side · {info.note}
      </p>
      {info.conflict && <div className={s.warn}>⚠ Conflict: TIM1_CH2 and USART1_TX both claim this pin.</div>}
      <label className={s.field}>
        <span>Mode</span>
        <select className={s.input} value={state.mode} onChange={(e) => onPatch({ mode: e.target.value })}>
          {info.modes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <div className={s.field}>
        <span>Pull</span>
        <div className={s.segs}>
          {(["None", "Up", "Down"] as const).map((p) => (
            <button key={p} aria-pressed={state.pull === p} onClick={() => onPatch({ pull: p })}>
              {p}
            </button>
          ))}
        </div>
      </div>
      <label className={s.field}>
        <span>Speed</span>
        <select className={s.input} value={state.speed} onChange={(e) => onPatch({ speed: e.target.value })}>
          {["Low", "Medium", "High", "Very high"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className={s.field}>
        <span>Label</span>
        <input
          className={s.input}
          type="text"
          placeholder="e.g. SOIL_SENSOR"
          value={state.label}
          onChange={(e) => onPatch({ label: e.target.value })}
        />
      </label>
    </aside>
  );
}
