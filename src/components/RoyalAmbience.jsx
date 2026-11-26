import { useEffect, useId, useRef } from "react";

/* 6 Temple Bells (3 Left Arch, 3 Right Arch) */
const BELLS = [
  { id: "l1", style: { left: "6%", top: -4 }, w: 30, k: 16, phase: 0.0 },
  { id: "l2", style: { left: "14%", top: -8 }, w: 24, k: 22, phase: 1.5 },
  { id: "l3", style: { left: "21%", top: -12 }, w: 20, k: 26, phase: 2.8 },
  { id: "r1", style: { right: "6%", top: -4 }, w: 30, k: 17, phase: 0.9 },
  { id: "r2", style: { right: "14%", top: -8 }, w: 24, k: 21, phase: 2.3 },
  { id: "r3", style: { right: "21%", top: -12 }, w: 20, k: 25, phase: 3.7 },
];

/* Exact wick coordinates of the left diya inside velvet-stage.webp */
const IMAGE_DIYA_POS = {
  leftPct: 0.072,   // 7.2% from left edge (adjust by +/- 0.01 if needed)
  bottomPct: 0.118, // 11.8% from bottom edge (adjust by +/- 0.01 if needed)
};

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function makeSprite(size, stops) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}

function Bell({ cfg, reg }) {
  const uid = useId().replace(/:/g, "");
  const id = (n) => `${n}-${uid}`;
  const slot = (key) => (el) => {
    reg.current[cfg.id] = reg.current[cfg.id] || {};
    reg.current[cfg.id][key] = el;
  };
  return (
    <svg
      viewBox="0 0 40 96"
      width={cfg.w}
      height={cfg.w * 2.4}
      style={{
        position: "absolute",
        overflow: "visible",
        filter: "drop-shadow(0 7px 6px rgba(0,0,0,0.72))",
        ...cfg.style,
      }}
    >
      <defs>
        <linearGradient id={id("cyl")} gradientUnits="userSpaceOnUse" x1="4" y1="0" x2="36" y2="0">
          <stop offset="0" stopColor="#2a1602" />
          <stop offset="0.14" stopColor="#7a4a0c" />
          <stop offset="0.3" stopColor="#d9a82e" />
          <stop offset="0.42" stopColor="#fff0a8" />
          <stop offset="0.52" stopColor="#f6cf5f" />
          <stop offset="0.7" stopColor="#b9801a" />
          <stop offset="0.88" stopColor="#6b3f08" />
          <stop offset="1" stopColor="#2a1602" />
        </linearGradient>
        <linearGradient id={id("chain")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e4a09" />
          <stop offset="0.5" stopColor="#ffe9a0" />
          <stop offset="1" stopColor="#7a5210" />
        </linearGradient>
        <radialGradient id={id("ball")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.4" stopColor="#d9a82e" />
          <stop offset="1" stopColor="#4a2a04" />
        </radialGradient>
        <radialGradient id={id("inner")} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#1a0c02" />
          <stop offset="1" stopColor="#4a2a06" />
        </radialGradient>
      </defs>

      <g ref={slot("chain")}>
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx="20"
            cy={6 + i * 9.5}
            rx={i % 2 ? 1.3 : 2.8}
            ry="5"
            fill="none"
            stroke={`url(#${id("chain")})`}
            strokeWidth="1.5"
          />
        ))}
        <circle cx="20" cy="1.6" r="2.2" fill={`url(#${id("ball")})`} />

        <g ref={slot("body")}>
          <path d="M16.5 40 Q20 33.5 23.5 40 L23.5 43 L16.5 43 Z" fill={`url(#${id("cyl")})`} />
          <ellipse cx="20" cy="78" rx="16" ry="3.4" fill={`url(#${id("inner")})`} />
          <g ref={slot("clapper")}>
            <line x1="20" y1="70" x2="20" y2="82" stroke="#6b4a10" strokeWidth="1.2" />
            <circle cx="20" cy="84" r="3.4" fill={`url(#${id("ball")})`} />
          </g>
          <path
            d="M20 38 C15.5 38 13.5 43 12.6 52 C11.8 61 9 68 5 75 C4.4 76.2 4 77 4 78 L36 78 C36 77 35.6 76.2 35 75 C31 68 28.2 61 27.4 52 C26.5 43 24.5 38 20 38 Z"
            fill={`url(#${id("cyl")})`}
          />
          <path d="M12.4 54 Q20 57.6 27.6 54" fill="none" stroke="#5c3606" strokeWidth="0.8" opacity="0.6" />
          <path d="M10.4 64 Q20 67.6 29.6 64" fill="none" stroke="#5c3606" strokeWidth="0.8" opacity="0.6" />
          <path d="M4 78 A16 3.4 0 0 0 36 78" fill="none" stroke={`url(#${id("cyl")})`} strokeWidth="2.2" />
        </g>
      </g>
    </svg>
  );
}

