export function mountMidnight(canvas: HTMLCanvasElement, initialPause: boolean) {
  const compact = canvas.clientWidth < 500;

  let paused = initialPause,
    stopped = false;
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return { setPaused() {}, pulse() {}, setColors() {}, destroy() {} };
  const ctx = context;
  const glow = document.createElement("canvas"),
    gctx = glow.getContext("2d");
  const haze = document.createElement("canvas"),
    hctx = haze.getContext("2d");
  const { sin, cos, PI } = Math,
    TAU = PI * 2;
  const cap = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
  let width = 0,
    height = 0,
    dpr = 1,
    elapsed = 0,
    spin = 0,
    kick = 0;
  let tx = 0,
    ty = 0,
    ax = 0,
    ay = 0,
    vx = 0,
    vy = 0;
  let raf = 0,
    last = 0,
    inFrame = true;
  const n = compact ? 144 : 196,
    maxStrands = compact ? 96 : 136;
  // Precompute the harmonic samples and reuse the projected points for each strand.
  const sections = Array.from({ length: n }, (_, i) => {
    const a = (TAU * i) / n;
    return [cos(a), sin(a), cos(a * 2), sin(a * 2), cos(a * 3), sin(a * 3)];
  });
  const glints = Array.from({ length: 12 }, (_, i) => ({
    r: Math.floor(((i + 0.3) * maxStrands) / 12),
    a: i * 8.52,
    vel: 0.235 + 0.029 * (i % 4),
  }));
  const particles = Array.from({ length: 112 }, (_, i) => [
    sin(134.38 * i + 1.89) * 0.46,
    cos(i * 581.72 + 27) * 0.47,
    0.5 + 0.49 * cos(i * 83.5),
    i * 1.985,
  ]);
  const pointsX = new Float32Array(n),
    pointsY = new Float32Array(n);
  const stops = [
    [72, 222, 255],
    [71, 134, 255],
    [93, 100, 255],
    [163, 94, 255],
    [192, 131, 255],
    [81, 191, 255],
  ];
  const mix = (from: number[], to: number[], t: number) => from.map((v, j) => v * (1 - t) + to[j] * t);
  const strands = (colors: number[][]) =>
    Array.from({ length: maxStrands }, (_, i) => {
      const c = (i / maxStrands) * (colors.length - 1),
        k = Math.floor(c);
      return mix(colors[k], colors[k + 1], c - k);
    });
  const css = (c: number[]) => "rgb(" + c.map(Math.round).join(",") + ")";
  let shown = strands(stops),
    target = shown;
  let pigments = shown.map(css);
  // Ease towards new colours in step with the rest of the page.
  function blend(dt: number) {
    if (shown === target) return;
    const t = 1 - Math.exp(-dt * 6);
    shown = shown.map((c, i) => mix(c, target[i], t));
    if (shown.every((c, i) => c.every((v, j) => Math.abs(v - target[i][j]) < 1.5))) shown = target;
    pigments = shown.map(css);
  }
  function setColors(colors: number[][] = stops) {
    if (stopped) return;
    target = strands(colors);
    if (enabled()) return;
    shown = target;
    pigments = shown.map(css);
    paint();
  }

  function size() {
    if (stopped) return;
    const b = canvas.getBoundingClientRect();
    if (!b.width || !b.height) return;
    width = b.width;
    height = b.height;
    dpr = cap(devicePixelRatio || 1, 1, compact ? 1.5 : 2);
    const w = Math.round(width * dpr),
      h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      glow.width = Math.max(1, Math.round(width / 4));
      glow.height = Math.max(1, Math.round(height / 4));
      haze.width = Math.max(1, Math.round(width / 10));
      haze.height = Math.max(1, Math.round(height / 10));
    }
    paint();
  }
  function paint() {
    if (!width || !height || !ctx || stopped) return;
    const time = elapsed,
      swirl = time * 0.34 + spin,
      light = 1;
    const unit = Math.min(width / 545, height / 468);
    const theta = 0.067 * sin(0.34 * time) + ax * 0.185;
    const ct = cos(theta),
      st = sin(theta);
    const leanX = 0.12 + ax * 0.32 + 0.05 * sin(0.37 * time);
    const leanY = 0.74 + ay * 0.29 + 0.075 * sin(0.5 * time);
    const scale = unit * (1 + kick * 0.07);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#90bfff";
    for (const [x, y, s, off] of particles) {
      const px = (x + 0.5) * width + cos(time * 0.21 + off) * 8 + ax * s * 12,
        py = (y + 0.5) * height + sin(time * 0.29 + off) * 9 + ay * s * 11;
      ctx.globalAlpha = 0.14 + s * 0.32 * (0.52 + 0.48 * sin(time * 1.3 + off));
      ctx.beginPath();
      ctx.arc(px, py, 0.32 + 0.74 * s, 0, TAU);
      ctx.fill();
    }
    ctx.translate(
      width * 0.499 + ax * unit * 10,
      height * 0.505 + ay * unit * 10 + sin(time * 0.73) * 3.9 * unit,
    );
    ctx.scale(scale, scale);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineJoin = "round";

    const sweep = time * 0.88 + spin * 2;
    const pulse = 0.5 + 0.5 * sin(time * 0.59);
    const swing = 43 + 6 * sin(0.5 * time),
      lift = 66 + 6 * cos(0.48 * time);
    // Orthographic projection of the rotating bundle with a subtle depth correction.
    const xx = ct * 1.058 + st * 0.27,
      xy = ct * 0.2 - st * 0.65,
      xz = ct * leanX - st * leanY;
    const yx = st * 1.058 - ct * 0.27,
      yy = st * 0.2 + ct * 0.65,
      yz = st * leanX + ct * leanY;
    for (let i = 0; i < maxStrands; i++) {
      const f = i / (maxStrands - 1),
        p = f * TAU;
      const phase1 = p * 0.87 + swirl,
        phase2 = p + swirl * 0.48 + 0.19 * sin(0.49 * time),
        phase3 = p * 0.72 + swirl + 0.15 * sin(0.7 * time),
        phase4 = -p + swirl * 0.6;
      const x1 = swing * cos(phase1),
        y1 = -swing * sin(phase1),
        x2 = 19 * sin(phase2),
        y2 = 19 * cos(phase2);
      const x3 = lift * sin(phase3),
        y3 = lift * cos(phase3),
        x4 = 27 * cos(phase4),
        y4 = -27 * sin(phase4);
      const wbase = 154 + 2.6 * sin(0.92 * time + 2 * p) + kick * 8 * cos(2 * p - time * 4);
      const main = i % 6 === 0 || i === maxStrands - 1;
      const streak = Math.pow(0.5 + 0.5 * cos(p * 2 - sweep), 9);
      const flash = kick > 0.005 ? Math.pow(0.5 + 0.5 * cos(p + TAU * kick), 14) * Math.min(1, kick * 2) : 0;
      ctx.beginPath();
      for (let j = 0; j < n; j++) {
        const t = sections[j];
        const r = wbase + t[4] * x1 + t[5] * y1 + t[2] * x2 + t[3] * y2;
        const x = r * t[0],
          y = r * t[1],
          z = t[4] * x3 + t[5] * y3 + t[2] * x4 + t[3] * y4;
        const depth = 1 + 0.00045 * (z * 0.46 + 0.51 * y);
        const dx = (xx * x + xy * y + xz * z) * depth,
          dy = (yx * x + yy * y + yz * z) * depth;
        pointsX[j] = dx;
        pointsY[j] = dy;
        if (j) ctx.lineTo(dx, dy);
        else ctx.moveTo(dx, dy);
      }
      ctx.closePath();
      ctx.strokeStyle = pigments[i];
      ctx.lineWidth = (main ? 1.07 : 0.62) + streak * 0.24 + flash * 0.42;
      ctx.globalAlpha = cap(
        ((main ? 0.5 : 0.186) + 0.16 * streak + 0.055 * kick + 0.52 * flash) * light,
        0,
        1,
      );
      ctx.stroke();

      for (const h of glints) {
        if (h.r !== i) continue;
        const pos = (((h.a + time * h.vel + spin * 0.46) % TAU) / TAU) * n;
        const j = Math.floor(pos),
          k = (j + 1) % n,
          u = pos - j;
        const x = pointsX[j] * (1 - u) + pointsX[k] * u,
          y = pointsY[j] * (1 - u) + pointsY[k] * u;
        const shine = 0.5 + 0.5 * sin(time * 1.8 + h.a);
        const v = 2 + shine * 0.7;
        ctx.lineWidth = 1.35;
        for (let step = 7; step >= 1; step--) {
          const z = (j - step + n) % n;
          ctx.globalAlpha = 0.67 * (1 - step / 8);
          ctx.beginPath();
          ctx.moveTo(pointsX[z], pointsY[z]);
          ctx.lineTo(pointsX[(z + 1) % n], pointsY[(z + 1) % n]);
          ctx.stroke();
        }
        const halo = ctx.createRadialGradient(x, y, 0, x, y, v * 4);
        halo.addColorStop(0, "#f1ffff");
        halo.addColorStop(0.2, pigments[i]);
        halo.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.46 + 0.35 * shine;
        ctx.fillStyle = halo;
        ctx.fillRect(x - v * 4, y - v * 4, v * 8, v * 8);
        ctx.fillStyle = "#eeffff";
        ctx.beginPath();
        ctx.arc(x, y, 1.36 + 0.56 * shine, 0, TAU);
        ctx.fill();
      }
    }
    // Shrink in two steps, then enlarge. Safari ignores ctx.filter, so this is the blur.
    if (gctx && hctx) {
      gctx.clearRect(0, 0, glow.width, glow.height);
      gctx.drawImage(canvas, 0, 0, glow.width, glow.height);
      hctx.clearRect(0, 0, haze.width, haze.height);
      hctx.drawImage(glow, 0, 0, haze.width, haze.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = cap(0.28 + 0.08 * pulse + kick * 0.12, 0, 1);
      ctx.drawImage(haze, 0, 0, width, height);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  function enabled() {
    return !stopped && !paused && inFrame && !document.hidden && canvas.isConnected;
  }
  function tick(ms: number) {
    raf = 0;
    if (!enabled()) return;
    if (last && ms - last < 1000 / 46) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const dt = last ? Math.min(0.055, (ms - last) / 1000) : 0.016;
    last = ms;

    elapsed += dt;
    blend(dt);
    spin += kick * dt * 1.4;
    kick *= Math.exp(-dt * 2.4);
    const step = Math.min(dt, 0.032);
    vx += (tx - ax) * step * 52;
    vy += (ty - ay) * step * 52;
    vx *= Math.exp(-step * 11);
    vy *= Math.exp(-step * 11);
    ax += vx * step;
    ay += vy * step;
    paint();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    if (raf) cancelAnimationFrame(raf);
    raf = last = 0;
    if (enabled()) raf = requestAnimationFrame(tick);
  }
  function center() {
    tx = ty = 0;
  }
  function move(e: PointerEvent) {
    if (paused || stopped || e.pointerType === "touch") return;
    const b = canvas.getBoundingClientRect();
    if (!b.width || !b.height) return;
    tx = cap((2 * (e.clientX - b.left)) / b.width - 1, -1, 1);
    ty = cap((2 * (e.clientY - b.top)) / b.height - 1, -1, 1);
  }
  function setPaused(value: boolean) {
    if (stopped) return;
    paused = Boolean(value);
    if (paused) center();
    sync();
  }
  function pulse() {
    if (!paused && !stopped) kick = 1;
  }
  const field = canvas.parentElement ?? canvas;
  const resize = new ResizeObserver(size);
  const visible = new IntersectionObserver(([entry]) => {
    inFrame = entry.isIntersecting;
    sync();
  });
  resize.observe(canvas);
  visible.observe(canvas);
  field.addEventListener("pointermove", move);
  field.addEventListener("pointerleave", center);
  field.addEventListener("pointercancel", center);
  document.addEventListener("visibilitychange", sync);
  size();
  sync();
  return {
    setPaused,
    pulse,
    setColors,
    destroy() {
      stopped = true;
      sync();
      resize.disconnect();
      visible.disconnect();
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", center);
      field.removeEventListener("pointercancel", center);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
