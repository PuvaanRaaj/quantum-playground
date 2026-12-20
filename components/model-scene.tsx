"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Exploration } from "../content/types";
import { evaluate } from "../lib/expression";
import styles from "./model-scene.module.css";

const format = (value: number) =>
  value !== 0 && (Math.abs(value) < 0.001 || Math.abs(value) >= 1e6)
    ? value.toExponential(2)
    : Number(value.toPrecision(5)).toString();

export default function ModelScene({ model }: { model: Exploration }) {
  const panel = useRef<HTMLElement>(null);
  const [input, ...fixed] = model.inputs;
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const output = model.outputs[selected];
  const steps = Math.ceil((input.max - input.min) / input.step - 1e-9);
  const initial = Math.round((input.initial - input.min) / input.step);
  const [tick, setTick] = useState(initial);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(panel.current!);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const stride = Math.ceil(steps / 240);
    const timer = window.setInterval(
      () => {
        setTick((current) =>
          current >= steps ? 0 : Math.min(current + stride, steps),
        );
      },
      Math.max(40, (9000 * stride) / steps),
    );
    return () => clearInterval(timer);
  }, [playing, visible, steps]);

  const plot = useMemo(() => {
    const values = Object.fromEntries(
      model.inputs.map((p) => [p.key, p.initial]),
    );
    const sample = (index: number) => {
      const x = index === steps ? input.max : input.min + index * input.step;
      const y = evaluate(output.expression, { ...values, [input.key]: x });
      return { x, y };
    };
    const count = Math.min(steps, 400);
    const points = Array.from({ length: count + 1 }, (_, i) =>
      sample(Math.round((i * steps) / count)),
    );
    const ys = points.map((point) => point.y);
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    const margin = min === max ? Math.abs(max) * 0.1 || 1 : 0;
    const sx = (x: number) => (100 * (x - input.min)) / (input.max - input.min);
    const sy = (y: number) =>
      (100 * (max + margin - y)) / (max - min + margin * 2);
    const path = points.map(({ x, y }) => [sx(x), sy(y)].join(",")).join(" ");
    return { sample, sx, sy, path, points, min, max, margin };
  }, [input, model, output, steps]);

  const { x, y } = plot.sample(tick);
  const left = plot.sx(x) + "%";
  const top = plot.sy(y) + "%";
  const discrete = Number.isInteger(input.step);
  return (
    <section className={styles.scene} ref={panel} aria-label={model.title}>
      <header>
        <div>
          <strong>{output.label}</strong>
          <b>
            {format(y)} {output.unit}
          </b>
        </div>
        {model.outputs.length > 1 && (
          <select
            aria-label="Quantity to plot"
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            {model.outputs.map((item, i) => (
              <option key={item.label} value={i}>
                {item.label}
              </option>
            ))}
          </select>
        )}
      </header>
      <div
        className={styles.chart}
        role="img"
        aria-label={
          output.label +
          " versus " +
          input.label +
          (plot.margin ? " (constant)" : "")
        }
      >
        <span className={styles.high}>{format(plot.max + plot.margin)}</span>
        <span className={styles.low}>{format(plot.min - plot.margin)}</span>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 25H100 M0 50H100 M0 75H100 M25 0V100 M50 0V100 M75 0V100"
            stroke="#ffffff1a"
            vectorEffect="non-scaling-stroke"
          />
          {plot.min < 0 && plot.max > 0 && (
            <line
              x2="100"
              y1={plot.sy(0)}
              y2={plot.sy(0)}
              stroke="#ffffff80"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {!discrete && (
            <>
              <polygon
                points={"0,100 " + plot.path + " 100,100"}
                fill="#5fdfff17"
              />
              <polyline
                points={plot.path}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
        </svg>
        {discrete && (
          <svg aria-hidden="true">
            {plot.points.map((point) => (
              <circle
                key={point.x}
                cx={plot.sx(point.x) + "%"}
                cy={plot.sy(point.y) + "%"}
                r={steps > 100 ? 1.4 : 3}
                fill="currentColor"
              />
            ))}
          </svg>
        )}
        <i style={{ left }} />
        <em style={{ left, top }} />
        <span className={styles.start}>{format(input.min)}</span>
        <span className={styles.end}>{format(input.max)}</span>
      </div>
      <div className={styles.controls}>
        <button
          aria-label={playing ? "Pause graph" : "Play graph"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <label>
          {input.label}
          <input
            aria-label={"Explore " + input.label}
            type="range"
            min={0}
            max={steps}
            value={tick}
            aria-valuetext={format(x) + " " + input.unit}
            onChange={(e) => {
              setPlaying(false);
              setTick(e.target.valueAsNumber);
            }}
          />
          <span>
            {format(x)} {input.unit}
          </span>
        </label>
      </div>
      {fixed.length > 0 && (
        <small>
          Held fixed ·{" "}
          {fixed
            .map((p) => p.label + " = " + format(p.initial) + " " + p.unit)
            .join(" · ")}
        </small>
      )}
    </section>
  );
}