export default function RoyalAmbience({ showCornerDecor = true }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const bellEls = useRef({});
  const showRef = useRef(showCornerDecor);
  showRef.current = showCornerDecor;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const canFilter = "filter" in ctx;

    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0,
      last = performance.now(),
      t = 0,
      seeded = false,
      decor = 0;
    let px = 0,
      py = 0,
      tx = 0,
      ty = 0;
    let embers = [],
      bokeh = [],
      petals = [],
      sparks = [];

    const sprites = {
      glow: makeSprite(64, [
        [0, "rgba(255,248,214,1)"],
        [0.18, "rgba(255,214,120,0.95)"],
        [0.45, "rgba(240,160,40,0.35)"],
        [1, "rgba(200,110,10,0)"],
      ]),
      bokeh: makeSprite(128, [
        [0, "rgba(255,200,90,0.1)"],
        [0.7, "rgba(255,190,80,0.16)"],
        [0.9, "rgba(255,225,150,0.4)"],
        [1, "rgba(255,200,80,0)"],
      ]),
    };

    const bs = BELLS.map((c) => ({
      id: c.id,
      k: c.k,
      phase: c.phase,
      a1: rand(-3, 3),
      v1: 0,
      a2: 0,
      v2: 0,
      a3: 0,
      v3: 0,
    }));

    let nextGust = 1.5;
    const stepBells = (dt) => {
      if (t > nextGust) {
        nextGust = t + rand(3.5, 8.5);
        const dir = Math.random() < 0.5 ? -1 : 1;
        const p = rand(18, 34);
        bs.forEach((b) => (b.v1 += dir * p * rand(0.6, 1.2)));
      }
      const amp = reduce ? 0.35 : 1;
      for (const b of bs) {
        const wind =
          (55 * Math.sin(t * 1.9 + b.phase) + 32 * Math.sin(t * 0.7 + b.phase * 3) + px * 40) * amp;
        b.v1 += (-b.k * b.a1 - 0.55 * b.v1 + wind) * dt;
        b.a1 += b.v1 * dt;
        b.v2 += (-38 * (b.a2 - 0.45 * b.a1) - 2.4 * b.v2) * dt;
        b.a2 += b.v2 * dt;
        b.v3 += (-46 * (b.a3 + 0.75 * (b.a1 + b.a2)) - 1.8 * b.v3) * dt;
        b.a3 += b.v3 * dt;
        if (Math.abs(b.a3) > 10) {
          b.a3 = Math.sign(b.a3) * 10;
          b.v3 *= -0.35;
        }
        const el = bellEls.current[b.id];
        if (!el) continue;
        el.chain?.setAttribute("transform", `rotate(${b.a1.toFixed(2)} 20 0)`);
        el.body?.setAttribute("transform", `rotate(${b.a2.toFixed(2)} 20 38)`);
        el.clapper?.setAttribute("transform", `rotate(${b.a3.toFixed(2)} 20 70)`);
      }
    };

    const newEmber = (init) => {
      const z = Math.random();
      return {
        x: rand(0, W),
        y: init ? rand(0, H) : H + rand(10, 60),
        z,
        vy: -rand(0.2, 0.55) * (0.55 + z * 0.8),
        vx: rand(-0.15, 0.15),
        ph: rand(0, TAU),
        tw: rand(0.8, 2.2),
        size: 4 + z * z * 15,
      };
    };

    const newPetal = (init) => {
      const z = Math.random();
      return {
        x: rand(0, W),
        y: init ? rand(0, H) : -20,
        z,
        w: rand(4, 6.5),
        h: rand(7, 11),
        vy: rand(0.35, 0.8) * (0.6 + z * 0.6),
        vx: rand(-0.1, 0.3),
        ph: rand(0, TAU),
        rz: rand(0, TAU),
        vrz: rand(-0.02, 0.02),
        fx: rand(0, TAU),
        vfx: rand(0.015, 0.05),
        fy: rand(0, TAU),
        vfy: rand(0.01, 0.03),
      };
    };

    const seed = () => {
      embers = Array.from({ length: reduce ? 16 : 42 }, () => newEmber(true));
      bokeh = Array.from({ length: reduce ? 3 : 8 }, () => ({
        x: rand(0, W),
        y: rand(0, H),
        d: rand(38, 96),
        vy: rand(0.08, 0.22),
        ph: rand(0, TAU),
      }));
      petals = Array.from({ length: reduce ? 5 : 12 }, () => newPetal(true));
      seeded = true;
    };

    const flick = (s) =>
      clamp(
        0.84 + 0.1 * Math.sin(t * 9.1 + s * 3) + 0.06 * Math.sin(t * 21.3 + s * 7) + 0.05 * Math.sin(t * 3.3 + s),
        0.65,
        1.12
      );

    /* Draws live warm flame directly over the bottom-left image diya */
    const drawImageDiyaFlame = (x, y, a, f) => {
      const sway = (Math.sin(t * 6.2) * 0.6 + Math.sin(t * 10.7) * 0.4) * 1.8 + px * 1.1;
      const h = (26 + 3.5 * Math.sin(t * 8.3) + 2 * Math.sin(t * 14)) * (0.9 + 0.1 * f);
      const w = 7.2;

      // Ambient warm glow pool over the image diya
      const r = 195;
      let g = ctx.createRadialGradient(x, y - 12, 0, x, y - 12, r);
      g.addColorStop(0, `rgba(255,180,75,${0.32 * f * a})`);
      g.addColorStop(0.4, `rgba(255,125,35,${0.12 * f * a})`);
      g.addColorStop(1, "rgba(255,90,10,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 12, r, 0, TAU);
      ctx.fill();

      // Inner bloom
      const bx = x + sway * 0.4;
      const by = y - h * 0.45;
      g = ctx.createRadialGradient(bx, by, 0, bx, by, 48);
      g.addColorStop(0, `rgba(255,210,110,${0.6 * f * a})`);
      g.addColorStop(0.45, `rgba(255,145,45,${0.2 * f * a})`);
      g.addColorStop(1, "rgba(255,100,20,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, 48, 0, TAU);
      ctx.fill();

      const path = (ww, hh) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x - ww, y - hh * 0.12, x - ww * 0.95 + sway * 0.2, y - hh * 0.62, x + sway, y - hh);
        ctx.bezierCurveTo(x + ww * 0.95 + sway * 0.2, y - hh * 0.62, x + ww, y - hh * 0.12, x, y);
        ctx.closePath();
      };

      ctx.globalAlpha = a;
      g = ctx.createLinearGradient(0, y, 0, y - h);
      g.addColorStop(0, "rgba(70,110,255,0.5)");
      g.addColorStop(0.14, "rgba(255,236,170,0.95)");
      g.addColorStop(0.52, "rgba(255,168,48,0.88)");
      g.addColorStop(1, "rgba(255,80,10,0)");
      ctx.fillStyle = g;
      path(w, h);
      ctx.fill();

      g = ctx.createLinearGradient(0, y, 0, y - h * 0.62);
      g.addColorStop(0, "rgba(255,255,255,0.98)");
      g.addColorStop(0.6, "rgba(255,244,190,0.85)");
      g.addColorStop(1, "rgba(255,220,120,0)");
      ctx.fillStyle = g;
      path(w * 0.5, h * 0.62);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (!reduce && Math.random() < 0.08 && sparks.length < 36) {
        sparks.push({
          x: x + rand(-2, 2),
          y: y - rand(14, 24),
          vx: rand(-0.15, 0.28),
          vy: -rand(0.5, 1.15),
          life: 1,
          d: rand(2.5, 5.2),
        });
      }
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.05) dt = 0.05;
      if (dt <= 0 || !W) return;
      t += dt;
      if (!seeded) seed();

      px += (tx - px) * Math.min(1, dt * 3);
      py += (ty - py) * Math.min(1, dt * 3);
      decor += ((showRef.current ? 1 : 0) - decor) * Math.min(1, dt * 2.5);
      stepBells(dt);

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      for (const e of embers) {
        e.y += e.vy * dt * 60;
        e.x += (e.vx + Math.sin(e.ph) * 0.18) * dt * 60;
        e.ph += dt * (1 + e.tw);
        if (e.y < -20) Object.assign(e, newEmber(false));
        const tw = 0.6 + 0.4 * Math.sin(e.ph * e.tw * 3);
        const sz = e.size * (0.85 + 0.15 * tw);
        const edge = clamp(Math.min(e.y / 60, (H - e.y) / 60), 0, 1);
        ctx.globalAlpha = clamp((0.3 + 0.7 * e.z) * tw * edge, 0, 1);
        ctx.drawImage(
          sprites.glow,
          e.x + px * (e.z * 18 - 6) - sz / 2,
          e.y + py * (e.z * 12 - 4) - sz / 2,
          sz,
          sz
        );
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt * 60;
        s.y += s.vy * dt * 60;
        s.vy *= 0.995;
        s.life -= dt * 0.5;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const d = s.d * (0.6 + s.life);
        ctx.globalAlpha = s.life * decor;
        ctx.drawImage(sprites.glow, s.x - d / 2, s.y - d / 2, d, d);
      }

      // Rose petals
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      for (const p of petals) {
        p.y += p.vy * dt * 60;
        p.x += (p.vx + Math.sin(t * 1.2 + p.ph) * 0.35) * dt * 60;
        p.rz += p.vrz * dt * 60;
        p.fx += p.vfx * dt * 60;
        p.fy += p.vfy * dt * 60;
        if (p.y > H + 24) Object.assign(p, newPetal(false));

        const sc = 0.65 + p.z * 0.8;
        const w = p.w * sc;
        const h = p.h * sc;
        const flipX = Math.cos(p.fx);
        const facing = Math.max(0.12, Math.abs(flipX));
        const flipY = 0.55 + 0.45 * Math.cos(p.fy);
        const front = flipX >= 0;
        const light = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(p.rz + 0.8));
        const L = (front ? 24 : 15) + facing * light * 20;
        const a = 0.5 + 0.4 * p.z;

        ctx.save();
        if (canFilter && p.z > 0.82) ctx.filter = "blur(1.4px)";
        ctx.translate(p.x + px * (p.z * 26 - 8), p.y + py * (p.z * 16 - 5));
        ctx.rotate(p.rz);
        ctx.scale(facing, flipY);
        const g = ctx.createLinearGradient(0, -h, 0, h);
        g.addColorStop(0, `hsla(350,78%,${L + 10}%,${a})`);
        g.addColorStop(1, `hsla(352,82%,${Math.max(8, L - 9)}%,${a})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.bezierCurveTo(w, -h * 0.6, w * 0.9, h * 0.6, 0, h);
        ctx.bezierCurveTo(-w * 0.9, h * 0.6, -w, -h * 0.6, 0, -h);
        ctx.fill();
        ctx.restore();
      }

      // Single live flame directly over the bottom-left background diya
      if (decor > 0.01) {
        ctx.globalCompositeOperation = "lighter";
        const diyaX = W * IMAGE_DIYA_POS.leftPct;
        const diyaY = H * (1 - IMAGE_DIYA_POS.bottomPct);
        drawImageDiyaFlame(diyaX, diyaY, decor, flick(1.4));
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      const kick = clamp(e.movementX || 0, -40, 40) * 0.2;
      if (kick) bs.forEach((b) => (b.v1 += kick));
    };
    const onTilt = (e) => {
      if (e.gamma == null || e.beta == null) return;
      tx = clamp(e.gamma / 25, -1, 1);
      ty = clamp((e.beta - 45) / 25, -1, 1);
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      <div style={{ opacity: showCornerDecor ? 1 : 0, transition: "opacity 0.8s ease" }}>
        {BELLS.map((cfg) => (
          <Bell key={cfg.id} cfg={cfg} reg={bellEls} />
        ))}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}