import { useEffect, useRef, useState } from 'react';

const PALETTE = ['#3ef2c1', '#8b7bff', '#5ad1ff', '#ff5fa2', '#ffc857', '#eaf2ff'];

/**
 * Full-screen physical shatter & explosion engine.
 * Combines real DOM element 3D ballistic ejection with ~1,250 3D-projected
 * triangular glass shards, spiderweb cracks, shockwave rings, light rays, and particles.
 */
export function ShatterExplosion({ rootRef, origin, onReveal, onDone }) {
  const canvasRef = useRef(null);
  const revealedRef = useRef(false);
  const onRevealRef = useRef(onReveal);
  const onDoneRef = useRef(onDone);
  onRevealRef.current = onReveal;
  onDoneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const t1 = setTimeout(() => onRevealRef.current?.(), 180);
      const t2 = setTimeout(() => onDoneRef.current?.(), 600);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ox = origin?.x ?? W * 0.35;
    const oy = origin?.y ?? H * 0.65;
    const maxDist = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 80;

    // Snapshot live starfield canvas for subtle refraction tinting
    let warpSnap = null;
    const warpCanvas = root.querySelector('.fa-warp');
    if (warpCanvas) {
      try {
        warpSnap = document.createElement('canvas');
        warpSnap.width = W;
        warpSnap.height = H;
        warpSnap.getContext('2d').drawImage(warpCanvas, 0, 0, W, H);
      } catch {
        warpSnap = null;
      }
    }

    // Collect live DOM UI elements so they physically detach & fly apart in 3D
    const domTargets = Array.from(
      root.querySelectorAll(
        '.fa-top > *, .fa-h1, .fa-lead, .fa-read, .fa-track, .fa-core, .fa-node'
      )
    );
    const uiBoxes = [];
    const domBodies = domTargets.map((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - ox;
      const dy = cy - oy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      const prox = Math.max(0.28, 1.35 - dist / maxDist);
      const speed = (950 + Math.random() * 850) * prox;
      const accent =
        cs.getPropertyValue('--c').trim() ||
        cs.getPropertyValue('--a').trim() ||
        (el.classList.contains('fa-core') ? '#3ef2c1' : '#8b7bff');
      const isOrb = el.classList.contains('fa-node-anomaly');

      uiBoxes.push({
        l: r.left,
        t: r.top,
        r: r.right,
        b: r.bottom,
        accent,
        isOrb,
        isCore: el.classList.contains('fa-core'),
      });

      const baseTransform = cs.transform && cs.transform !== 'none' ? cs.transform : '';
      el.style.animation = 'none';
      el.style.transition = 'none';
      el.style.willChange = 'transform, opacity, filter';

      return {
        el,
        baseTransform,
        cx,
        cy,
        dist,
        vx: nx * speed + (Math.random() - 0.5) * 260,
        vy: ny * speed + (Math.random() - 0.5) * 260,
        vz: (Math.random() > 0.42 ? 1 : -0.7) * (260 + Math.random() * 520) * prox,
        vrx: (Math.random() - 0.5) * 6.5,
        vry: (Math.random() - 0.5) * 6.5,
        vrz: (Math.random() - 0.5) * 5.2,
        isOrb,
      };
    });

    // Generate ~1,250 irregular radial-Voronoi triangular glass shards centered at (ox, oy)
    const RINGS = 26;
    const ringPts = [];
    for (let ri = 0; ri <= RINGS; ri++) {
      const t = ri / RINGS;
      const baseR = ri === 0 ? 0 : Math.pow(t, 1.35) * maxDist;
      const segs = ri === 0 ? 1 : 20 + Math.floor(ri * 1.15);
      const row = [];
      for (let si = 0; si < segs; si++) {
        if (ri === 0) {
          row.push({ x: ox, y: oy });
          break;
        }
        const aStep = (Math.PI * 2) / segs;
        const angle = si * aStep + (Math.random() - 0.5) * aStep * 0.65;
        const rad = Math.max(4, baseR * (0.82 + Math.random() * 0.36));
        row.push({
          x: ox + Math.cos(angle) * rad,
          y: oy + Math.sin(angle) * rad,
        });
      }
      ringPts.push(row);
    }

    const shards = [];
    const crackLines = [];

    const addShard = (p0, p1, p2) => {
      const cx = (p0.x + p1.x + p2.x) / 3;
      const cy = (p0.y + p1.y + p2.y) / 3;
      // Skip shards completely far outside viewport
      if (cx < -160 || cx > W + 160 || cy < -160 || cy > H + 160) return;

      const dx = cx - ox;
      const dy = cy - oy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      const prox = Math.max(0.22, 1.38 - dist / maxDist);

      // Check if shard sits on a UI element to inherit its color/material
      let fill = '#0b1026';
      let edge = '#3ef2c1';
      let alpha = 0.42 + Math.random() * 0.2;
      let overUI = false;
      for (let i = 0; i < uiBoxes.length; i++) {
        const b = uiBoxes[i];
        if (cx >= b.l && cx <= b.r && cy >= b.t && cy <= b.b) {
          overUI = true;
          fill = b.accent;
          edge = '#ffffff';
          alpha = b.isOrb || b.isCore ? 0.88 : 0.68;
          break;
        }
      }
      if (!overUI && Math.random() < 0.25) {
        edge = '#8b7bff';
      }

      // Local vertices centered at (cx, cy)
      const lx0 = p0.x - cx, ly0 = p0.y - cy;
      const lx1 = p1.x - cx, ly1 = p1.y - cy;
      const lx2 = p2.x - cx, ly2 = p2.y - cy;

      const speed = (520 + Math.random() * 1150) * prox;
      // ~25% fly forward toward camera for depth, rest blast outward & back
      const vz = (Math.random() < 0.28 ? 1 : -0.6) * (180 + Math.random() * 680) * prox;

      shards.push({
        x: cx,
        y: cy,
        z: 0,
        dist,
        lx0, ly0, lx1, ly1, lx2, ly2,
        vx: nx * speed + (Math.random() - 0.5) * 280,
        vy: ny * speed + (Math.random() - 0.5) * 280,
        vz,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: (Math.random() - 0.5) * 9.5,
        vry: (Math.random() - 0.5) * 9.5,
        vrz: (Math.random() - 0.5) * 7.0,
        fill,
        edge,
        alpha,
        overUI,
        glintPhase: Math.random() * Math.PI * 2,
      });
    };

    for (let ri = 0; ri < RINGS; ri++) {
      const inner = ringPts[ri];
      const outer = ringPts[ri + 1];
      if (ri === 0) {
        const c = inner[0];
        for (let si = 0; si < outer.length; si++) {
          const a = outer[si];
          const b = outer[(si + 1) % outer.length];
          addShard(c, a, b);
          if (si % 2 === 0) {
            crackLines.push({ x1: c.x, y1: c.y, x2: a.x, y2: a.y, d1: 0, d2: Math.hypot(a.x - ox, a.y - oy) });
          }
        }
      } else {
        const nIn = inner.length;
        const nOut = outer.length;
        for (let si = 0; si < nOut; si++) {
          const o0 = outer[si];
          const o1 = outer[(si + 1) % nOut];
          const iIdx0 = Math.floor((si / nOut) * nIn) % nIn;
          const iIdx1 = Math.floor(((si + 1) / nOut) * nIn) % nIn;
          const i0 = inner[iIdx0];
          const i1 = inner[iIdx1];
          if (iIdx0 === iIdx1) {
            addShard(i0, o0, o1);
          } else if (Math.random() < 0.5) {
            addShard(i0, o0, o1);
            addShard(i0, o1, i1);
          } else {
            addShard(i0, o0, i1);
            addShard(i1, o0, o1);
          }
          if (ri < 16 && si % 3 === 0) {
            crackLines.push({
              x1: i0.x,
              y1: i0.y,
              x2: o0.x,
              y2: o0.y,
              d1: Math.hypot(i0.x - ox, i0.y - oy),
              d2: Math.hypot(o0.x - ox, o0.y - oy),
            });
          }
        }
      }
    }

    // 820 glowing plasma sparks & light-streak particles (extra sweep across bottom viewport)
    const particles = Array.from({ length: 820 }, (_, i) => {
      const isBottomSweep = i >= 620;
      const angle = isBottomSweep
        ? Math.PI * 0.08 + Math.random() * Math.PI * 0.84
        : Math.random() * Math.PI * 2;
      const isCoreJet = i < 420 || isBottomSweep;
      const startR = isCoreJet ? Math.random() * 34 : Math.random() * maxDist * 0.72;
      const sx = ox + Math.cos(angle) * startR;
      const sy = oy + Math.sin(angle) * startR;
      const spd = isBottomSweep
        ? 480 + Math.random() * 1450
        : isCoreJet
          ? 380 + Math.random() * 1750
          : 180 + Math.random() * 760;
      return {
        x: sx,
        y: sy,
        px: sx,
        py: sy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: isCoreJet ? 1.6 + Math.random() * 3.6 : 1.1 + Math.random() * 2.6,
        life: 0.75 + Math.random() * 2.0,
        maxLife: 2.75,
        color: PALETTE[i % PALETTE.length],
        streak: isCoreJet,
      };
    });

    // 28 volumetric radial light rays
    const rays = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.14,
      width: 0.015 + Math.random() * 0.045,
      len: maxDist * (0.55 + Math.random() * 0.55),
      color: i % 2 === 0 ? '#3ef2c1' : '#8b7bff',
    }));

    const CHARGE_END = 0.16;
    const REVEAL_AT = 1.42;
    const END_AT = 2.75;
    const FOV = 780;

    const resetDom = () => {
      root.style.transform = '';
      for (const b of domBodies) {
        b.el.style.transform = '';
        b.el.style.opacity = '';
        b.el.style.animation = '';
        b.el.style.transition = '';
        b.el.style.filter = '';
        b.el.style.willChange = '';
      }
    };

    let raf = 0;
    let t0 = null;
    let prevT = 0;

    const tick = (now) => {
      if (t0 === null) {
        t0 = now;
        prevT = now;
      }
      const elapsed = Math.max(0, (now - t0) / 1000);
      const dt = Math.max(0.001, Math.min(0.04, (now - prevT) / 1000));
      prevT = now;

      ctx.clearRect(0, 0, W, H);

      // Phase 1: 0 -> 0.16s (Implosion + Spiderweb glass fracture propagation)
      if (elapsed < CHARGE_END) {
        const p = elapsed / CHARGE_END;
        const reach = p * maxDist * 0.95;

        // Micro camera tremor + implosion pull on DOM
        const jitter = p * 5;
        root.style.transform = `translate(${(Math.random() - 0.5) * jitter}px, ${(Math.random() - 0.5) * jitter}px)`;
        for (const b of domBodies) {
          if (b.isOrb) {
            const sc = 1 - p * 0.42;
            b.el.style.transform = `scale(${sc}) ${b.baseTransform}`;
            b.el.style.filter = `brightness(${1 + p * 2.5})`;
          } else {
            const pull = -p * 14 * Math.max(0.2, 1 - b.dist / maxDist);
            const nx = (b.cx - ox) / (b.dist || 1);
            const ny = (b.cy - oy) / (b.dist || 1);
            b.el.style.transform = `translate3d(${nx * pull}px, ${ny * pull}px, 0) ${b.baseTransform}`;
          }
        }

        // Darken & draw glowing glass fracture lines racing outward from the orb
        ctx.save();
        ctx.fillStyle = `rgba(5, 6, 13, ${p * 0.35})`;
        ctx.fillRect(0, 0, W, H);

        ctx.globalCompositeOperation = 'lighter';
        ctx.lineWidth = 1.4;
        for (const c of crackLines) {
          if (c.d1 > reach) continue;
          const segP = Math.min(1, (reach - c.d1) / Math.max(1, c.d2 - c.d1));
          ctx.strokeStyle = `rgba(180, 255, 240, ${0.45 + 0.5 * p})`;
          ctx.beginPath();
          ctx.moveTo(c.x1, c.y1);
          ctx.lineTo(c.x1 + (c.x2 - c.x1) * segP, c.y1 + (c.y2 - c.y1) * segP);
          ctx.stroke();
        }

        // Intense singularity core glow at (ox, oy)
        const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, 180 * (0.4 + p));
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.25, '#3ef2c1');
        g.addColorStop(0.6, 'rgba(139, 123, 255, 0.45)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, 180 * (0.4 + p), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        raf = requestAnimationFrame(tick);
        return;
      }

      // Phase 2: Detonation & Shatter (elapsed >= CHARGE_END)
      const bt = elapsed - CHARGE_END;

      if (!revealedRef.current && elapsed >= REVEAL_AT) {
        revealedRef.current = true;
        resetDom();
        onRevealRef.current?.();
      }

      // Damped screen shake before reveal
      if (bt < 0.72 && !revealedRef.current) {
        const amp = 22 * Math.exp(-bt * 5.2);
        root.style.transform = `translate(${(Math.random() - 0.5) * amp}px, ${(Math.random() - 0.5) * amp}px)`;
      } else {
        root.style.transform = '';
      }

      // Update & eject real DOM UI elements in 3D until reveal
      if (!revealedRef.current) {
        const drag = Math.pow(0.84, dt * 60);
        const domAlpha = Math.max(0, 1 - Math.pow(bt / (REVEAL_AT - CHARGE_END - 0.12), 1.45));
        for (const b of domBodies) {
          b.vx *= drag;
          b.vy *= drag;
          b.vz *= drag;
          b.x = (b.x || 0) + b.vx * dt;
          b.y = (b.y || 0) + b.vy * dt;
          b.z = (b.z || 0) + b.vz * dt;
          b.rx = (b.rx || 0) + b.vrx * dt;
          b.ry = (b.ry || 0) + b.vry * dt;
          b.rz = (b.rz || 0) + b.vrz * dt;
          const persp = Math.max(0.2, FOV / Math.max(120, FOV - b.z));
          b.el.style.transform = `perspective(900px) translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotateX(${b.rx.toFixed(2)}rad) rotateY(${b.ry.toFixed(2)}rad) rotateZ(${b.rz.toFixed(2)}rad) scale(${persp.toFixed(3)}) ${b.baseTransform}`;
          b.el.style.opacity = b.isOrb ? '0' : domAlpha.toFixed(3);
          b.el.style.filter = bt < 0.25 ? `brightness(${(2.4 - bt * 5).toFixed(2)})` : '';
        }
      }

      // Draw pre-reveal dark veil + captured starfield glimpse fading out
      if (bt < 1.1 && warpSnap) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 0.22 * (1 - bt / 1.1));
        ctx.drawImage(warpSnap, 0, 0, W, H);
        ctx.restore();
      }

      // Update & draw 1,250 3D-projected glass shards
      const shardDrag = Math.pow(0.972, dt * 60);
      const globalFade = elapsed > 1.75 ? Math.max(0, 1 - (elapsed - 1.75) / (END_AT - 1.75)) : 1;

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        s.vx *= shardDrag;
        s.vy *= shardDrag;
        s.vy += 42 * dt; // subtle downward drift after blast impulse
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        s.rx += s.vrx * dt;
        s.ry += s.vry * dt;
        s.rz += s.vrz * dt;

        // Skip shards behind the camera lens
        if (s.z > FOV - 55) continue;
        const scale = FOV / (FOV - s.z);
        const sx = ox + (s.x - ox) * scale;
        const sy = oy + (s.y - oy) * scale;
        if (sx < -240 || sx > W + 240 || sy < -240 || sy > H + 240) continue;

        const cosX = Math.cos(s.rx);
        const cosY = Math.cos(s.ry);
        const cosZ = Math.cos(s.rz);
        const sinZ = Math.sin(s.rz);

        // Rotate local triangle vertices in 2D + foreshorten by 3D tilt
        const tx = (lx, ly) => sx + (lx * cosZ - ly * sinZ) * cosY * scale;
        const ty = (lx, ly) => sy + (lx * sinZ + ly * cosZ) * cosX * scale;

        const x0 = tx(s.lx0, s.ly0), y0 = ty(s.lx0, s.ly0);
        const x1 = tx(s.lx1, s.ly1), y1 = ty(s.lx1, s.ly1);
        const x2 = tx(s.lx2, s.ly2), y2 = ty(s.lx2, s.ly2);

        const facing = Math.abs(cosX * cosY);
        const glint = Math.pow(facing, 4);
        const nearFade = s.z > FOV * 0.55 ? Math.max(0, 1 - (s.z - FOV * 0.55) / (FOV * 0.45)) : 1;
        const a = s.alpha * globalFade * nearFade;
        if (a < 0.015) continue;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();

        ctx.globalAlpha = a * (s.overUI ? 0.72 : 0.48);
        ctx.fillStyle = glint > 0.78 && bt < 1.2 ? '#ffffff' : s.fill;
        ctx.fill();

        ctx.globalAlpha = Math.min(1, a * (0.55 + glint * 0.65));
        ctx.strokeStyle = glint > 0.7 ? '#ffffff' : s.edge;
        ctx.lineWidth = s.overUI ? 1.15 : 0.75;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Additive VFX layer: light rays, shockwave rings, particles, detonation flash
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Volumetric light rays (0 -> 0.75s)
      if (bt < 0.75) {
        const rayAlpha = Math.pow(1 - bt / 0.75, 1.8) * 0.36;
        for (const r of rays) {
          const a1 = r.angle - r.width;
          const a2 = r.angle + r.width;
          const len = r.len * Math.min(1, 0.3 + bt * 3.5);
          const rg = ctx.createRadialGradient(ox, oy, 0, ox, oy, len);
          rg.addColorStop(0, '#ffffff');
          rg.addColorStop(0.2, r.color);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = rayAlpha;
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + Math.cos(a1) * len, oy + Math.sin(a1) * len);
          ctx.lineTo(ox + Math.cos(a2) * len, oy + Math.sin(a2) * len);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Expanding dual energy shockwave rings
      const drawWave = (delay, speed, color, width0) => {
        const wt = bt - delay;
        if (wt <= 0 || wt > 1.25) return;
        const r = wt * speed;
        const alpha = Math.pow(1 - wt / 1.25, 1.5);
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, width0 * (1 - wt / 1.25));
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.stroke();
      };
      drawWave(0, maxDist * 2.1, '#ffffff', 18);
      drawWave(0.03, maxDist * 1.75, '#3ef2c1', 26);
      drawWave(0.08, maxDist * 1.45, '#8b7bff', 16);

      // Glowing particles & plasma streaks
      const pDrag = Math.pow(0.955, dt * 60);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= pDrag;
        p.vy *= pDrag;
        p.vy += 28 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const lifeLeft = Math.max(0, 1 - bt / p.life);
        if (lifeLeft <= 0) continue;

        ctx.globalAlpha = lifeLeft * globalFade;
        if (p.streak) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.5 + lifeLeft * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Initial blinding core flash fading cleanly
      if (bt < 0.65) {
        const flashP = Math.pow(1 - bt / 0.65, 2.2);
        const fr = maxDist * (0.55 + bt * 0.8);
        const fg = ctx.createRadialGradient(ox, oy, 0, ox, oy, fr);
        fg.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, flashP * 1.15)})`);
        fg.addColorStop(0.22, `rgba(62, 242, 193, ${flashP * 0.78})`);
        fg.addColorStop(0.55, `rgba(139, 123, 255, ${flashP * 0.32})`);
        fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();

      if (elapsed < END_AT) {
        raf = requestAnimationFrame(tick);
      } else {
        resetDom();
        onDoneRef.current?.();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      resetDom();
    };
  }, [origin, rootRef]);

  return <canvas ref={canvasRef} className="fa-shatter-canvas" aria-hidden />;
}

const CRASH_LOGS = [
  '> FATAL_ERR: CONTAINMENT_ORB_DETONATED',
  '> HTTP 404 — FUTURE_ARCHIVE_NOT_FOUND',
  '> DOM_INTEGRITY: 0% // 8 WORLDS LOST',
  '> CASSE-SITE.EXE HAS STOPPED RESPONDING',
];

/**
 * Post-explosion "broken website" state ("le site a cassé").
 * Displays an animated, glitching 404 Not Found crash screen where controls are dead.
 */
export function BrokenSite404() {
  const [lineCount, setLineCount] = useState(0);
  const [fizzle, setFizzle] = useState(false);

  useEffect(() => {
    const timers = CRASH_LOGS.map((_, i) =>
      setTimeout(() => setLineCount(i + 1), 220 + i * 260)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const triggerDeadFeedback = () => {
    setFizzle(true);
    setTimeout(() => setFizzle(false), 380);
  };

  return (
    <section
      className={'fa-broken' + (fizzle ? ' is-fizzle' : '')}
      aria-live="assertive"
      aria-label="404 Not Found — Site broken"
    >
      {/* Cracked glass fractures across the viewport */}
      <svg className="fa-broken-cracks" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden>
        <g stroke="rgba(165,240,255,0.22)" strokeWidth="1.2" fill="none">
          <path d="M260 620 L410 470 L610 390 L860 220 L1180 60" />
          <path d="M260 620 L180 410 L90 190 L20 10" />
          <path d="M260 620 L490 610 L790 680 L1190 770" />
          <path d="M260 620 L140 760" />
          <path d="M410 470 L390 260 L470 40" />
          <path d="M610 390 L700 540 L640 790" />
          <path d="M610 390 L820 430 L1140 380" />
        </g>
      </svg>

      <div className="fa-broken-scan" aria-hidden />

      {/* Crooked / snapped dead header remnants */}
      <div className="fa-broken-bar" aria-hidden>
        <span className="fa-broken-deadbtn">Back to menu [DEAD]</span>
        <span className="fa-mono fa-broken-led"><i />SIGNAL LOST · 0/8 NODES</span>
      </div>

      {/* Main animated 404 Not Found crash center */}
      <div className="fa-broken-core">
        <span className="fa-mono fa-broken-code">ERR_CASSE_SITE // FATAL EXCEPTION</span>

        <div className="fa-broken-404" data-text="404">
          <span className="d1">4</span>
          <span className="d2">0</span>
          <span className="d3">4</span>
        </div>

        <h1 className="fa-broken-title" data-text="NOT FOUND">NOT FOUND</h1>
        <p className="fa-broken-sub">
          You shattered the digital museum. The archive no longer responds.
        </p>

        <div className="fa-broken-term" role="status">
          {CRASH_LOGS.slice(0, lineCount).map((line, i) => (
            <div key={i} className="fa-mono fa-broken-log">{line}</div>
          ))}
          <div className="fa-mono fa-broken-log dim">
            &gt; SYSTEM HALTED_<span className="fa-broken-cursor" />
          </div>
        </div>

        <div className="fa-broken-actions">
          <button
            type="button"
            className="fa-broken-jammed"
            onClick={triggerDeadFeedback}
          >
            [ ARCHIVE UNREACHABLE — PROCESS DEAD ]
          </button>
        </div>
      </div>
    </section>
  );
}
