import { ExtrudeGeometry, LatheGeometry, Vector2 } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

const models = new Map();

function database() {
  // Revolve each tier with a rounded lip and leave a narrow groove between tiers.
  const profile = [[0, -21], [57, -21], [61, -20], [64, -17], [65, -13],
    [65, 14], [64, 18], [61, 21], [57, 22], [0, 22]];
  return [-44, 0, 44].map((height, i) => {
    const geometry = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y + height)), 96);
    return { geometry, color: i === 2 ? [0.37, 0.73, 0.83] : [0.18, 0.55, 0.68] };
  });
}

const layers = {
  python: [
    { color: [0.23, 0.52, 0.76] },
    { color: [1, 0.8, 0.24] },
  ],
  java: [
    { color: [0.12, 0.54, 0.81] }, { color: [0.95, 0.29, 0.22] },
    { color: [0.12, 0.54, 0.81] }, { color: [0.95, 0.29, 0.22] },
    { color: [0.12, 0.54, 0.81] },
  ],
  cplusplus: [
    { color: [0.12, 0.42, 0.68] },
    { color: [0.1, 0.33, 0.59] },
    { color: [0.42, 0.65, 0.88] },
    { color: [0.95, 0.98, 1], raised: true },
  ],
  github: [{ color: [0.65, 0.7, 0.78] }],
  vscode: [
    { color: [0.06, 0.40, 0.66], lift: 0 },
    { color: [0.05, 0.54, 0.83], lift: 1.2 },
    { color: [0.17, 0.66, 0.96], lift: 2.4 },
  ],
};

async function buildModel(figure) {
  if (figure === "sql") return database();
  const response = await fetch(import.meta.env.BASE_URL + "skills/" + figure + ".svg");
  if (!response.ok) throw new Error("Unable to load the symbol artwork");
  let svg = await response.text();
  if (figure === "vscode") {
    // Extrude the three colored folds. The source also contains a mask and a lighting overlay.
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const folds = [...doc.querySelectorAll('g[mask] path[fill^="#"]')];
    doc.documentElement.replaceChildren(...folds);
    svg = new XMLSerializer().serializeToString(doc);
  }
  const { paths } = new SVGLoader().parse(svg);
  return layers[figure].map(({ color, raised, lift = 0 }, i) => {
    const depth = raised ? 3 : figure === "java" ? 5 : 12;
    const geometry = new ExtrudeGeometry(paths[i].toShapes(), {
      depth,
      bevelEnabled: figure !== "cplusplus" || raised,
      bevelSegments: 3,
      bevelSize: raised || figure === "java" ? 0.3 : 1,
      bevelThickness: raised ? 0.5 : 1.5,
      curveSegments: 12,
    });
    // SVG coordinates increase downwards. Rotate the symmetric extrusion to face the camera.
    geometry.translate(-64, -64, raised ? -10 : -depth / 2 - lift);
    geometry.rotateX(Math.PI);
    geometry.scale(1.45, 1.45, 1.45);
    return { geometry, color };
  });
}

export function loadSymbol(figure) {
  if (!models.has(figure)) {
    models.set(figure, buildModel(figure).catch(error => {
      models.delete(figure);
      throw error;
    }));
  }
  return models.get(figure);
}
