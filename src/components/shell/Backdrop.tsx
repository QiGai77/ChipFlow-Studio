"use client";

import { useEffect, useRef } from "react";
import s from "./Backdrop.module.css";

type Props =
  | { variant: "cinematic" }
  | { variant: "veil"; veil?: number };

/** Fixed full-screen background shared by every page: the cinematic photo plus a dark veil,
 *  or (home) a rotating warm glow, vignette and floating embers. */
export function Backdrop(props: Props) {
  return (
    <div className={s.root} aria-hidden="true">
      <div className={s.img} />
      {props.variant === "cinematic" ? (
        <>
          <div className={s.glow} />
          <div className={s.vignette} />
          <Embers />
        </>
      ) : (
        <div className={s.veil} style={{ ["--veil" as string]: props.veil ?? 0.55 }} />
      )}
    </div>
  );
}

type Ember = { x: number; y: number; r: number; v: number; d: number; a: number };

function Embers() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let raf = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ember = (fresh: boolean): Ember => ({
      x: Math.random() * W,
      y: fresh ? Math.random() * H : H + 10,
      r: 0.8 + Math.random() * 2.2,
      v: 0.25 + Math.random() * 0.7,
      d: Math.random() * 6.28,
      a: 0.35 + Math.random() * 0.55,
    });
    size();
    window.addEventListener("resize", size);
    const embers = Array.from({ length: 30 }, () => ember(true));
    const tick = (t: number) => {
      cx.clearRect(0, 0, W, H);
      embers.forEach((e, k) => {
        e.y -= e.v;
        e.x += Math.sin(t / 1400 + e.d) * 0.35;
        if (e.y < -10) embers[k] = e = ember(false);
        const f = Math.min(1, e.y / (H * 0.4));
        const g = cx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
        g.addColorStop(0, `rgba(255,190,110,${e.a * f})`);
        g.addColorStop(1, "rgba(255,120,40,0)");
        cx.fillStyle = g;
        cx.beginPath();
        cx.arc(e.x, e.y, e.r * 4, 0, 6.29);
        cx.fill();
      });
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  return <canvas ref={ref} className={s.embers} />;
}
