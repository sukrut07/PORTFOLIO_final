import { useEffect, useRef } from "react";
import "./Particles.css";

/* ══ Particles ════════════════════════════════════════════
   A field of dots filling the entire banner box. Move over it
   and the dots part away from the pointer to create space and
   spring home behind it; click and a shockwave scatters them
   while switching the particle colour. */

const stillness = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const COLORS = ["#92d8ff", "#61DCA3", "#CEFF00", "#FF6574", "#3B82F6", "#A855F7", "#FFFFFF"];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function fillHomes(w, h, grain) {
  const sp = grain === "Coarse" ? 13.5 : 10.5;
  const rowH = (sp * Math.sqrt(3)) / 2;
  const padX = sp * 0.6;
  const padY = rowH * 0.65;
  const cols = Math.max(1, Math.floor((w - padX * 2) / sp) + 1);
  const rows = Math.max(1, Math.floor((h - padY * 2) / rowH) + 1);
  const spanW = (cols - 1) * sp + (rows > 1 ? sp / 2 : 0);
  const spanH = (rows - 1) * rowH;
  const startX = (w - spanW) / 2;
  const startY = (h - spanH) / 2;
  const pts = [];

  for (let row = 0; row < rows; row++) {
    const y = startY + row * rowH;
    const offsetX = (row % 2) * (sp / 2);
    for (let col = 0; col < cols; col++) {
      const x = startX + col * sp + offsetX;
      if (x >= padX * 0.4 && x <= w - padX * 0.4) {
        pts.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
      }
    }
  }
  return pts;
}

export function Particles({
  reach = 80,
  force = 60,
  grain = "Fine",
} = {}) {
  const still = stillness();
  const boxRef = useRef(null);
  const cv = useRef(null);
  const dots = useRef([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const colorIdx = useRef(0);
  const hand = useRef(null);
  const raf = useRef(0);
  const knobs = useRef({ reach, force, grain });
  knobs.current = { reach, force, grain };

  const draw = () => {
    const c = cv.current;
    const { w, h } = sizeRef.current;
    if (!c || w < 2 || h < 2) return;
    const x = c.getContext("2d");
    const k = c.width / w;
    x.setTransform(k, 0, 0, k, 0, 0);
    x.clearRect(0, 0, w, h);
    x.fillStyle = COLORS[colorIdx.current];
    const r = knobs.current.grain === "Coarse" ? 2.7 : 1.9;
    x.beginPath();
    for (const d of dots.current) {
      const sp = Math.hypot(d.vx, d.vy);
      if (sp < 0.3) {
        x.moveTo(d.x + r, d.y);
        x.arc(d.x, d.y, r, 0, Math.PI * 2);
      } else {
        const s = Math.min(2.6, 1 + sp * 0.12);
        const rot = Math.atan2(d.vy, d.vx);
        x.moveTo(d.x + Math.cos(rot) * r * s, d.y + Math.sin(rot) * r * s);
        x.ellipse(d.x, d.y, r * s, r / Math.sqrt(s), rot, 0, Math.PI * 2);
      }
    }
    x.fill();
  };

  const run = () => {
    if (raf.current) return;
    let prev = 0;
    const tick = (t) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      const h = hand.current;
      const R = clamp(knobs.current.reach, 30, 160);
      const S = (clamp(knobs.current.force, 0, 100) / 100) * 11;
      let busy = !!h;
      for (const d of dots.current) {
        if (h) {
          const dx = d.x - h.x;
          const dy = d.y - h.y;
          const dd = Math.hypot(dx, dy);
          if (dd < R && dd > 0.01) {
            const f = Math.pow(1 - dd / R, 2) * S;
            d.vx += (dx / dd) * f * dt;
            d.vy += (dy / dd) * f * dt;
          }
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.05 * dt) * Math.pow(0.84, dt);
        d.vy = (d.vy + (d.hy - d.y) * 0.05 * dt) * Math.pow(0.84, dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (Math.abs(d.hx - d.x) < 0.05 && Math.abs(d.hy - d.y) < 0.05 && Math.abs(d.vx) < 0.02 && Math.abs(d.vy) < 0.02) {
          d.x = d.hx;
          d.y = d.hy;
          d.vx = 0;
          d.vy = 0;
        } else busy = true;
      }
      draw();
      raf.current = busy ? requestAnimationFrame(tick) : 0;
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const box = boxRef.current;
    const c = cv.current;
    if (!box || !c) return undefined;

    const syncSize = () => {
      const w = Math.max(1, box.clientWidth);
      const h = Math.max(1, box.clientHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const resized = Math.abs(sizeRef.current.w - w) > 1 || Math.abs(sizeRef.current.h - h) > 1;
      sizeRef.current = { w, h };
      if (!dots.current.length || resized) {
        dots.current = fillHomes(w, h, knobs.current.grain);
      }
      draw();
      run();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const { w, h } = sizeRef.current;
    if (w >= 2 && h >= 2) {
      dots.current = fillHomes(w, h, grain);
      draw();
    }
  }, [grain]);

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);

  const triggerAt = (px, py) => {
    colorIdx.current = (colorIdx.current + 1) % COLORS.length;
    if (!still) {
      const S = 0.4 + (clamp(knobs.current.force, 0, 100) / 100) * 1.2;
      for (const d of dots.current) {
        const dx = d.x - px;
        const dy = d.y - py;
        const dd = Math.hypot(dx, dy);
        if (dd > 200 || dd < 0.01) continue;
        const f = (1 - dd / 200) * 30 * S;
        d.vx += (dx / dd) * f;
        d.vy += (dy / dd) * f;
      }
    }
    draw();
    run();
  };

  const where = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div ref={boxRef} className="ptc">
      <canvas
        ref={cv}
        className="ptc-canvas"
        tabIndex={0}
        role="button"
        aria-label="Interactive particle field. Hover to push particles apart; click to change particle color."
        onPointerMove={(e) => {
          if (still) return;
          hand.current = where(e);
          run();
        }}
        onPointerLeave={() => {
          hand.current = null;
          run();
        }}
        onPointerDown={(e) => {
          e.preventDefault();
          const p = where(e);
          triggerAt(p.x, p.y);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          triggerAt(sizeRef.current.w / 2, sizeRef.current.h / 2);
        }}
      />
    </div>
  );
}
