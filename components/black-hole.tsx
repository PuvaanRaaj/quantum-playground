"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { spaceCanvas } from "./space-canvas";

const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time, elevation;
uniform sampler2D sky;
out vec4 color;
const float PI=3.14159265;

float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}

// Orbital phase advances faster at small radii. A periodic coordinate
// keeps the hot filaments continuous across the azimuth seam.
vec3 emission(float r, float azimuth, float x){
  float phase=azimuth-time*pow(6./r,1.5);
  vec2 p=vec2(4.*cos(phase)+r*1.2,4.*sin(phase)+r*3.);
  float gas=.48*noise(p)+.26*noise(p*2.4)+.18*noise(p*5.5)+.08*noise(p*13.);
  float heat=pow(6./r,1.25);
  float shift=sqrt(1.-3./r)/(1.+x*cos(elevation)/pow(r,1.5));
  float flux=pow(shift,2.4)*heat*(.24+4.*gas*gas)*smoothstep(6.,6.8,r)*(1.-smoothstep(17.,36.,r));
  return vec3(1.,.27+.47*heat,.085+.38*heat)*flux*2.1;
}

void main(){
  vec2 p=(gl_FragCoord.xy-.5*size)*27./min(size.y,size.x*.69);
  p=mat2(.995,.1,-.1,.995)*p;
  float b=max(.001,length(p));
  vec2 d=p/b;
  float s=sin(elevation), c=cos(elevation);
  // Each photon travels in a plane through the center. Step in polar
  // angle to successive disk crossings. In units G=M=c=1 the
  // Schwarzschild null orbit satisfies u'' = 3u² - u, u = 1/r.
  float arc=atan(s,-d.y*c);
  float phi=arc;
  float u=0., v=1./b;
  vec3 light=vec3(0.);
  float trans=1.;
  for(int layer=0;layer<3;layer++){
    float stepSize=arc/26.;
    float a=phi-arc;
    for(int i=0;i<26;i++){
      v+=.5*stepSize*u*(3.*u-1.);
      u+=stepSize*v;
      v+=.5*stepSize*u*(3.*u-1.);
      a+=stepSize;
      if(u<=0. || u>=.5) break;
    }
    if(u>=.5)break;
    if(u<=0.){
      a-=u/v;
      vec2 uv=vec2(.42,.43)+p*.005+d*.16*sin(a);
      vec2 cell=uv*440.;
      float star=pow(hash(floor(cell)),22.)*exp(-24.*dot(fract(cell)-.5,fract(cell)-.5));
      light+=trans*(textureLod(sky,uv,0.).rgb*vec3(.18,.23,.38)+vec3(.004,.009,.024)+star*.8);
      break;
    }
    float r=1./u;
    if(r>6. && r<36.){
      float az=atan(c*cos(phi)-s*d.y*sin(phi),d.x*sin(phi));
      light+=trans*emission(r,az,p.x);
      trans*=1.-.88*smoothstep(6.,7.,r)*(1.-smoothstep(12.,36.,r));
    }
    arc=PI;
    phi+=arc;
  }
  float edge=abs(b-sqrt(27.));
  light+=vec3(1.,.58,.24)*(.65*exp(-edge*31.)+.08*exp(-edge*2.))*trans;
  light+=vec3(.18,.063,.016)*exp(-abs(p.y)*.32)*smoothstep(4.,8.,b);
  color=vec4(1.-exp(-light),1.);
}`;

export default function BlackHole({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [diagram, setDiagram] = useState(false);
  const [failed, setFailed] = useState(false);
  const [angle, setAngle] = useState(6);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const show = !(failed || diagram);
  const redraw = useRef(() => {});
  const degrees = useRef(6);
  const elapsed = useRef(0);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!show) return;
    const el = canvas.current!;
    const scene = spaceCanvas(
      el,
      fragment,
      { sky: "/milky-way.jpg" },
      () => redraw.current(),
      () => setFailed(true),
    );
    if (!scene) {
      const frame = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(frame);
    }
    const { gl, uniform } = scene;
    const time = uniform("time"),
      elevation = uniform("elevation");
    redraw.current = () => {
      scene.resize();
      gl.uniform1f(time, elapsed.current);
      gl.uniform1f(elevation, (degrees.current * Math.PI) / 180);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let frame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(redraw.current);
    });
    resize.observe(el);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      scene.dispose();
    };
  }, [show]);
  useEffect(() => {
    if (!show || paused || reduced) return;
    let last = 0,
      frame = 0;
    function tick(now: number) {
      if (last) elapsed.current += Math.min(0.08, (now - last) / 1000);
      last = now;
      redraw.current();
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(canvas.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [show, paused, reduced]);
  return (
    <section className="black-hole" aria-label="Black hole visualization">
      {failed ? (
        <p>WebGL view unavailable. Showing the diagram.</p>
      ) : (
        <div className="lens-switch" role="group" aria-label="Black hole view">
          <button aria-pressed={show} onClick={() => setDiagram(false)}>
            Cinematic
          </button>
          <button aria-pressed={diagram} onClick={() => setDiagram(true)}>
            Diagram
          </button>
        </div>
      )}
      {show ? (
        <>
          <canvas
            ref={canvas}
            aria-label="Light from an orbiting disk curves above and below a black hole’s shadow."
          />
          <div className="disk-controls">
            <button
              aria-label={paused || reduced ? "Play" : "Pause"}
              onClick={() => {
                setPaused(!(paused || reduced));
                setReduced(false);
              }}
            >
              {paused || reduced ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <label>
              View above disk
              <input
                type="range"
                min={2}
                max={90}
                value={angle}
                onChange={(e) => {
                  degrees.current = e.target.valueAsNumber;
                  setAngle(degrees.current);
                  redraw.current();
                }}
              />
              <output>{angle}°</output>
            </label>
          </div>
          <p>
            Lower the viewing angle to see light from the far side of the disk
            bend over the shadow. Gas moving toward you appears brighter.
          </p>
          <small>
            Simulation of a nonrotating black hole with illustrative gas colors.
            Star map from{" "}
            <a href="https://svs.gsfc.nasa.gov/4851/">
              NASA’s Scientific Visualization Studio
            </a>
            .
          </small>
        </>
      ) : (
        children
      )}
    </section>
  );
}
