"use client";

import { useEffect, useMemo, useRef } from "react";

type Brick = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
  a: number;
};

const COLORS = [
  "rgba(255, 90, 90, 0.85)",
  "rgba(255, 179, 71, 0.85)",
  "rgba(255, 233, 102, 0.85)",
  "rgba(80, 220, 160, 0.85)",
  "rgba(80, 160, 255, 0.85)",
  "rgba(170, 110, 255, 0.85)",
  "rgba(255, 120, 210, 0.85)",
];

export default function BrickField({ density = 96 }: { density?: number }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const brickRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const mouse = useRef({ x: -9999, y: -9999 });

  const bricks = useMemo<Brick[]>(() => {
    const out: Brick[] = [];
    const cols = 12;
    const rows = 8;
    let count = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (count >= density) break;
        const id = `b_${r}_${c}`;
        const w = Math.random() < 0.25 ? 2 : 1;
        const h = Math.random() < 0.15 ? 2 : 1;
        const color = COLORS[(r * 7 + c * 3) % COLORS.length];
        const alpha = 0.14 + ((r + c) % 6) * 0.02;
        out.push({ id, x: c, y: r, w, h, c: color, a: alpha });
        count++;
      }
    }
    return out;
  }, [density]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    root.addEventListener("pointermove", onMove);

    let raf = 0;
    const tick = () => {
      const rect = root.getBoundingClientRect();
      const mx = mouse.current.x;
      const my = mouse.current.y;

      const R = Math.max(220, Math.min(rect.width, rect.height) * 0.55);

      brickRefs.current.forEach((el) => {
        const b = el.getBoundingClientRect();
        const bx = b.left - rect.left + b.width / 2;
        const by = b.top - rect.top + b.height / 2;

        const dx = bx - mx;
        const dy = by - my;
        const d = Math.sqrt(dx * dx + dy * dy);
        const t = Math.max(0, 1 - d / R);

        const s = 1 + t * 0.24;
        const tx = -dx * t * 0.02;
        const ty = -dy * t * 0.02;

        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
        el.style.filter = `saturate(${1 + t * 0.65}) brightness(${1 + t * 0.15})`;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      root.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rootRef} className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/80 to-black" />

      <div
        className="absolute -inset-16"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
          gap: "14px",
          padding: "64px",
        }}
      >
        {bricks.map((b) => (
          <div
            key={b.id}
            ref={(el) => {
              if (!el) brickRefs.current.delete(b.id);
              else brickRefs.current.set(b.id, el);
            }}
            className="rounded-2xl border border-white/10 shadow-2xl"
            style={{
              gridColumn: `span ${b.w}`,
              gridRow: `span ${b.h}`,
              background: b.c,
              opacity: b.a,
              transform: "translate3d(0,0,0) scale(1)",
              willChange: "transform, filter",
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.16),transparent_55%),radial-gradient(circle_at_80%_35%,rgba(255,255,255,0.10),transparent_50%),radial-gradient(circle_at_40%_80%,rgba(255,255,255,0.08),transparent_55%)]" />
    </div>
  );
}
