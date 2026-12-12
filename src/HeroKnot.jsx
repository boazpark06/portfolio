import { useEffect, useId, useRef } from "react";

const restPath = "M0 0 C-30 -32 -53 -54 -82 -54 C-114 -54 -137 -31 -137 0 C-137 31 -114 54 -82 54 C-53 54 -30 32 0 0 C30 -32 53 -54 82 -54 C114 -54 137 -31 137 0 C137 31 114 54 82 54 C53 54 30 32 0 0 Z";
const count = 48;

// A periodic cubic spline keeps the stroke smooth as its control points stretch.
function outline(points) {
  const at = i => points[(i + count) % count];
  const pair = (x, y) => x.toFixed(2) + " " + y.toFixed(2);
  let path = "M" + pair(points[0].x, points[0].y);
  for (let i = 0; i < count; i++) {
    const previous = at(i - 1), start = at(i), end = at(i + 1), next = at(i + 2);
    path += "C" + pair(start.x + (end.x - previous.x) / 6, start.y + (end.y - previous.y) / 6)
      + " " + pair(end.x - (next.x - start.x) / 6, end.y - (next.y - start.y) / 6)
      + " " + pair(end.x, end.y);
  }
  return path + "Z";
}

export default function HeroKnot() {
  const id = useId();
  const artRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const art = artRef.current;
    const svg = art.querySelector("svg");
    const path = pathRef.current;
    const canvas = art.querySelector("canvas");
    const sparks = [...svg.querySelectorAll(".infinity-sparks circle")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const length = path.getTotalLength();
    const points = Array.from({ length: count }, (_, i) => {
      const { x, y } = path.getPointAtLength(i * length / count);
      return { restX: x, restY: y, x, y, vx: 0, vy: 0 };
    });
    let frame = 0, last = 0, time = 0, visible = false;
    let targetX = 0, targetY = 0, cursorX = 0, cursorY = 0;
    let targetPull = 0, pull = 0;
    let scene = null;
    let disposed = false;

    function render(driftX, driftY) {
      if (scene) {
        scene.draw(points, time, driftX / 23, driftY / 18, document.documentElement.dataset.theme === "light");
        art.dataset.rendered = "true";
      } else {
        path.setAttribute("d", outline(points));
        sparks.forEach((spark, i) => {
          const age = (time * 0.9 + i / sparks.length) % 1;
          const u = ((time * 0.2 + 0.12 + (i % 2) * 0.5 - age * 0.16 + 1) % 1) * count;
          const start = points[Math.floor(u)], end = points[(Math.floor(u) + 1) % count];
          const fraction = u % 1, angle = i * 2.4;
          spark.setAttribute("cx", start.x + (end.x - start.x) * fraction + Math.cos(angle) * (11 + age * 19));
          spark.setAttribute("cy", start.y + (end.y - start.y) * fraction + Math.sin(angle) * (11 + age * 19));
          spark.style.opacity = String(Math.sin(Math.PI * age) * 0.8);
        });
      }
      art.style.setProperty("--shadow-shift", driftX.toFixed(2) + "px");
    }

    function draw(now) {
      const dt = Math.min(Math.max(0, now - last) / 1000, 1 / 30);
      last = now;
      time += dt;
      const follow = 1 - Math.exp(-16 * dt);
      const sweepX = (targetX - cursorX) * follow;
      const sweepY = (targetY - cursorY) * follow;
      cursorX += sweepX;
      cursorY += sweepY;
      pull += (targetPull - pull) * (1 - Math.exp(-9 * dt));
      const driftX = 23 * Math.tanh(cursorX / 115) * pull;
      const driftY = 18 * Math.tanh(cursorY / 85) * pull;
      const damping = Math.exp(-8 * dt);

      // Couple neighboring displacements, then integrate all points together.
      // This distributes a tug over the strand without collapsing the two lobes.
      points.forEach((p, i) => {
        const t = i * Math.PI * 2 / count;
        const baseX = p.restX * (1 + 0.035 * Math.sin(time * 0.78)) + driftX;
        const baseY = p.restY * (1 + 0.09 * Math.sin(time + t)) + driftY
          + 4 * Math.sin(time * 0.94) + 4 * Math.sin(t) * Math.sin(time * 0.68);
        const dx = cursorX - baseX, dy = cursorY - baseY;
        const weight = pull * Math.exp(-(dx * dx + dy * dy) / (2 * 54 * 54));
        const prev = points[(i + count - 1) % count], next = points[(i + 1) % count];
        const tensionX = (prev.x - prev.restX) + (next.x - next.restX) - 2 * (p.x - p.restX);
        const tensionY = (prev.y - prev.restY) + (next.y - next.restY) - 2 * (p.y - p.restY);
        const ax = 78 * (baseX + dx * weight * 0.65 - p.x) + 52 * tensionX;
        const ay = 78 * (baseY + dy * weight * 0.69 - p.y) + 52 * tensionY;
        p.vx = (p.vx + ax * dt + Math.tanh(sweepX / 12) * weight * 34) * damping;
        p.vy = (p.vy + ay * dt + Math.tanh(sweepY / 12) * weight * 34) * damping;
      });
      for (const p of points) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      render(driftX, driftY);
      frame = requestAnimationFrame(draw);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      const running = visible && !document.hidden && !motion.matches;
      art.dataset.running = String(running);
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      } else if (motion.matches && visible && !document.hidden) {
        for (const p of points) Object.assign(p, { x: p.restX, y: p.restY, vx: 0, vy: 0 });
        render(0, 0);
      }
    }

    function aim(event) {
      if (motion.matches || event.pointerType === "touch") return;
      const rect = art.getBoundingClientRect();
      const scale = Math.min(rect.width / 410, rect.height / 250);
      if (!scale) return;
      // Keep the true, unclamped distance even when the cursor leaves the panel.
      targetX = (event.clientX - rect.left - rect.width / 2) / scale;
      targetY = (event.clientY - rect.top - rect.height / 2) / scale;
      let nearest = Infinity;
      for (let i = 0; i < count; i++) {
        const a = points[i], b = points[(i + 1) % count];
        const dx = b.restX - a.restX, dy = b.restY - a.restY;
        const u = Math.max(0, Math.min(1, ((targetX - a.restX) * dx + (targetY - a.restY) * dy) / (dx*dx + dy*dy)));
        nearest = Math.min(nearest, Math.hypot(targetX - a.restX - u * dx, targetY - a.restY - u * dy));
      }
      const distance = Math.max(0, nearest - 11);
      targetPull = Math.exp(-distance * distance / (2 * 38 * 38));
    }
    function release() { targetPull = 0; }

    function resize() {
      if (scene && art.clientWidth && art.clientHeight) scene.resize(art.clientWidth, art.clientHeight);
      if (motion.matches) schedule();
    }
    async function loadScene() {
      try {
        const { createInfinityScene } = await import("./infinityScene.js");
        if (disposed) return;
        scene = createInfinityScene(canvas);
        resize();
        schedule();
      } catch {
        delete art.dataset.rendered;
      }
    }

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    window.addEventListener("pointermove", event => { if (visible) aim(event); }, options);
    document.documentElement.addEventListener("pointerleave", release, options);
    window.addEventListener("scroll", release, { ...options, passive: true });
    window.addEventListener("blur", release, options);
    motion.addEventListener("change", schedule, options);
    document.addEventListener("visibilitychange", schedule, options);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(art);
    const sizes = new ResizeObserver(resize);
    sizes.observe(art);
    const theme = new MutationObserver(() => { if (motion.matches) schedule(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      scene = null;
      delete art.dataset.rendered;
      schedule();
    }, options);
    canvas.addEventListener("webglcontextrestored", loadScene, options);
    loadScene();
    return () => {
      disposed = true;
      theme.disconnect();
      sizes.disconnect();
      scene?.dispose();
      delete art.dataset.rendered;
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      path.setAttribute("d", restPath);
    };
  }, []);

  const loop = "#" + id + "-loop";
  return (
    <div className="hero-art" ref={artRef} aria-hidden="true">
      <div className="knot-shadow" />
      <svg className="infinity-logo" viewBox="-205 -125 410 250" fill="none" focusable="false">
        <defs>
          <path id={id + "-loop"} ref={pathRef} d={restPath} pathLength="100" />
          <linearGradient id={id + "-body"} x1="0" y1="0" x2="0.2" y2="1">
            <stop className="loop-upper" />
            <stop offset="0.5" className="loop-middle" />
            <stop offset="1" className="loop-lower" />
          </linearGradient>
          <filter id={id + "-halo"} filterUnits="userSpaceOnUse" x="-205" y="-125" width="410" height="250">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <use href={loop} className="infinity-edge" strokeWidth="24" />
        <use href={loop} stroke={`url(#${id}-body)`} strokeWidth="21" />
        <g className="infinity-lights" strokeLinecap="round">
          <use href={loop} className="light-halo" strokeWidth="18" strokeDasharray="0 41 9 0"
            filter={`url(#${id}-halo)`} />
          <use href={loop} className="light-trail" strokeWidth="6" strokeDasharray="0 43 7 0" />
          <use href={loop} className="light-core" strokeWidth="9" strokeDasharray="0 48 2 0" />
        </g>
        <g className="infinity-sparks">
          {Array.from({ length: 18 }, (_, i) => <circle key={i} r={0.8 + (i % 3) * 0.3} opacity="0" />)}
        </g>
      </svg>
      <canvas className="infinity-canvas" />
    </div>
  );
}
