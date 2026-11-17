"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { Backdrop } from "@/components/shell/Backdrop";
import { DEFAULT_MCP_COMMAND, MCP_SERVERS, type McpServer } from "@/lib/demo/mcp";
import s from "./mcp.module.css";

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

export default function McpPage() {
  const [servers, setServers] = useState<McpServer[]>(MCP_SERVERS);
  const [expanded, setExpanded] = useState<string | null>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);

  const connected = servers.filter((x) => !x.error);
  const tools = connected.reduce((n, x) => n + x.tools.length, 0);

  const toggle = (name: string) => setExpanded((cur) => (cur === name ? null : name));
  const setOn = (name: string) => setServers((list) => list.map((x) => (x.name === name ? { ...x, on: !x.on } : x)));

  return (
    <>
      <Backdrop variant="veil" veil={0.6} />
      <div className={s.app}>
        <AppHeader variant="bar" mobile="wrap" />
        <main style={{ display: "grid", gap: 20, minWidth: 0 }}>
          <div className={s.top}>
            <div>
              <h1>MCP Servers</h1>
              <p>Tools your agent can call.</p>
            </div>
            <button className={cx(s.btn, s.coral)} type="button" onClick={() => dlgRef.current?.showModal()}>
              + Add server
            </button>
          </div>

          <section className={s.stats} aria-label="Overview">
            <div className={cx(s.stat, s.glass)}>
              <span className={s.statLabel}>Connected</span>
              <span className={s.statFig}>{connected.length}</span>
            </div>
            <div className={cx(s.stat, s.glass)}>
              <span className={s.statLabel}>Tools available</span>
              <span className={s.statFig}>{tools}</span>
            </div>
            <div className={cx(s.stat, s.glass)}>
              <span className={s.statLabel}>Calls today</span>
              <span className={s.statFig}>1,208</span>
            </div>
          </section>

          <section className={cx(s.panel, s.glass)} aria-label="Servers">
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Server</th>
                  <th scope="col">Transport</th>
                  <th scope="col">Tools</th>
                  <th scope="col">Status</th>
                  <th scope="col">Latency</th>
                  <th scope="col">Enabled</th>
                </tr>
              </thead>
              <tbody>
                {servers.map((sv, i) => (
                  <ServerRow
                    key={sv.name}
                    server={sv}
                    id={`mcp-d${i}`}
                    open={expanded === sv.name}
                    onToggle={() => toggle(sv.name)}
                    onSwitch={() => setOn(sv.name)}
                  />
                ))}
              </tbody>
            </table>
          </section>
          <p className={s.foot}>Demo UI · click a server to see its tools and run a test</p>
        </main>
      </div>

      <AddServerDialog
        ref={dlgRef}
        onAdd={(sv) => {
          setServers((list) => [...list, sv]);
          setTimeout(() => {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document
              .querySelector(`[data-server="${CSS.escape(sv.name)}"]`)
              ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
          }, 50);
        }}
      />
    </>
  );
}

