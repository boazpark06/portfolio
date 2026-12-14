import { useEffect, useId, useRef, useState } from "react";
import { createFigureImpact, imagePoint, previewHit } from "./figureImpact.js";

const figures = [
  ["python", "Python"], ["java", "Java"], ["cplusplus", "C++"],
  ["sql", "SQL"], ["github", "GitHub"], ["vscode", "VS Code"],
];
const secondsPerLogo = 6;

export default function HeroFigures() {
  const id = useId();
  const [active, setActive] = useState(0);
  const viewerRef = useRef(null);
  const chooseRef = useRef(null);
  const [key, label] = figures[active];

  useEffect(() => {
    const viewer = viewerRef.current;
    const art = viewer.querySelector(".hero-art");
    const surface = art.querySelector(".figure-surface");
    const canvas = art.querySelector("canvas");
    const image = art.querySelector("img");
    const impact = createFigureImpact(surface, art.querySelector(".figure-effects"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene, ready = false, disposed = false, generation = 0;
    let index = 0, elapsed = 0, time = 0, last = 0, frame = 0, visible = false;
    let targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;

    function render() {
      if (ready) {
        scene.drawSymbol(time, tiltX, tiltY);
        art.dataset.rendered = "true";
      }
    }

    async function loadModel() {
      const version = ++generation;
      ready = false;
      delete art.dataset.rendered;
      if (!scene) return;
      try {
        const { loadSymbol } = await import("./symbolModels.js");
        const parts = await loadSymbol(figures[index][0]);
        if (disposed || version !== generation) return;
        scene.setSymbol(parts);
        ready = true;
        render();
      } catch {
        // Keep the local SVG visible when a mesh cannot be loaded.
      }
    }

    function choose(next, offset = 0) {
      elapsed = offset;
      viewer.style.setProperty("--progress", elapsed / secondsPerLogo);
      if (index !== next) {
        impact.clear();
        index = next;
        setActive(next);
        loadModel();
      }
    }
    chooseRef.current = next => {
      last = performance.now();
      choose(next);
    };

    function draw(now) {
      if (!visible || document.hidden || motion.matches) {
        schedule();
        return;
      }
      const dt = Math.max(0, now - last) / 1000;
      last = now;
      time += dt;
      elapsed += dt;
      if (elapsed >= secondsPerLogo) {
        choose((index + Math.floor(elapsed / secondsPerLogo)) % figures.length, elapsed % secondsPerLogo);
      }
      viewer.style.setProperty("--progress", elapsed / secondsPerLogo);
      const follow = 1 - Math.exp(-9 * dt);
      tiltX += (targetX - tiltX) * follow;
      tiltY += (targetY - tiltY) * follow;
      surface.style.translate = `${tiltX * 4}% ${tiltY * 3}%`;
      const fade = Math.min(1, elapsed / .24, (secondsPerLogo - elapsed) / .24);
      surface.style.opacity = String(fade * fade * (3 - 2 * fade));
      art.style.setProperty("--shadow-shift", (tiltX * 16).toFixed(2) + "px");
      render();
      frame = requestAnimationFrame(draw);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      const running = visible && !document.hidden && !motion.matches;
      art.dataset.running = String(running);
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    function aim(event) {
      if (!visible || motion.matches || event.pointerType === "touch") return;
      const rect = art.getBoundingClientRect();
      targetX = Math.tanh((event.clientX - rect.left - rect.width / 2) / (rect.width * .42 || 1));
      targetY = Math.tanh((event.clientY - rect.top - rect.height / 2) / (rect.height * .42 || 1));
    }
    function release() { targetX = 0; targetY = 0; }

    function strike(event) {
      if (event.button !== 0 || motion.matches || (surface.style.opacity && Number(surface.style.opacity) < .15)) return;
      const point = imagePoint(ready ? canvas : image, event);
      if (!point) return;
      if (ready) {
        // Pick a freshly drawn pixel, including any holes in the logo.
        render();
        if (!scene.hitAt(point)) return;
      } else if (!previewHit(image, point)) return;
      const rect = art.getBoundingClientRect();
      impact.strike(event.clientX - rect.left, event.clientY - rect.top, point);
    }

    function resize() {
      if (scene && art.clientWidth && art.clientHeight) {
        scene.resize(art.clientWidth, art.clientHeight);
        render();
      }
    }
    async function loadScene() {
      try {
        const { createSymbolScene } = await import("./symbolScene.js");
        if (disposed) return;
        scene = createSymbolScene(canvas);
        resize();
        loadModel();
      } catch {
        delete art.dataset.rendered;
      }
    }

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    art.addEventListener("pointermove", aim, { ...options, passive: true });
    art.addEventListener("pointerleave", release, options);
    art.addEventListener("pointercancel", release, options);
    art.addEventListener("click", strike, options);
    window.addEventListener("scroll", release, { ...options, passive: true });
    window.addEventListener("blur", release, options);
    motion.addEventListener("change", () => {
      if (motion.matches) {
        release();
        tiltX = tiltY = 0;
        surface.style.translate = "none";
        surface.style.opacity = "1";
        art.style.setProperty("--shadow-shift", "0px");
        impact.clear();
        render();
      }
      schedule();
    }, options);
    document.addEventListener("visibilitychange", schedule, options);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) release();
      schedule();
    });
    observer.observe(art);
    const sizes = new ResizeObserver(resize);
    sizes.observe(art);
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      generation++;
      scene = null;
      ready = false;
      delete art.dataset.rendered;
    }, options);
    canvas.addEventListener("webglcontextrestored", loadScene, options);
    loadScene();
    return () => {
      disposed = true;
      impact.clear();
      chooseRef.current = null;
      sizes.disconnect();
      observer.disconnect();
      listeners.abort();
      cancelAnimationFrame(frame);
      scene?.dispose();
      delete art.dataset.rendered;
    };
  }, []);

  return (
    <div className="figure-viewer" ref={viewerRef}>
      <div className="hero-art" id={id} data-figure={key} role="img" aria-label={label + " 3D figure"}>
        <div className="symbol-shadow" />
        <div className="figure-surface" aria-hidden="true">
          <img className="symbol-preview" src={import.meta.env.BASE_URL + "skills/" + key + ".svg"} alt="" />
          <canvas className="symbol-canvas" />
        </div>
        <div className="figure-effects" aria-hidden="true" />
      </div>
      <div className="logo-timeline" role="group" aria-label="Choose a 3D logo">
        {figures.map(([logo, name], i) => (
          <button key={logo} type="button" aria-controls={id} aria-current={i === active ? "step" : undefined}
            data-complete={i < active || undefined} onClick={() => chooseRef.current?.(i)}>
            {name}<span aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
