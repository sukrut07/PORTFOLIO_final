'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import './BadgeFolder.css';

const { Bodies, Body, Composite, Engine } = Matter;

const DRAG_MIN = 4;

export default function BadgeFolder({
  items, open, positions: pos, size,
  label = 'Design feedback',
  sublabel = '',
  trigger = 'hover',

  closeOnSelect = true,
  physics = true,
  drift = 0.5,
  onSelect,
  onOpenChange,
  folderColor = '#303034',
  frontColor = '#414145',
  paperColor = '#f5f5f5',
  itemColor = '#f5f5f5',
  itemTextColor = '#18181b',
  labelColor = '#f5f5f5',
  width = 200,
  height = 148,
  radius = 14,
  spread = 180,
  lift = 26,
  tilt = 8,
  flapAngle = 34,
  restAngle = 16,
  openDuration = 520,
  stagger = 45,
  bounce = 0.3,
  className = ''
}) {

  const [reduce, setReduce] = useState(false);

  const dragged = useRef(false);
  const buttonRef = useRef(null);
  const [popped, setPopped] = useState(-1);
  const [live, setLive] = useState(false);

  const anchorRef = useRef(null);
  const pillRefs = useRef([]);
  const world = useRef({
    engine: null,
    bodies: [],
    sizes: [],
    raf: 0,
    last: 0,
    t0: 0,
    drag: null,
    zone: null,
    live: false
  });
  const latest = useRef({});
  latest.current = { onSelect, onOpenChange, drift };
  const popTimer = useRef(undefined);
  const liveTimer = useRef(undefined);
  const list = items;
  const n = list.length;
  const sub = sublabel || String(n);

  const stopPhysics = useCallback(() => {
    const w = world.current;
    clearTimeout(liveTimer.current);
    cancelAnimationFrame(w.raf);
    w.raf = 0;
    if (w.engine) {
      w.bodies.forEach((b, i) => {
        const el = pillRefs.current[i];
        if (!el) return;
        el.style.setProperty('--x', `${b.position.x.toFixed(1)}px`);
        el.style.setProperty('--y', `${(b.position.y - w.sizes[i].h / 2).toFixed(1)}px`);
      });
      Composite.clear(w.engine.world, false, true);
      Engine.clear(w.engine);
      w.engine = null;
    }
    w.bodies = [];
    w.drag = null;
    w.live = false;
    setLive(false);
  }, []);

  const startPhysics = useCallback(() => {
    const w = world.current;
    if (w.engine) return;
    const els = pillRefs.current.slice(0, n);
    if (els.some(el => !el)) return;
    const engine = Engine.create({ gravity: { x: 0, y: 0 } });
    engine.enableSleeping = false;
    w.engine = engine;
    w.sizes = els.map(el => ({ w: el.offsetWidth, h: el.offsetHeight }));
    const zone = {
      left: -spread, right: spread,
      top: -lift, bottom: lift
    };
    w.zone = zone;
    w.bodies = els.map((el, i) => {
      const { w: bw, h: bh } = w.sizes[i];
      const b = Bodies.rectangle(pos[i].x, pos[i].y + bh / 2, bw, bh, {
        chamfer: { radius: Math.min(bh / 2 - 1, 16) },
        restitution: 0.55,
        friction: 0,
        frictionAir: 0.08,
        inertia: Infinity
      });
      b.plugin = { phase: i * 2.4 };
      return b;
    });
    const T = 80;
    const walls = [
      Bodies.rectangle((zone.left + zone.right) / 2, zone.top - T / 2, zone.right - zone.left + 2 * T, T, {
        isStatic: true
      }),
      Bodies.rectangle((zone.left + zone.right) / 2, zone.bottom + T / 2, zone.right - zone.left + 2 * T, T, {
        isStatic: true
      }),
      Bodies.rectangle(zone.left - T / 2, (zone.top + zone.bottom) / 2, T, zone.bottom - zone.top + 2 * T, {
        isStatic: true
      }),
      Bodies.rectangle(zone.right + T / 2, (zone.top + zone.bottom) / 2, T, zone.bottom - zone.top + 2 * T, {
        isStatic: true
      })
    ];
    Composite.add(engine.world, [...w.bodies, ...walls]);
    w.live = true;
    w.last = 0;
    w.t0 = performance.now();
    setLive(true);
    const tick = now => {
      const s = world.current;
      if (!s.engine) return;
      const dt = s.last ? Math.min(32, now - s.last) : 16;
      s.last = now;
      const t = (now - s.t0) / 1000;
      const k = latest.current.drift * 0.00005 * Math.min(1, t / 2);
      s.bodies.forEach((b, i) => {
        if (s.drag && s.drag.i === i) return;
        const ph = b.plugin.phase;
        Body.applyForce(b, b.position, {
          x: (Math.sin(t * 0.9 + ph) * k + (pos[i].x - b.position.x) * .000012) * b.mass,
          y: (Math.cos(t * 1.3 + ph * 1.7) * k + (pos[i].y + size/2 - b.position.y) * .000012) * b.mass
        });
      });
      Engine.update(s.engine, dt);
      s.bodies.forEach((b, i) => {
        const el = pillRefs.current[i];
        if (!el) return;
        el.style.setProperty('--x', `${b.position.x.toFixed(1)}px`);
        el.style.setProperty('--y', `${(b.position.y - s.sizes[i].h / 2).toFixed(1)}px`);
      });
      s.raf = requestAnimationFrame(tick);
    };
    w.raf = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, spread, lift, pos.map(p => `${p.x},${p.y}`).join('|')]);

  const set = onOpenChange;

  useEffect(() => {
    clearTimeout(liveTimer.current);
    if (!open || !physics || reduce || !n) {
      stopPhysics();
      return;
    }
    liveTimer.current = setTimeout(startPhysics, openDuration + (n - 1) * stagger + 80);
    return stopPhysics;
  }, [open, physics, reduce, openDuration, stagger, n, startPhysics, stopPhysics]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReduce(mq.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(popTimer.current);
      stopPhysics();
    },
    [stopPhysics]
  );

  const pick = (item, i) => {
    latest.current.onSelect?.(item, pillRefs.current[i]);
    clearTimeout(popTimer.current);
    setPopped(i);
    popTimer.current = setTimeout(() => setPopped(-1), 320);
    if (closeOnSelect) {
      buttonRef.current?.focus({ preventScroll: true });
      set(false);
    }
  };

  const pointerAt = e => {
    const r = anchorRef.current?.getBoundingClientRect();
    return r ? { x: e.clientX - r.left, y: e.clientY - r.top } : { x: 0, y: 0 };
  };
  const down = (e, i) => {
    const w = world.current;
    if (!e.isPrimary || e.button !== 0) return;
    dragged.current = false;
    if (!w.live) return;
    const b = w.bodies[i];
    if (!b) return;
    const p = pointerAt(e);
    w.drag = {
      i,
      id: e.pointerId,
      dx: b.position.x - p.x,
      dy: b.position.y - p.y,
      sx: e.clientX,
      sy: e.clientY,
      moved: false
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };
  const move = (e, i) => {
    const w = world.current;
    const d = w.drag;
    if (!d || d.i !== i || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) >= DRAG_MIN) {
      d.moved = true;
      dragged.current = true;
      e.currentTarget.setAttribute('data-drag', '');
    }
    if (!d.moved) return;
    const b = w.bodies[i];
    const { w: bw, h: bh } = w.sizes[i];
    const z = w.zone;
    const p = pointerAt(e);
    const x = Math.min(z.right - bw / 2, Math.max(z.left + bw / 2, p.x + d.dx));
    const y = Math.min(z.bottom - bh / 2, Math.max(z.top + bh / 2, p.y + d.dy));
    Body.setVelocity(b, { x: (x - b.position.x) * 0.6, y: (y - b.position.y) * 0.6 });
    Body.setPosition(b, { x, y });
  };
  const up = (e, i) => {
    const w = world.current;
    const d = w.drag;
    if (!d || d.i !== i || d.id !== e.pointerId) return;
    w.drag = null;
    e.currentTarget.removeAttribute('data-drag');
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  const hover = trigger === 'hover';

  return (
    <div
      className={`badge-float${className ? ` ${className}` : ''}`}
      data-open={open ? '' : undefined}
      data-live={live ? '' : undefined}
      data-physics={physics ? '' : undefined}
      data-trigger={trigger}
      onPointerEnter={
        hover
          ? e => {
              if (e.pointerType === 'mouse') set(true);
            }
          : undefined
      }
      onPointerLeave={
        hover
          ? e => {
              if (e.pointerType === 'mouse' && !world.current.drag && !e.currentTarget.querySelector(':focus-visible'))
                set(false);
            }
          : undefined
      }
      onKeyDown={e => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          buttonRef.current?.focus({ preventScroll: true });
          set(false);
        }
        if (n && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          e.preventDefault();
          const i = pillRefs.current.findIndex(el => el === e.target);
          const next = e.key === 'ArrowDown' ? i + 1 : i < 0 ? n - 1 : i - 1;
          set(true);
          pillRefs.current[(next + n) % n]?.focus({ preventScroll: true });
        }
      }}
      style={{
        '--ff-w': `${width}px`,
        '--ff-h': `${height}px`,
        '--ff-r': `${radius}px`,
        '--ff-back': folderColor,
        '--ff-front': frontColor,
        '--ff-paper': paperColor,
        '--ff-item': itemColor,
        '--ff-item-ink': itemTextColor,
        '--ff-label': labelColor,
        '--ff-spread': `${spread}px`,
        '--ff-lift': `${lift}px`,
        '--ff-angle': `${flapAngle}deg`,
        '--ff-rest': `${restAngle}deg`,
        '--ff-open': `${openDuration}ms`,
        '--ff-close': `${Math.round(openDuration * 0.6)}ms`,
        '--ff-stagger': `${stagger}ms`,
        '--ff-n': n,
        '--ff-spring': `cubic-bezier(0.34, ${(1 + bounce * 1.9).toFixed(2)}, 0.64, 1)`
      }}
    >
      <div className="badge-float__folder">
        <span className="badge-float__back" aria-hidden="true" />
        <span className="badge-float__paper" aria-hidden="true" />
        <span className="badge-float__front" aria-hidden="true">
          <span className="badge-float__label">{label}</span>
          <span className="badge-float__sub">{sub}</span>
        </span>
        <button
          type="button"
          className="badge-float__trigger"
          ref={buttonRef}
          aria-expanded={open}
          aria-label={`${label}, ${sub}`}
          onClick={() => set(!open)}
        />
      </div>
      <div ref={anchorRef} className="badge-float__items">
        {list.map((item, i) => {
          const p = pos[i];
          return (
            <button
              key={item.src} aria-label={item.name} aria-haspopup="dialog"
              ref={el => {
                pillRefs.current[i] = el;
              }}
              type="button"
              className="badge-float__item"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              data-pop={popped === i ? '' : undefined}
              style={{
                width:size,height:size,'--i': i,
                '--x': `${p.x.toFixed(1)}px`,
                '--y': `${p.y.toFixed(1)}px`,
                '--r': `${p.r.toFixed(2)}deg`
              }}
              onPointerDown={e => down(e, i)}
              onPointerMove={e => move(e, i)}
              onPointerUp={e => up(e, i)}
              onPointerCancel={e => up(e, i)}
              onLostPointerCapture={e => up(e, i)}
              onClick={e => {
                if (!dragged.current || e.detail === 0) pick(item, i);
              }}
            >
              <span className="badge-float__drift"><img src={open ? item.src : item.thumb} alt="" draggable="false"/></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
