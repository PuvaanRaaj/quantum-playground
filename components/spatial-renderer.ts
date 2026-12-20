import {
  gate,
  orbit,
  orbitalSample,
  strip,
  tau,
  type Point,
} from "../lib/spatial";
import type { demos } from "../content/spatial";

const { sin, cos, PI } = Math;
const ice = "#78edff",
  gold = "#ffcf82",
  violet = "#b69aff",
  white = "#ffffff";
const circle = (a: number, r: number, y = 0): Point => [
  r * cos(a),
  y,
  r * sin(a),
];

export function renderer(
  canvas: HTMLCanvasElement,
  id: (typeof demos)[number]["id"],
) {
  const ctx = canvas.getContext("2d")!;
  const stars = Array.from({ length: 360 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  const cloud =
    id === "quantum" ? Array.from({ length: 4500 }, orbitalSample) : [];
  return (t: number, v: number, yaw: number, pitch: number, zoom: number) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(2, devicePixelRatio);
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = white;
    for (const [x, y, b] of stars) {
      ctx.globalAlpha = 0.15 + 0.65 * b;
      ctx.fillRect(x * w, y * h, b * 1.6, b * 1.6);
    }
    const scale = Math.min(w * 0.415, h * (id === "wormhole" ? 0.415 : 0.456)) * zoom;
    const roll = id === "wormhole" ? -0.36 : 0;
    function project([x, y, z]: Point) {
      const X = x * cos(yaw) - z * sin(yaw),
        Z = x * sin(yaw) + z * cos(yaw);
      const Y = y * cos(pitch) - Z * sin(pitch),
        depth = y * sin(pitch) + Z * cos(pitch);
      const k = (scale * 4) / (4 - depth);
      return [
        w / 2 + k * (X * cos(roll) - Y * sin(roll)),
        h / 2 - k * (X * sin(roll) + Y * cos(roll)),
        depth,
      ];
    }
    function line(
      fn: (u: number) => Point,
      color: string,
      alpha = 0.6,
      width = 1,
      steps = 80,
    ) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const [x, y] = project(fn(i / steps));
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function dot(p: Point, r: number, color: string, glow = false) {
      const [x, y, z] = project(p);
      ctx.globalAlpha = 1;
      if (glow) {
        const aura = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
        aura.addColorStop(0, color);
        aura.addColorStop(1, color + "00");
        ctx.fillStyle = aura;
        ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, (r * 4) / (4 - z), 0, tau);
      ctx.fill();
    }
    const phase = (t * tau) / 9;
    switch (id) {
      case "wormhole": {
        const limit = Math.acosh(1 / v);
        const surface = (a: number, u: number) =>
          circle(a, v * Math.cosh(u * limit), v * u * limit);
        ctx.globalCompositeOperation = "lighter";
        for (const side of [-1, 1]) {
          const color = side > 0 ? ice : violet;
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            line(
              (s) => surface(s * tau, u * side),
              color,
              0.16 + 0.35 * (1 - u),
              i === 40 ? 2 : 0.72,
            );
          }
          for (let i = 0; i < 72; i++)
            line(
              (s) => surface((i * tau) / 72, s * side),
              color,
              0.32,
              0.8,
              32,
            );
        }
        line((s) => surface(s * tau, 0), white, 1, 2);
        const a = 0.65 + phase * 0.24;
        line((s) => surface(a, 2 * s - 1), gold, 0.9, 2);
        for (let i = 0; i < 26; i++)
          dot(surface(a, cos(phase * 1.6 - i * 0.014)), 3 - i * 0.09, gold);
        dot(surface(a, cos(phase * 1.6)), 5, gold, true);
        ctx.globalCompositeOperation = "source-over";
        break;
      }
      case "strings": {
        const wave = (s: number, time: number): Point => [
          2 * s - 1,
          0.51 * sin(PI * v * s) * cos(time * v * 1.8),
          0,
        ];
        for (let i = 1; i <= 16; i++)
          line((s) => wave(s, t - i * 0.018), violet, 0.14 - i * 0.007, 2, 160);
        line((s) => [2 * s - 1, 0, 0], white, 0.4);
        line((s) => wave(s, t), ice, 1, 3, 180);
        for (let i = 0; i <= v; i++) dot(wave(i / v, t), 4, gold, true);
        break;
      }
      case "orbits": {
        line((s) => orbit(tau * s, v), ice);
        for (let i = 0; i < 36; i++) dot(orbit((i * tau) / 36, v), 2, ice);
        const sun: Point = [v, 0, 0],
          planet = orbit(phase, v);
        line((s) => (s ? planet : sun), gold, 0.6, 1, 1);
        dot(sun, 10, gold, true);
        dot(planet, 6, ice, true);
        break;
      }
      case "mobius": {
        for (let i = -14; i <= 14; i++)
          line(
            (s) => strip(tau * s, i * 0.022, v),
            i === 14 ? gold : ice,
            0.54,
            1,
            160,
          );
        for (let i = 0; i < 72; i++)
          line(
            (s) => strip((i * tau) / 72, 0.616 * s - 0.308, v),
            violet,
            0.55,
            1,
            1,
          );
        dot(strip(phase, 0.308, v), 6, gold, true);
        break;
      }
      case "quantum": {
        const a = (v * PI) / 180;
        for (const [x, y, z] of cloud) {
          const X = x * cos(a) - y * sin(a),
            Y = x * sin(a) + y * cos(a);
          const [px, py, depth] = project([X, Y, z]);
          ctx.fillStyle = y > 0 ? ice : violet;
          ctx.globalAlpha = Math.max(0.12, Math.min(0.95, 0.48 + depth * 0.5));
          ctx.fillRect(px, py, 1.7, 1.7);
        }
        dot([0, 0, 0], 4, gold, true);
        break;
      }
      case "gates": {
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 12;
          line(
            (s) => [
              0.86 * sin(s * tau) * cos(a),
              0.86 * cos(s * tau),
              0.86 * sin(s * tau) * sin(a),
            ],
            violet,
            0.33,
          );
        }
        for (let i = -5; i <= 5; i++)
          line(
            (s) =>
              circle(
                s * tau,
                0.86 * cos((i * PI) / 12),
                0.86 * sin((i * PI) / 12),
              ),
            ice,
            i === 0 ? 0.8 : 0.28,
          );
        const a = (v * PI) / 180,
          target = gate(a);
        line((s) => gate(a * s), gold, 1, 2);
        line((s) => [s * target[0], s * target[1], 0], white, 1, 2);
        dot(target, 5, gold, true);
        dot(gate((a * (t % 4)) / 4), 3, white, true);
        for (const sign of [1, -1]) {
          const [x, y] = project([0, sign * 0.86, 0]);
          ctx.fillStyle = white;
          ctx.font = "bold 16px monospace";
          ctx.fillText(sign > 0 ? "|0⟩" : "|1⟩", x + 10, y);
        }
      }
    }
  };
}
