"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { bayes, bellCorrelation, gaussianUncertainty } from "../lib/models";
import styles from "./concept-scene.module.css";

const cyan = "#67e8f9",
  gold = "#ffc47b",
  lilac = "#bdabff",
  axis = "#7185a6";
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const percent = (p: number) => (100 * p).toFixed(1) + "%";
const controls: Record<
  string,
  [string, number, number, number, number, string]
> = {
  interference: ["Relative phase", 0, 360, 1, 60, "°"],
  uncertainty: ["Position spread", 0.35, 1.4, 0.01, 0.55, ""],
  entanglement: ["Axis angle", 0, 180, 1, 60, "°"],
  schrodinger: ["Phase advance", 0, 360, 1, 30, "°"],
  pythagoras: ["Horizontal leg", 2, 6, 0.1, 3, ""],
  calculus: ["Point x", -1.8, 1.8, 0.01, 0.8, ""],
  euler: ["Angle θ", 0, 360, 1, 45, "°"],
  bayes: ["Crack rate", 1, 20, 1, 2, "%"],
};

function curve(x: number, width: number, y: (s: number) => number) {
  return Array.from({ length: 161 }, (_, i) =>
    [x + (width * i) / 160, y(i / 160)].join(","),
  ).join(" ");
}

function vector(x: number, y: number, dx: number, dy: number, color: string) {
  return (
    <g
      stroke={color}
      strokeWidth="3"
      transform={`translate(${x} ${y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
    >
      <path d={`M0 0H${Math.hypot(dx, dy)}m-10 -5l10 5-10 5`} fill="none" />
    </g>
  );
}

function illustration(
  visual: string,
  value: number,
): [ReactNode, string, string, string] {
  const t = radians(value),
    cos = Math.cos(t),
    sin = Math.sin(t);
  switch (visual) {
    case "interference": {
      const p = (1 + cos) / 2;
      return [
        <>
          <circle
            cx="113"
            cy="110"
            r="80"
            stroke={axis}
            strokeDasharray="4 4"
          />
          <path d="M20 110H206M113 17V203" stroke={axis} />
          {vector(113, 110, 80, 0, cyan)}
          {vector(113, 110, 80 * cos, -80 * sin, gold)}
          <text x="113" y="234">
            Path amplitudes
          </text>
          {[p, 1 - p].map((chance, i) => (
            <g key={i} transform={`translate(244 ${52 + i * 94})`}>
              <text textAnchor="start">D{i}</text>
              <text x="186" textAnchor="end">
                {percent(chance)}
              </text>
              <rect width="186" height="23" rx="4" y="12" fill="#263959" />
              <rect
                width={186 * chance}
                height="23"
                rx="4"
                y="12"
                fill={i ? gold : cyan}
              />
            </g>
          ))}
        </>,
        "Balanced interferometer",
        "P(0) = (1 + cos φ) / 2",
        "The arrows represent equal path amplitudes at detector 0. At 180° they cancel and every detection shifts to detector 1.",
      ];
    }
    case "uncertainty": {
      const { sigmaX, sigmaP } = gaussianUncertainty(value);
      return [
        <>
          {[sigmaX, sigmaP].map((spread, i) => {
            const points = curve(
              14,
              198,
              (s) =>
                190 -
                (54 * Math.exp(-0.5 * (((s - 0.5) * 8) / spread) ** 2)) /
                  spread,
            );
            const color = i ? gold : cyan;
            return (
              <g key={i} transform={`translate(${228 * i} 0)`}>
                <text x="113" y="25">
                  {i ? "Momentum" : "Position"}
                </text>
                <path d="M14 190H212" stroke={axis} />
                <polygon points={points} fill={color} fillOpacity=".16" />
                <polyline points={points} stroke={color} strokeWidth="3" />
                <path
                  d={`M${113 - spread * 24.75} 195v8m0 -4h${spread * 49.5}m0 -4v8`}
                  stroke={color}
                  strokeWidth="2"
                />
                <text x="113" y="228">
                  {i ? "Δp" : "Δx"} = {spread.toFixed(2)}
                </text>
              </g>
            );
          })}
        </>,
        "Minimum uncertainty",
        "Δx · Δp = ½",
        "Each curve shows a probability density. Narrow one and the other spreads out. The brackets span two standard deviations. Here ℏ = 1.",
      ];
    }
    case "entanglement": {
      const p = (1 + bellCorrelation(value)) / 2;
      return [
        <>
          {[0, t].map((a, i) => (
            <g key={i} transform={`translate(${115 + 222 * i} 110)`}>
              <circle r="84" stroke={axis} strokeDasharray="3 5" />
              <path d="M0 -86V86M-86 0H86" stroke={axis} />
              {vector(
                0,
                0,
                78 * Math.sin(a),
                -78 * Math.cos(a),
                i ? gold : cyan,
              )}
              <text y="119">
                {i ? "Bob" : "Alice"} · {i ? value : 0}°
              </text>
            </g>
          ))}
        </>,
        "Spin singlet · equal outcomes",
        percent(p),
        "The arrows are measurement axes. Parallel axes give opposite results, while reversed axes give equal results. Each observer still sees a random 50/50 split.",
      ];
    }
    case "schrodinger": {
      const wave = (s: number) => Math.sin(2 * Math.PI * s);
      return [
        <>
          <path
            d="M20 24V216H432V24M20 145H432"
            stroke={axis}
            strokeWidth="2"
          />
          <polygon
            points={curve(20, 412, (s) => 216 - 155 * wave(s) ** 2)}
            fill={cyan}
            fillOpacity=".17"
            stroke={cyan}
            strokeWidth="2"
          />
          <polyline
            points={curve(20, 412, (s) => 145 - 65 * cos * wave(s))}
            stroke={gold}
            strokeWidth="3"
          />
          <text x="110" y="25" style={{ fill: cyan }}>
            Density |ψ|²
          </text>
          <text x="335" y="25" style={{ fill: gold }}>
            Real part of ψ
          </text>
          <text x="20" y="239">
            0
          </text>
          <text x="226" y="239">
            L/2
          </text>
          <text x="432" y="239">
            L
          </text>
        </>,
        "Particle in a box",
        "n = 2 · E₂ = 4E₁",
        "The real part oscillates about the middle line. The density, drawn from the bottom on its own scale, stays fixed. The midpoint remains a node.",
      ];
    }
    case "pythagoras": {
      const a = value,
        b = 4,
        k = 224 / (2 * a + b);
      return [
        <g
          key="squares"
          transform={`translate(${226 - (a * k) / 2} ${12 + (a + b) * k})`}
        >
          <g transform={`scale(${k})`} strokeWidth={2 / k} fillOpacity=".2">
            <rect
              x={-b}
              y={-b}
              width={b}
              height={b}
              fill={gold}
              stroke={gold}
            />
            <rect width={a} height={a} fill={cyan} stroke={cyan} />
            <polygon
              points={`0,-4 ${a},0 ${a + b},${-a} 4,${-a - b}`}
              stroke={lilac}
              fill={lilac}
            />
            <path d="M0 -.56H.56V0" stroke="white" />
          </g>
          <text x={-2 * k} y={-2 * k + 5}>
            b²
          </text>
          <text x={(a * k) / 2} y={(a * k) / 2 + 5}>
            a²
          </text>
          <text x={((a + b) * k) / 2} y={(-(a + b) * k) / 2 + 5}>
            c²
          </text>
        </g>,
        "Squares on three sides",
        `${+(a * a).toFixed(2)} + 16 = ${+(a * a + 16).toFixed(2)}`,
        "The amber square has side length 4. Change the cyan square’s side and compare their combined area with the violet square on the hypotenuse.",
      ];
    }
    case "calculus": {
      const x = 226 + 100 * value,
        y = 208 - 45 * value ** 2;
      return [
        <>
          <path d="M16 208H436M226 10V235" stroke={axis} />
          <polyline
            points={curve(26, 400, (s) => 208 - 45 * (4 * s - 2) ** 2)}
            stroke={cyan}
            strokeWidth="3"
          />
          <path
            d={`M${x - 120} ${y + 108 * value}l240 ${-216 * value}`}
            stroke={gold}
            strokeWidth="3"
          />
          <circle cx={x} cy={y} r="6" fill="white" />
          <text x="120" y="30">
            y = x²
          </text>
          <text x="26" y="232">
            −2
          </text>
          <text x="426" y="232">
            2
          </text>
        </>,
        "Slope of the tangent",
        `2x = ${+(2 * value).toFixed(2)}`,
        "Move along the parabola. The amber tangent slopes down on the left, levels out at the origin and slopes up on the right.",
      ];
    }
    case "euler": {
      const x = 226 + 98 * cos,
        y = 120 - 98 * sin;
      return [
        <>
          <circle cx="226" cy="120" r="98" stroke={axis} strokeWidth="2" />
          <path d="M76 120H376M226 5V235" stroke={axis} />
          <text x="413" y="126">
            Real
          </text>
          <text x="255" y="19">
            Im
          </text>
          <path d={`M226 120H${x}`} stroke={cyan} strokeWidth="5" />
          <path d={`M${x} 120V${y}`} stroke={gold} strokeWidth="5" />
          {vector(226, 120, x - 226, y - 120, "white")}
        </>,
        "Point on the unit circle",
        `${+cos.toFixed(2)} ${sin < -0.005 ? "−" : "+"} ${Math.abs(+sin.toFixed(2))}i`,
        "The radius stays at 1. Its horizontal component is cos θ, and the vertical component is sin θ. At 180° the point lands on −1.",
      ];
    }
    default: {
      const p = bayes(value / 100, 0.9, 0.05)!;
      return [
        <>
          <text x="226" y="36">
            Expected alerts per 10,000 parts
          </text>
          <rect x="24" y="62" width="404" height="75" fill={gold} />
          <rect x="24" y="62" width={404 * p} height="75" fill={cyan} />
          <text x="115" y="179" style={{ fill: cyan }}>
            True alerts
          </text>
          <text x="115" y="213">
            {90 * value}
          </text>
          <text x="337" y="179" style={{ fill: gold }}>
            False alerts
          </text>
          <text x="337" y="213">
            {5 * (100 - value)}
          </text>
        </>,
        "Chance of a crack given an alert",
        percent(p),
        "A scanner catches 90% of cracked parts and flags 5% of intact parts. Lower the crack rate and see how false alerts can outnumber true ones.",
      ];
    }
  }
}

export default function ConceptScene({ visual }: { visual: string }) {
  const [label, min, max, step, initial, unit] = controls[visual];
  const [value, setValue] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const position = useRef((initial - min) / (max - min));
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      last = 0;
    function animate(now: number) {
      if (!last) last = now;
      if (now - last >= 33) {
        position.current =
          (position.current + Math.min(100, now - last) / 9500) % 2;
        const fraction =
          unit === "°" && max === 360
            ? position.current % 1
            : 1 - Math.abs(1 - position.current);
        setValue(
          +(min + step * Math.round((fraction * (max - min)) / step)).toFixed(
            2,
          ),
        );
        last = now;
      }
      frame = requestAnimationFrame(animate);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing, step, min, max, unit]);
  const [diagram, title, metric, caption] = illustration(visual, value);
  return (
    <section ref={root} className={styles.scene} aria-label={title}>
      <div>
        <svg viewBox="0 0 452 248" role="img" aria-label={title} fill="none">
          {diagram}
        </svg>
        <div className={styles.controls}>
          <button
            aria-label={playing ? "Pause animation" : "Play animation"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <label>
            {label}
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => {
                const n = e.target.valueAsNumber;
                setPlaying(false);
                position.current = (n - min) / (max - min);
                setValue(n);
              }}
            />
            <output>
              {value}
              {unit}
            </output>
          </label>
        </div>
      </div>
      <div className={styles.summary}>
        <span>{title}</span>
        <strong>{metric}</strong>
        <p>{caption}</p>
      </div>
    </section>
  );
}
