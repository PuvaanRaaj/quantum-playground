export type Point = [number, number, number];
const { sin, cos, sqrt, PI } = Math;
export const tau = 2 * PI;

export function orbit(mean: number, e: number): Point {
  let E = mean;
  for (let i = 0; i < 7; i++) E -= (E - e * sin(E) - mean) / (1 - e * cos(E));
  return [cos(E), 0, sqrt(1 - e * e) * sin(E)];
}

export function strip(u: number, w: number, n: number): Point {
  const r = 0.78 + w * cos((n * u) / 2);
  return [r * cos(u), w * sin((n * u) / 2), r * sin(u)];
}

export function gate(angle: number): Point {
  return [0.86 * sin(angle), 0.86 * cos(angle), 0];
}

export function probability(degrees: number) {
  return sin((degrees * PI) / 360) ** 2;
}

// 2p density times the spherical volume element separates into
// r^4 exp(-r) dr (in Bohr radii), cos²(theta) dcos(theta) and uniform azimuth.
export function orbitalSample(): Point {
  let r = 0;
  for (let i = 0; i < 5; i++) r -= Math.log(1 - Math.random());
  const y = Math.cbrt(2 * Math.random() - 1),
    a = tau * Math.random(),
    s = sqrt(1 - y * y);
  return [(r * s * cos(a)) / 11, (r * y) / 11, (r * s * sin(a)) / 11];
}

// A normal mode of a fixed string. The angular frequency scales with n.
export function standingWave(s: number, t: number, n: number): Point {
  return [2 * s - 1, 0.51 * sin(PI * n * s) * cos(t * n * 1.8), 0];
}
