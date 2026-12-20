"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Box,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { demos } from "../content/spatial";
import { probability } from "../lib/spatial";
import { renderer } from "./spatial-renderer";

import { wormhole } from "./wormhole";

type Demo = (typeof demos)[number];
const controls = {
  wormhole: ["Throat radius", 0.1, 0.55, 0.01, 0.26, 0.28],
  strings: ["Vibration mode", 1, 6, 1, 2, 0.3],
  orbits: ["Eccentricity", 0, 0.8, 0.01, 0.55, 0.86],
  mobius: ["Half twists", 0, 3, 1, 1, 0.58],
  quantum: ["Orientation", 0, 180, 5, 0, 0.05],
  gates: ["Gate angle", 0, 360, 5, 120, 0.19],
} as const;

export function SpatialLab({
  demo,
  select,
}: {
  demo: Demo;
  select: (demo: Demo) => void;
}) {
  return (
    <section className="spatial" id="models" aria-label="Interactive 3D models">
      <nav aria-label="Choose a 3D model">
        {demos.map((item) => (
          <button
            key={item.id}
            aria-pressed={item === demo}
            onClick={() => select(item)}
          >
            {item.title}
          </button>
        ))}
      </nav>
      <Experiment key={demo.id} demo={demo} />
    </section>
  );
}

export function Experiment({
  demo,
  embedded,
}: {
  demo: Demo;
  embedded?: boolean;
}) {
  const { id } = demo;
  const [diagram, setDiagram] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const cinematic = id === "wormhole" && !diagram && !unavailable;
  const [label, min, max, step, start, tilt] = controls[id];
  const [value, setValue] = useState<number>(start);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const camera = useRef({ yaw: 0.24, pitch: Number(tilt), zoom: 1, time: 0 });
  const draw = useRef(() => {});
  const parameter = useRef<number>(start);
  useEffect(() => {
    const el = canvas.current!;
    const lens = cinematic
      ? wormhole(
          el,
          () => draw.current(),
          () => setUnavailable(true),
        )
      : null;
    if (cinematic && !lens) {
      requestAnimationFrame(() => setUnavailable(true));
      return;
    }
    const render = lens?.draw ?? renderer(el, id);
    draw.current = () => {
      const { time, yaw, pitch, zoom } = camera.current;
      render(
        time,
        parameter.current,
        yaw + (id === "quantum" ? time * 0.32 : 0),
        pitch,
        zoom,
      );
    };
    let pending = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(draw.current);
    });
    resize.observe(el);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const init = () => setPlaying(!motion.matches);
    init();
    motion.addEventListener("change", init);
    return () => {
      lens?.dispose();
      resize.disconnect();
      cancelAnimationFrame(pending);
      motion.removeEventListener("change", init);
    };
  }, [id, cinematic]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      last = 0;
    function tick(now: number) {
      if (last) camera.current.time += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw.current();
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
  }, [playing, cinematic]);

  function rotate(dx: number, dy: number) {
    camera.current.yaw += dx;
    camera.current.pitch += dy;
    draw.current();
  }
  function zoom(factor: number) {
    camera.current.zoom = Math.min(
      2,
      Math.max(0.55, camera.current.zoom * factor),
    );
    draw.current();
  }
  function adjust(n: number) {
    parameter.current = n;
    setValue(n);
    draw.current();
  }
  return (
    <div className="experiment">
      <div className="model-copy">
        <div className="model-tag">
          <Box size={16} /> 3D LAB · {demo.subject}
        </div>
        <h2>{demo.title}</h2>
        <p>
          {cinematic
            ? "What might a wormhole look like? Light from a different region of space could reach you through its mouth. Here you see the spiral galaxy M81 inside the circle. Outside, the Milky Way appears to bend as its light passes near the throat."
            : demo.intro}
        </p>
        <p>
          <strong>Try it</strong>{" "}
          {cinematic
            ? "Widen the throat and follow a bright star near the rim. Switch to the diagram to see the shape of the bridge. This illustration takes artistic liberties with scale and glow. Wormholes remain hypothetical."
            : demo.tryIt}
        </p>
        <div>
          {!embedded && (
            <a href={"?topic=" + demo.lesson}>
              Related lesson <ArrowUpRight size={15} />
            </a>
          )}
          <a href={demo.url} target="_blank" rel="noreferrer">
            {demo.source} <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
      <div
        className={
          id === "wormhole" ? "model-stage wormhole-stage" : "model-stage"
        }
      >
        {id === "wormhole" &&
          (unavailable ? (
            <small className="lens-message">
              Cinematic view unavailable. Showing the diagram.
            </small>
          ) : (
            <div
              className="lens-switch"
              role="group"
              aria-label="Wormhole view"
            >
              <button
                aria-pressed={cinematic}
                onClick={() => setDiagram(false)}
              >
                Cinematic
              </button>
              <button aria-pressed={diagram} onClick={() => setDiagram(true)}>
                Diagram
              </button>
            </div>
          ))}
        <canvas
          key={cinematic ? "lens" : "diagram"}
          className={cinematic ? "lens-canvas" : undefined}
          ref={canvas}
          tabIndex={0}
          aria-label={demo.title + ". Drag or use arrow keys to rotate."}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              rotate(-e.movementX * 0.012, e.movementY * 0.012);
          }}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              rotate(
                e.key === "ArrowLeft"
                  ? -0.14
                  : e.key === "ArrowRight"
                    ? 0.14
                    : 0,
                e.key === "ArrowUp" ? -0.14 : e.key === "ArrowDown" ? 0.14 : 0,
              );
            }
          }}
        />
        <div className="model-tools">
          <button
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button aria-label="Zoom in" onClick={() => zoom(1.15)}>
            <ZoomIn />
          </button>
          <button aria-label="Zoom out" onClick={() => zoom(1 / 1.15)}>
            <ZoomOut />
          </button>
          <button
            aria-label="Reset model"
            onClick={() => {
              camera.current = { yaw: 0.24, pitch: tilt, zoom: 1, time: 0 };
              adjust(start);
            }}
          >
            <RotateCcw />
          </button>
          <span>Drag to rotate</span>
        </div>
        <label>
          {label}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => adjust(e.target.valueAsNumber)}
          />
          <output>
            {value}
            {id === "quantum" || id === "gates" ? "°" : ""}
            {id === "gates"
              ? " · P(1) " + (100 * probability(value)).toFixed(1) + "%"
              : ""}
          </output>
        </label>
        {cinematic && (
          <small className="lens-message">
            Images ·{" "}
            <a href="https://svs.gsfc.nasa.gov/4851/">
              NASA’s Scientific Visualization Studio
            </a>{" "}
            ·{" "}
            <a href="https://science.nasa.gov/image-detail/m81-print/">
              NASA, ESA and the Hubble Heritage Team (STScI/AURA)
            </a>
          </small>
        )}
      </div>
    </div>
  );
}
