import { spaceCanvas } from "./space-canvas";

const fragment = `#version 300 es
precision highp float;
uniform sampler2D sky, galaxy;
uniform vec2 size, rotation;
uniform float radius, zoom, time;
out vec4 color;
const float pi = 3.14159265;

mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Additional pinpoints stay fixed to the celestial sphere as the view turns.
float stars(vec2 uv, float density) {
  vec2 p = uv * vec2(2.,1.) * density;
  vec2 cell = floor(p);
  float h = hash(cell);
  vec2 offset = fract(p) - .15 - .7 * vec2(hash(cell+4.), hash(cell+7.));
  float d = dot(offset,offset);
  return pow(h, 9.) * (exp(-d * 220.) + .16 * exp(-d * 22.));
}

vec3 trace(vec2 p) {
  float r = length(p);
  float b = max(.00001,r/radius);
  bool through = b < 1.;
  // Elliptic integral K via the arithmetic-geometric mean. The bend
  // diverges near the critical ray. Cap it at the pixel scale.
  float k = min(.99995,min(b,1./b));
  float a = 1., g = sqrt(1.-k*k);
  for(int i=0;i<5;i++){
    float next = .5*(a+g);
    g = sqrt(a*g);
    a = next;
  }
  float angle = through ? b*pi/a : atan(r) - (pi/a-pi);
  vec3 ray = vec3(p/max(r,.00001)*sin(angle),cos(angle));
  ray.xy = turn(-.28) * ray.xy;
  ray.yz = turn(rotation.y + .06*sin(time*.16)) * ray.yz;
  ray.xz = turn(rotation.x + .14*sin(time*.12)) * ray.xz;
  vec2 uv = vec2(.5+atan(ray.x,ray.z)/(2.*pi), .5-asin(clamp(ray.y,-1.,1.))/pi);
  vec3 dust = textureLod(sky,uv,0.).rgb;
  vec3 light = dust*vec3(.76,.93,1.24) + vec3(.006,.013,.034);
  if(through){
    // Project the Hubble field onto a patch of the far sky.
    vec2 q = turn(.71)*ray.xy / max(.01,1.+ray.z);
    vec2 st = q * vec2(.39,-.58) + .5;
    float edge = max(abs(st.x-.5),abs(st.y-.5));
    vec3 m81 = textureLod(galaxy,st,1.5).rgb;
    light = light*.26 + m81*vec3(1.38,1.14,1.05)*(1.-smoothstep(.34,.5,edge));
  }
  light += (stars(uv,138.) + .65*stars(uv,325.))*vec3(.88,.92,1.);
  // Artistic bloom highlights the outline and bright arcs.
  float delta = abs(b-1.);
  vec3 glow = mix(vec3(.28,.61,1.),vec3(1.,.67,.32),smoothstep(-.5,.5,p.x));
  light += glow*(.75*exp(-delta*120.)+.16*exp(-delta*13.));
  return light;
}
void main(){
  vec2 p = (2.*gl_FragCoord.xy-size)/min(size.x,size.y)/zoom;
  vec3 c = trace(p);
  if(abs(length(p)-radius)<.12*radius){
    vec2 dx=vec2(.65,0.)/min(size.x,size.y)/zoom;
    c=(c+trace(p+dx)+trace(p-dx)+trace(p+dx.yx)+trace(p-dx.yx))*.2;
  }
  color = vec4(c,1.);
}`;

export function wormhole(
  canvas: HTMLCanvasElement,
  redraw: () => void,
  fallback: () => void,
) {
  const scene = spaceCanvas(
    canvas,
    fragment,
    { sky: "/milky-way.jpg", galaxy: "/m81.jpg" },
    redraw,
    fallback,
  );
  if (!scene) return null;
  const { gl, uniform } = scene;
  const rotation = uniform("rotation"),
    radius = uniform("radius"),
    zoom = uniform("zoom"),
    time = uniform("time");
  return {
    dispose: scene.dispose,
    draw(t: number, v: number, yaw: number, pitch: number, z: number) {
      scene.resize();
      gl.uniform2f(rotation, yaw - 0.24, pitch - 0.28);
      gl.uniform1f(time, t);
      gl.uniform1f(radius, 2.65 * v);
      gl.uniform1f(zoom, z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
