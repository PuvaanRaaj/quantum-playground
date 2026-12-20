import {
  standingWave,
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
    id === "quantum" ? Array.from({ length: 13000 }, orbitalSample) : [];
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
    const extent =
      id === "strings"
        ? 0.66
        : id === "orbits" || id === "mobius"
          ? 0.51
          : id === "wormhole"
            ? 0.415
            : 0.456;
    const scale = Math.min(w * 0.415, h * extent) * zoom;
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
    function label(text: string, x: number, y: number, color = white) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.font = "600 13px system-ui";
      ctx.fillText(text, x, y, w - 2 * x);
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
        const wave = (s: number, time: number) => standingWave(s, time, v);
        // Show the displacement envelope even as the string crosses zero.
        for (let i = 0; i <= 48; i++) {
          const fraction = i / 24 - 1;
          line(
            (s) => {
              const [x, y] = wave(s, 0);
              return [x, y * fraction, 0];
            },
            i < 24 ? violet : ice,
            Math.abs(fraction) === 1 ? 0.55 : 0.14,
            1,
            150,
          );
        }
        line((s) => [2 * s - 1, 0, 0], white, 0.35);
        for (let i = 1; i <= 12; i++)
          line((s) => wave(s, t - i * 0.014), ice, 0.22 - i * 0.016, 2, 160);
        ctx.shadowBlur = 14;
        ctx.shadowColor = ice;
        line((s) => wave(s, t), ice, 1, 5, 180);
        line((s) => wave(s, t), white, 1, 1.8, 180);
        ctx.shadowBlur = 0;
        for (let i = 0; i <= v; i++) {
          dot(wave(i / v, t), 5, gold, true);
          dot(wave(i / v, t), 2, white);
        }
        label(`${v + 1} nodes · ${v}× fundamental frequency`, 18, 26, gold);
        break;
      }
      case "orbits": {
        const sun: Point = [v, 0, 0],
          planet = orbit(phase, v);
        const [sx, sy, sz] = project(sun),
          [px, py, pz] = project(planet);
        line((s) => orbit(tau * s, v), ice, 0.75, 1.4, 180);
        // Color the area swept out during the preceding twelfth of a period.
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (let i = 0; i <= 40; i++) {
          const [x, y] = project(orbit(phase - ((1 - i / 40) * tau) / 12, v));
          ctx.lineTo(x, y);
        }
        ctx.fillStyle = gold;
        ctx.globalAlpha = 0.28;
        ctx.fill();
        for (let i = 0; i < 36; i++) dot(orbit((i * tau) / 36, v), 2, ice);
        line((s) => (s ? planet : sun), gold, 0.88, 1, 1);
        const radius = (0.098 * scale * 4) / (4 - sz),
          pr = (0.056 * scale * 4) / (4 - pz);
        const star = () => {
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius * 4);
          glow.addColorStop(0, "#ffffff");
          glow.addColorStop(0.16, "#fffaca");
          glow.addColorStop(0.24, "#ffb449");
          glow.addColorStop(0.26, "#ff952680");
          glow.addColorStop(0.43, "#ff83243d");
          glow.addColorStop(1, "#ff761200");
          ctx.globalAlpha = 1;
          ctx.fillStyle = glow;
          ctx.fillRect(
            sx - radius * 4,
            sy - radius * 4,
            radius * 8,
            radius * 8,
          );
        };
        const world = () => {
          const angle = Math.atan2(sy - py, sx - px);
          const g = ctx.createRadialGradient(
            px + 0.75 * pr * cos(angle),
            py + 0.75 * pr * sin(angle),
            0,
            px,
            py,
            pr * 1.3,
          );
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.27, ice);
          g.addColorStop(0.56, "#2375bd");
          g.addColorStop(0.8, "#080d29");
          ctx.globalAlpha = 1;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, tau);
          ctx.fill();
          ctx.strokeStyle = "#acebff99";
          ctx.lineWidth = 1;
          ctx.stroke();
        };
        if (pz > sz) {
          star();
          world();
        } else {
          world();
          star();
        }
        label("Gold sector · 1/12 of an orbit", 18, 26, gold);
        break;
      }
      case "mobius": {
        // Paint far slices first. The color shift follows the surface normal.
        const sections = Array.from({ length: 221 }, (_, i) => {
          const u = (i * tau) / 220;
          const lo = project(strip(u, -0.308, v)),
            hi = project(strip(u, 0.308, v));
          return { lo, hi, depth: (lo[2] + hi[2]) / 2, i };
        });
        const faces = sections.slice(0, -1).sort((a, b) => a.depth - b.depth);
        ctx.globalAlpha = 1;
        for (const { lo, hi, i, depth } of faces) {
          const next = sections[i + 1];
          const ax = hi[0] - lo[0],
            ay = hi[1] - lo[1];
          const bx = next.lo[0] - lo[0],
            by = next.lo[1] - lo[1];
          const facing =
            Math.abs(ax * by - ay * bx) /
            Math.max(0.01, Math.hypot(ax, ay) * Math.hypot(bx, by));
          const light = 32 + depth * 11 + 16 * facing;
          const gradient = ctx.createLinearGradient(lo[0], lo[1], hi[0], hi[1]);
          const hue = 212 + 32 * sin((i * tau) / 220);
          gradient.addColorStop(0, `hsl(${hue} 72% ${light + 24}%)`);
          gradient.addColorStop(0.48, `hsl(${hue} 80% ${light}%)`);
          gradient.addColorStop(1, `hsl(${hue} 76% ${light + 24}%)`);
          ctx.fillStyle = ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(lo[0], lo[1]);
          for (const [x, y] of [hi, next.hi, next.lo]) ctx.lineTo(x, y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          for (const [p, q] of [
            [hi, next.hi],
            [lo, next.lo],
          ]) {
            ctx.strokeStyle = p === hi || v % 2 ? gold : ice;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
            ctx.stroke();
          }
        }
        dot(strip(0, 0.308, v), 3, white);
        dot(strip(phase, 0.308, v), 6, gold, true);
        dot(strip(phase, 0.308, v), 3, white);
        label(
          v % 2 ? "One boundary · 2 laps" : "Two boundaries · 1 lap each",
          18,
          26,
          gold,
        );
        break;
      }
      case "quantum": {
        const a = (v * PI) / 180;
        const rotate = ([x, y, z]: Point): Point => [
          x * cos(a) - y * sin(a),
          x * sin(a) + y * cos(a),
          z,
        ];
        for (let i = 1; i <= 6; i++)
          line(
            (s) => rotate(circle(tau * s, i * 0.13)),
            gold,
            i === 6 ? 0.74 : 0.22,
          );
        ctx.globalCompositeOperation = "lighter";
        for (const p of cloud) {
          const [px, py, depth] = project(rotate(p));
          ctx.fillStyle = p[1] > 0 ? ice : violet;
          ctx.globalAlpha = Math.min(0.55, Math.max(0.12, 0.3 + 0.24 * depth));
          ctx.fillRect(px, py, 1.35, 1.35);
        }
        ctx.globalCompositeOperation = "source-over";
        dot([0, 0, 0], 3, gold, true);
        label("Gold rings · nodal plane", 18, 26, gold);
        break;
      }
      case "gates": {
        const radius = (scale * 0.86) / Math.sqrt(1 - (0.86 / 4) ** 2);
        const glass = ctx.createRadialGradient(
          w / 2,
          h / 2,
          0,
          w / 2,
          h / 2,
          radius,
        );
        glass.addColorStop(0, "#183d7544");
        glass.addColorStop(0.75, "#3c75da60");
        glass.addColorStop(0.97, "#7bd5ff80");
        glass.addColorStop(1, "#b3faffba");
        ctx.fillStyle = glass;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, radius, 0, tau);
        ctx.fill();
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
        line((s) => [0, (2 * s - 1) * 0.86, 0], white, 0.65);
        line((s) => [target[0] * s, target[1], 0], gold, 0.82);
        line((s) => gate(a * s), gold, 1, 3);
        line((s) => [s * target[0], s * target[1], 0], white, 1, 2);
        dot([0, 0, 0], 3, white);
        dot(target, 6, gold, true);
        dot(gate((a * (t % 4)) / 4), 3, white, true);
        for (const sign of [1, -1]) {
          const [x, y] = project([0, sign * 0.86, 0]);
          ctx.fillStyle = white;
          ctx.font = "bold 16px monospace";
          ctx.fillText(sign > 0 ? "|0⟩" : "|1⟩", x + 18, y);
        }
      }
    }
  };
}
