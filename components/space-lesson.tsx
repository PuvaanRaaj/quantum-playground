"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { gravitationalClock, lorentz } from "../lib/models";

const ice = "#8eeaff",
  gold = "#ffd28d";
const controls = {
  relativity: ["Relative speed", 0, 0.95, 0.01, 0.8, " c"],
  gravity: ["Clock radius", 1.05, 10, 0.05, 1.5, " rₛ"],
  expansion: ["Scale factor", 1, 2, 0.01, 1, ""],
} as const;
type Scene = keyof typeof controls;

function Dial({
  x,
  seconds,
  label,
  tint,
}: {
  x: number;
  seconds: number;
  label: string;
  tint: string;
}) {
  const angle = (seconds * Math.PI) / 5;
  return (
    <g transform={`translate(${x} 118)`} textAnchor="middle">
      <circle r="69" fill="#081327" stroke={tint} strokeWidth="1.5" />
      {Array.from({ length: 50 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${7.2 * i})`}
          d={i % 5 ? "M0 -65v4" : "M0 -65v10"}
          stroke={tint}
          opacity={i % 5 ? 0.4 : 1}
          strokeWidth="2"
        />
      ))}
      <path
        d={`M0 0L${Math.sin(angle) * 51} ${-Math.cos(angle) * 51}`}
        stroke={tint}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle r="5" fill={tint} />
      <text y="-88" fill={tint} fontSize="18">
        {label}
      </text>
      <text
        y="100"
        fill="white"
        fontSize="22"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {seconds.toFixed(2)} s
      </text>
    </g>
  );
}

function Clocks({
  time,
  rate,
  gravity,
}: {
  time: number;
  rate: number;
  gravity: boolean;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 500 350"
      role="img"
      aria-label={`The second clock accumulates ${rate.toFixed(3)} seconds per reference second`}
    >
      <defs>
        <radialGradient id={id} cx=".38" cy=".36">
          <stop stopColor="#fff9cd" />
          <stop offset=".62" stopColor="#ffaf48" />
          <stop offset="1" stopColor="#c14e1b" />
        </radialGradient>
      </defs>
      <Dial
        x={126}
        seconds={time}
        tint={ice}
        label={gravity ? "At infinity" : "Lab clock"}
      />
      <Dial
        x={374}
        seconds={time * rate}
        tint={gold}
        label={gravity ? "Hovering clock" : "Moving clock"}
      />
      <text x="250" y="124" textAnchor="middle" fontSize="18" fill="#dce7ff">
        {rate.toFixed(3)}×
      </text>
      {gravity ? (
        <g>
          <path d="M80 292H450" stroke="#a2caf8" strokeDasharray="3 4" />
          <circle
            cx="52"
            cy="292"
            r="32"
            fill="#000"
            stroke="#ffc282"
            strokeWidth="2"
          />
          <circle
            cx="52"
            cy="292"
            r="38"
            fill="none"
            stroke="#ffab56"
            opacity=".3"
            strokeWidth="8"
          />
          <circle
            cx={52 + 32 / (1 - rate * rate)}
            cy="292"
            r="8"
            fill={gold}
            stroke="#271906"
            strokeWidth="2"
          />
          <text x="52" y="345" fill={gold} textAnchor="middle" fontSize="15">
            rₛ
          </text>
          <text x="445" y="276" fill={ice} textAnchor="middle" fontSize="16">
            Farther →
          </text>
        </g>
      ) : (
        <g>
          {[0, 1].map((i) => {
            const x = i ? 374 : 126;
            const phase = (time * (i ? rate : 1)) % 2;
            const y = 255 + Math.abs(phase - 1) * 76;
            return (
              <g key={i}>
                <path
                  d={`M${x - 50} 252h100 M${x - 50} 334h100`}
                  stroke={i ? gold : ice}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d={`M${x} 255v76`}
                  stroke={i ? gold : ice}
                  strokeDasharray="3 4"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="13"
                  fill={i ? gold : ice}
                  opacity=".18"
                />
                <circle cx={x} cy={y} r="6" fill={i ? `url(#${id})` : ice} />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}

function Galaxies({ scale }: { scale: number }) {
  const [origin, setOrigin] = useState(0);
  return (
    <>
      <svg
        viewBox="0 0 600 340"
        role="img"
        aria-label="Galaxy separations grow in proportion to the scale factor"
      >
        {Array.from({ length: 77 }, (_, i) => {
          const x = ((i % 11) - 5 - origin) * 64,
            y = (Math.floor(i / 11) - 3) * 62;
          const r = 20 + 9 * Math.sin(i * 71);
          return (
            <g
              key={i}
              transform={`translate(${300 + x * scale} ${170 + y * scale}) rotate(${i * 137})`}
            >
              <image
                href="/m81.jpg"
                x={-r}
                y={-r * 0.67}
                width={2 * r}
                height={r * 1.34}
                style={{ mixBlendMode: "screen" }}
              />
            </g>
          );
        })}
        {[1, 2].map((i) => (
          <g key={i}>
            <path
              d={`M300 170v${-i * 53}h${64 * scale * i}V170`}
              stroke={i === 1 ? ice : gold}
              strokeDasharray="4 3"
              fill="none"
            />
            <text
              x={300 + 32 * scale * i}
              y={161 - i * 53}
              fontSize="19"
              stroke="#0b1629"
              strokeWidth="5"
              paintOrder="stroke"
              textAnchor="middle"
              fill={i === 1 ? ice : gold}
            >
              {(scale * i).toFixed(2)} Mpc
            </text>
          </g>
        ))}
        <circle cx="300" cy="170" r="28" stroke={ice} fill="none" />
        <text
          x="300"
          y="216"
          fill={ice}
          stroke="#0b1629"
          strokeWidth="5"
          paintOrder="stroke"
          fontSize="19"
          textAnchor="middle"
        >
          Observer {origin ? "B" : "A"}
        </text>
      </svg>
      <button className="observer" onClick={() => setOrigin(origin ? 0 : 1)}>
        Observe from galaxy {origin ? "A" : "B"}
      </button>
    </>
  );
}

export default function SpaceLesson({ visual }: { visual: Scene }) {
  const [label, min, max, step, start, unit] = controls[visual];
  const [value, setValue] = useState<number>(start);
  const [time, setTime] = useState(visual === "expansion" ? 0 : 5);
  const [playing, setPlaying] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let last = 0,
      frame = 0;
    function tick(now: number) {
      if (!last) last = now;
      if (now - last >= 32) {
        const dt = Math.min(0.1, (now - last) / 1000);
        setTime((t) => (t + dt) % 10.8);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(panel.current!);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [playing]);
  const expansion = visual === "expansion",
    gravity = visual === "gravity";
  const t = Math.min(time, 10);
  const shown = expansion ? 1 + t / 10 : value;
  const rate = gravity
    ? gravitationalClock(value)
    : expansion
      ? 1
      : 1 / lorentz(value);
  return (
    <section ref={panel} className="space-lesson">
      {expansion ? (
        <Galaxies scale={shown} />
      ) : (
        <Clocks time={t} rate={rate} gravity={gravity} />
      )}
      <div className="disk-controls">
        <button
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          aria-label="Reset"
          onClick={() => {
            setTime(0);
            setValue(start);
          }}
        >
          <RotateCcw size={18} />
        </button>
        <label>
          {label}
          <input
            type="range"
            value={shown}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = e.target.valueAsNumber;
              if (expansion) {
                setPlaying(false);
                setTime((v - 1) * 10);
              } else setValue(v);
            }}
          />
          <output>
            {shown.toFixed(2)}
            {unit}
          </output>
        </label>
      </div>
      <p>
        {expansion
          ? "Double the scale factor. The farther galaxy gains twice as much distance as its neighbor. Change observers to see the same pattern elsewhere. Each loop illustrates uniform expansion."
          : gravity
            ? "Move the hovering clock toward the event horizon at one Schwarzschild radius (rₛ). Watch how much less time it records in ten seconds on the distant clock."
            : "Both light clocks have the same mirror spacing. In this lab-frame comparison the moving clock’s horizontal travel is hidden. Increase its speed and count the bounces over ten lab seconds."}
      </p>
      {expansion && (
        <small>
          Galaxy symbols use{" "}
          <a href="https://science.nasa.gov/image-detail/m81-print/">
            M81 imagery from NASA, ESA and the Hubble Heritage Team (STScI/AURA)
          </a>
          .
        </small>
      )}
    </section>
  );
}
