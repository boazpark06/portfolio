import { useEffect, useRef } from "react";

const millisecondsPerSkill = 4000;

export default function SkillBelts({ groups }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let visible = false;
    let frame = 0;
    let previousTime = 0;
    // Both rows measure travel in icon widths, despite their different loop lengths.
    let clockPosition = 0;

    const belts = Array.from(container.querySelectorAll(".skill-group"), (group) => {
      const viewport = group.querySelector(".skill-belt");
      const copies = Array.from(viewport.querySelectorAll(".skill-list"));
      const belt = {
        copies,
        count: copies[0].children.length,
        position: 0,
        speed: 1,
        columnOffset: 0,
        boostRemaining: 0,
        hovered: viewport.matches(":hover") && window.matchMedia("(hover: hover)").matches,
      };

      function onHover(event) {
        if (event.pointerType !== "touch") belt.hovered = event.type === "pointerenter";
      }
      viewport.addEventListener("pointerenter", onHover, options);
      viewport.addEventListener("pointerleave", onHover, options);
      group.querySelector(".belt-forward").addEventListener("click", () => {
        belt.boostRemaining += 500;
      }, options);
      return belt;
    });

    function tick(time) {
      const elapsed = Math.min(Math.max(time - previousTime, 0), 32);
      previousTime = time;
      const travel = elapsed / millisecondsPerSkill;

      for (const belt of belts) {
        let targetSpeed;
        if (belt.boostRemaining > 0 || belt.hovered) {
          targetSpeed = belt.boostRemaining > 0 ? 9 : 0;
          belt.columnOffset = null;
        } else {
          // Aim for the next aligned column. If we're already slightly ahead,
          // ease down and let it meet us instead of accelerating a full slot.
          belt.columnOffset ??= Math.ceil(belt.position - clockPosition - 0.1);
          const gap = clockPosition + belt.columnOffset - belt.position;
          targetSpeed = Math.max(0.15, Math.min(6, 1 + gap * 16));
          if (Math.abs(gap) < 0.0005 && Math.abs(belt.speed - 1) < 0.01) {
            belt.position = clockPosition + belt.columnOffset;
            belt.speed = 1;
            targetSpeed = 1;
          }
        }

        const initial = belt.speed;
        belt.speed = targetSpeed + (initial - targetSpeed) * Math.exp(-elapsed / 45);
        if (Math.abs(belt.speed - targetSpeed) < 0.005) belt.speed = targetSpeed;
        belt.boostRemaining = Math.max(0, belt.boostRemaining - elapsed);
        belt.position += (initial + belt.speed) / 2 * travel;
        const phase = ((belt.position % belt.count) + belt.count) % belt.count;
        const offset = `translate3d(${-100 * phase / belt.count}%, 0, 0)`;
        for (const copy of belt.copies) copy.style.transform = offset;
      }

      clockPosition += travel;
      frame = requestAnimationFrame(tick);
    }

    function schedule() {
      if (reducedMotion.matches || !visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        previousTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(container);
    reducedMotion.addEventListener("change", schedule, options);
    document.addEventListener("visibilitychange", schedule, options);
    return () => {
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [groups]);

  return (
    <div ref={containerRef}>
      {groups.map(({ title, skills }) => <SkillBelt key={title} title={title} skills={skills} />)}
    </div>
  );
}

function SkillBelt({ title, skills }) {
  return (
    <div className="skill-group">
      <div className="skill-group-header">
        <h3>{title}</h3>
        <button type="button" className="belt-forward"
          aria-label={`Fast-forward ${title}`} title="Fast-forward">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h15m-6-6 6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="skill-belt">
        <div className="skill-track">
          {[false, true].map((isCopy) => (
            <ul className="skill-list" key={String(isCopy)} aria-hidden={isCopy || undefined}>
              {skills.map(([name, icon]) => (
                <li key={name}>
                  <span className="skill-icon-frame">
                    <img className="skill-icon" src={`${import.meta.env.BASE_URL}skills/${icon}`}
                      alt="" width="76" height="76" draggable={false} />
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
