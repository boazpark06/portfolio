// Map the click through the displayed element, including its current follow and recoil transforms.
export function imagePoint(element, event) {
  const rect = element.getBoundingClientRect();
  let width = rect.width, height = rect.height;
  if (element instanceof HTMLImageElement) {
    if (!element.naturalWidth || !element.naturalHeight) return null;
    const fit = Math.min(width / element.naturalWidth, height / element.naturalHeight);
    width = element.naturalWidth * fit;
    height = element.naturalHeight * fit;
  }
  if (!width || !height) return null;
  const x = (event.clientX - rect.left - (rect.width - width) / 2) / width;
  const y = (event.clientY - rect.top - (rect.height - height) / 2) / height;
  return x >= 0 && x < 1 && y >= 0 && y < 1 ? { x, y } : null;
}

export function previewHit(element, { x, y }) {
  if (!element.complete || !element.naturalWidth) return false;
  const sample = document.createElement("canvas");
  sample.width = sample.height = 128;
  const ctx = sample.getContext("2d");
  ctx.drawImage(element, 0, 0, 128, 128);
  return ctx.getImageData(Math.floor(x * 128), Math.floor(y * 128), 1, 1).data[3] > 80;
}

export function createFigureImpact(surface, layer) {
  let recoil;
  function clear() {
    recoil?.cancel();
    layer.replaceChildren();
  }
  function strike(x, y, point) {
    const previous = getComputedStyle(surface).transform;
    recoil?.cancel();
    const dx = (0.5 - point.x) * 29;
    const dy = (0.5 - point.y) * 21 + 3;
    recoil = surface.animate([
      { transform: previous, easing: "cubic-bezier(.15,.7,.25,1)" },
      { offset: .2, transform: `translate(${dx}px, ${dy}px) scale(.935)`, easing: "cubic-bezier(.22,.7,.3,1)" },
      { offset: .65, transform: `translate(${-dx * .16}px, ${-dy * .16}px) scale(1.01)`, easing: "ease-out" },
      { transform: "none" },
    ], { duration: 430 });

    const burst = document.createElement("div");
    burst.className = "figure-burst";
    burst.style.left = x + "px";
    burst.style.top = y + "px";
    if (layer.childElementCount >= 4) layer.firstElementChild.remove();
    layer.append(burst);
    const sparkCount = 15;
    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement("i");
      const angle = Math.PI * 2 * (i + Math.random() * .65) / sparkCount;
      const radius = 16 + Math.random() * 29;
      const sx = Math.cos(angle) * radius, sy = Math.sin(angle) * radius;
      burst.append(spark);
      spark.animate([
        { transform: "translate(-50%, -50%) scale(.55)", opacity: .95 },
        { offset: .5, transform: `translate(${sx * .76}px, ${sy * .76}px) scale(1)`, opacity: .85 },
        { transform: `translate(${sx}px, ${sy + 5}px) scale(.25)`, opacity: 0 },
      ], { duration: 320 + Math.random() * 180, fill: "both", easing: "ease-out" });
    }
    burst.animate([{ opacity: 1, offset: .72 }, { opacity: 0 }], 510).onfinish = () => burst.remove();
  }
  return { strike, clear };
}
