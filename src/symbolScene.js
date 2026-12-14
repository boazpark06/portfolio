import { Camera, Geometry, Mesh, Program, Renderer, Transform } from "ogl";

const symbolVertex = `#version 300 es
in vec3 position, normal;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
out vec3 surfaceNormal;
void main() {
  surfaceNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1);
}`;

const symbolFragment = `#version 300 es
precision highp float;
uniform vec3 pigment;
in vec3 surfaceNormal;
out vec4 color;
void main() {
  vec3 n = normalize(surfaceNormal);
  float diffuse = max(dot(n, normalize(vec3(-.45, .75, .9))), 0.);
  float highlight = pow(max(dot(n, normalize(vec3(-.25, .5, 1.))), 0.), 28.);
  color = vec4(pigment * (.38 + .68 * diffuse) + .35 * highlight, 1.);
}`;

export function createSymbolScene(canvas) {
  const attributes = { alpha: true, antialias: true, premultipliedAlpha: true };
  const gl = canvas.getContext("webgl2", attributes);
  if (!gl) return null;
  const renderer = new Renderer({ canvas, ...attributes, dpr: Math.min(devicePixelRatio, 2) });
  const camera = new Camera(gl);
  camera.position.z = 540;
  const symbol = new Transform();
  const hitPixel = new Uint8Array(4);
  function clearSymbol() {
    for (const mesh of [...symbol.children]) {
      mesh.geometry.remove();
      mesh.program.remove();
      mesh.setParent(null);
    }
  }

  return {
    hitAt({ x, y }) {
      const col = Math.floor(x * gl.drawingBufferWidth);
      const row = gl.drawingBufferHeight - 1 - Math.floor(y * gl.drawingBufferHeight);
      gl.readPixels(col, row, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, hitPixel);
      return hitPixel[3] > 80;
    },
    setSymbol(parts) {
      clearSymbol();
      for (const { geometry: source, color } of parts) {
        const attributes = {
          position: { size: 3, data: source.attributes.position.array },
          normal: { size: 3, data: source.attributes.normal.array },
        };
        if (source.index) attributes.index = { data: source.index.array };
        const geometry = new Geometry(gl, attributes);
        const program = new Program(gl, {
          vertex: symbolVertex, fragment: symbolFragment, uniforms: { pigment: { value: color } },
        });
        new Mesh(gl, { geometry, program }).setParent(symbol);
      }
    },
    drawSymbol(time, tiltX, tiltY) {
      symbol.rotation.set(.19 + .09 * Math.sin(time * .44) + tiltY * .16,
        -.25 + .25 * Math.sin(time * .4) + tiltX * .3, -.035 * Math.cos(time * .53));
      symbol.position.y = 3 * Math.sin(time * .85);
      renderer.render({ scene: symbol, camera });
    },
    resize(width, height) {
      renderer.setSize(width, height);
      const aspect = width / height;
      const worldHeight = Math.max(250, 410 / aspect);
      camera.perspective({ aspect, fov: 2 * Math.atan(worldHeight / (2 * camera.position.z)) * 180 / Math.PI, far: 1000 });
    },
    dispose: clearSymbol,
  };
}
