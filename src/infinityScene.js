import { Camera, Geometry, Mesh, Plane, Program, Renderer, Transform } from "ogl";

// Both the tube and its sparks sample the same closed cubic spline.
const spineShader = `
uniform vec3 controls[48];
const float TAU = 6.2831853;
vec3 spine(float phase) {
  float u = fract(phase) * 48.0;
  int i = int(u);
  float t = fract(u);
  vec3 a = controls[(i + 47) % 48], b = controls[i];
  vec3 c = controls[(i + 1) % 48], d = controls[(i + 2) % 48];
  return b + 0.5 * t * ((c-a) + t * ((2.0*a-5.0*b+4.0*c-d) + t * (3.0*b-a-3.0*c+d)));
}
`;

const tubeVertex = `#version 300 es
in vec2 uv;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
uniform float time;
out vec3 surfaceNormal;
out vec2 surfaceUV;
${spineShader}
void main() {
  vec3 tangent = normalize(spine(uv.x + .0005) - spine(uv.x - .0005));
  vec3 side = normalize(cross(tangent, vec3(0,0,1)));
  vec3 radial = side * cos(TAU*uv.y) + cross(tangent,side) * sin(TAU*uv.y);
  float radius = 10.8 + 1.1 * sin(2.0*TAU*uv.x - time);
  vec3 position = spine(uv.x) + radial * radius;
  surfaceNormal = normalMatrix * radial;
  surfaceUV = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1);
}`;

const tubeFragment = `#version 300 es
precision highp float;
in vec3 surfaceNormal;
in vec2 surfaceUV;
uniform float time, lightTheme;
out vec4 color;
void main() {
  vec3 n = normalize(surfaceNormal);
  float diffuse = max(dot(n, normalize(vec3(-.45,.65,.85))),0.0);
  float gloss = pow(max(dot(n,normalize(vec3(-.15,.52,1))),0.0),22.0);
  float rim = pow(1.0-abs(n.z),2.0);
  float shell = mix(.19,.105,lightTheme) + .46*diffuse + .23*gloss + .12*rim;
  float behind = fract((time*.2 + .12 - surfaceUV.x)*2.0 + .5) - .5;
  float trail = exp(-abs(behind)*(behind > 0.0 ? 18.0 : 95.0));
  float core = exp(-pow(behind/.016,2.0));
  vec3 lit = mix(vec3(shell),vec3(.09,.68,1),trail*.95);
  color = vec4(mix(lit,vec3(.91,1,1),core),1);
}`;

const sparkVertex = `#version 300 es
in vec3 seed;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform float time, pixelRatio;
out float alpha;
${spineShader}
void main() {
  float life = .8 + seed.y * .65;
  float age = fract(time/life + seed.x);
  float phase = time*.2 + .12 + step(.5,seed.z)*.5 - age*life*.16;
  vec3 tangent = normalize(spine(phase+.001)-spine(phase-.001));
  vec3 side = normalize(cross(tangent,vec3(0,0,1)));
  float angle = TAU*(seed.z*3.0 + age*.14);
  vec3 outward = side*cos(angle) + cross(tangent,side)*sin(angle);
  vec3 position = spine(phase) + outward * (12.0 + age*(16.0+24.0*seed.y));
  position.y += age*age*10.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1);
  gl_PointSize = pixelRatio * (4.2 + 5.2*seed.y) * (1.0-.28*age);
  alpha = smoothstep(0.0,.12,age) * (1.0-smoothstep(.35,1.0,age));
}`;

const sparkFragment = `#version 300 es
precision mediump float;
in float alpha;
uniform float lightTheme;
out vec4 color;
void main() {
  float r = length(gl_PointCoord-.5)*2.0;
  float glow = (1.0 - smoothstep(.18, .96, r)) * alpha;
  vec3 tint = mix(vec3(.23,.77,1),vec3(.03,.42,.69),lightTheme);
  color = vec4(mix(tint,vec3(1), (1.0-lightTheme)*exp(-10.0*r*r)) * glow, glow);
}`;

export function createInfinityScene(canvas) {
  const attributes = { alpha: true, antialias: true, premultipliedAlpha: true };
  const gl = canvas.getContext("webgl2", attributes);
  if (!gl) return null;
  const renderer = new Renderer({ canvas, ...attributes, dpr: Math.min(devicePixelRatio, 2) });
  const camera = new Camera(gl);
  camera.position.z = 540;
  const scene = new Transform();
  const controls = Array(48 * 3).fill(0);
  const uniforms = {
    controls: { value: controls }, time: { value: 0 },
    lightTheme: { value: 0 }, pixelRatio: { value: renderer.dpr },
  };
  const material = new Program(gl, { vertex: tubeVertex, fragment: tubeFragment, uniforms, cullFace: null });
  const glow = new Program(gl, { vertex: sparkVertex, fragment: sparkFragment, uniforms, transparent: true, depthWrite: false });
  if (![material, glow].every(p => gl.getProgramParameter(p.program, gl.LINK_STATUS))) {
    material.remove();
    glow.remove();
    return null;
  }
  const tube = new Plane(gl, { widthSegments: 240, heightSegments: 32 });
  const seeds = Float32Array.from({ length: 48 * 3 }, (_, i) => ((i * 137 + i * i * 19 + 11) % 509) / 509);
  const dust = new Geometry(gl, { seed: { size: 3, data: seeds } });
  new Mesh(gl, { geometry: tube, program: material, frustumCulled: false }).setParent(scene);
  new Mesh(gl, { geometry: dust, program: glow, mode: gl.POINTS, frustumCulled: false }).setParent(scene);

  return {
    resize(width, height) {
      renderer.setSize(width, height);
      const aspect = width / height;
      const worldHeight = Math.max(250, 410 / aspect);
      camera.perspective({ aspect, fov: 2 * Math.atan(worldHeight / (2 * camera.position.z)) * 180 / Math.PI, far: 1000 });
    },
    draw(points, time, tiltX, tiltY, lightTheme) {
      points.forEach((p, i) => {
        controls[3*i] = p.x;
        controls[3*i+1] = -p.y;
        controls[3*i+2] = 20*Math.cos(i*Math.PI/24) + 3*Math.sin(i*Math.PI/12 + time*.6);
      });
      uniforms.time.value = time;
      uniforms.lightTheme.value = Number(lightTheme);
      scene.rotation.set(.11*Math.sin(time*.42) + tiltY*.12, .13*Math.sin(time*.36) + tiltX*.19, -.035*Math.sin(time*.55));
      renderer.render({ scene, camera });
    },
    dispose() {
      tube.remove();
      dust.remove();
      material.remove();
      glow.remove();
    },
  };
}