function ServerRow({
  server: sv,
  id,
  open,
  onToggle,
  onSwitch,
}: {
  server: McpServer;
  id: string;
  open: boolean;
  onToggle: () => void;
  onSwitch: () => void;
}) {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const runTest = () => {
    setTesting(true);
    setResult(null);
    setTimeout(
      () => {
        setTesting(false);
        setResult(sv.error ? { ok: false, text: `✕ ${sv.error}` } : { ok: true, text: `✓ ${sv.ms} ms` });
      },
      900 + Math.random() * 500,
    );
  };

  return (
    <Fragment>
      <tr
        className={cx(s.row, sv.isNew && s.new)}
        tabIndex={0}
        aria-expanded={open}
        aria-controls={id}
        data-server={sv.name}
        onClick={(e) => {
          if (!(e.target as Element).closest(`.${s.switchHit}`)) onToggle();
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        <td data-label="Server">
          <span className={s.name}>
            <svg className={s.caret} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {sv.name}
          </span>
        </td>
        <td data-label="Transport">
          <span className={s.tag}>{sv.transport}</span>
        </td>
        <td data-label="Tools" className={s.num}>
          {sv.tools.length}
        </td>
        <td data-label="Status">
          {sv.error ? (
            <span className={cx(s.status, s.err)}>
              Error <small>{sv.error}</small>
            </span>
          ) : (
            <span className={s.status}>Connected</span>
          )}
        </td>
        <td data-label="Latency" className={s.num}>
          {sv.ms == null ? "—" : `${sv.ms} ms`}
        </td>
        <td data-label="Enabled">
          <span className={s.switchHit}>
            <button
              type="button"
              className={s.switch}
              role="switch"
              aria-checked={sv.on}
              aria-label={`Enable ${sv.name}`}
              onClick={(e) => {
                e.stopPropagation();
                onSwitch();
              }}
            />
          </span>
        </td>
      </tr>
      <tr className={s.detail} id={id} hidden={!open}>
        <td colSpan={6}>
          {open && (
            <div className={s.detailIn}>
              <ul className={s.pills} aria-label="Tools">
                {sv.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className={s.test}>
                <button type="button" className={cx(s.btn, s.ghost)} disabled={testing} onClick={runTest}>
                  {testing ? (
                    <>
                      <span className={s.spin} aria-hidden="true" />
                      Testing
                    </>
                  ) : (
                    "Test"
                  )}
                </button>
                <span className={cx(s.result, result && (result.ok ? s.ok : s.bad))} aria-live="polite">
                  {result?.text}
                </span>
              </div>
            </div>
          )}
        </td>
      </tr>
    </Fragment>
  );
}

function AddServerDialog({
  ref,
  onAdd,
}: {
  ref: React.RefObject<HTMLDialogElement | null>;
  onAdd: (s: McpServer) => void;
}) {
  const [name, setName] = useState("");
  const [transport, setTransport] = useState<"stdio" | "http">("stdio");
  const [cmd, setCmd] = useState(DEFAULT_MCP_COMMAND);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const cmdRef = useRef<HTMLInputElement>(null);

  // reset the error and focus the name field whenever the dialog opens
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const obs = new MutationObserver(() => {
      if (dlg.open) {
        setErr("");
        nameRef.current?.focus();
      }
    });
    obs.observe(dlg, { attributes: true, attributeFilter: ["open"] });
    return () => obs.disconnect();
  }, [ref]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className={cx(s.dialog, s.glass)}
      aria-labelledby="mcp-dlg-title"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (busy) return;
          const n = name.trim().toLowerCase().replace(/\s+/g, "-");
          if (!n) {
            setErr("Give the server a name.");
            nameRef.current?.focus();
            return;
          }
          if (!cmd.trim()) {
            setErr("Enter a command or URL.");
            cmdRef.current?.focus();
            return;
          }
          setErr("");
          setBusy(true);
          setTimeout(() => {
            onAdd({
              name: n,
              transport,
              ms: 30 + Math.round(Math.random() * 60),
              on: true,
              isNew: true,
              tools: ["list_resources", "read_resource", "run_command"],
            });
            setBusy(false);
            close();
            setName("");
            setTransport("stdio");
            setCmd(DEFAULT_MCP_COMMAND);
          }, 1200);
        }}
      >
        <div>
          <h2 id="mcp-dlg-title">Add MCP server</h2>
          <p>Connect a server so your agent can call its tools.</p>
        </div>
        <label className={s.field}>
          Name
          <input
            ref={nameRef}
            className={s.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. stm32-tools"
            autoComplete="off"
          />
        </label>
        <fieldset className={s.segWrap}>
          <legend>Transport</legend>
          <div className={s.seg}>
            {(["stdio", "http"] as const).map((t) => (
              <label key={t}>
                <input type="radio" name="transport" value={t} checked={transport === t} onChange={() => setTransport(t)} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className={s.field}>
          Command
          <input
            ref={cmdRef}
            className={cx(s.input, s.mono)}
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        {err && (
          <p className={s.errMsg} role="alert">
            {err}
          </p>
        )}
        <div className={s.actions}>
          <button className={cx(s.btn, s.ghost)} type="button" onClick={close}>
            Cancel
          </button>
          <button className={cx(s.btn, s.coral)} type="submit" disabled={busy}>
            {busy ? (
              <>
                <span className={s.spin} aria-hidden="true" />
                Connecting
              </>
            ) : (
              "Connect"
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
}
