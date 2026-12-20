import test from "node:test";
import assert from "node:assert/strict";
import { orbit, probability, strip, tau } from "../lib/spatial.ts";

function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-9);
}

test("Kepler orbit keeps the star at a focus and sweeps equal areas", () => {
  for (const e of [0, 0.55, 0.8]) {
    for (let i = 0; i <= 36; i++) {
      const mean = (tau * i) / 36;
      const [x, , z] = orbit(mean, e);
      near(Math.hypot(x - e, z) + Math.hypot(x + e, z), 2);
      const E = Math.atan2(z / Math.sqrt(1 - e * e), x);
      near(Math.sin(E - e * Math.sin(E) - mean), 0);
    }
  }
});

test("odd half twists swap the strip edges after one lap", () => {
  for (const n of [0, 1, 2, 3]) {
    near(strip(tau, 0.3, n)[0], strip(0, n % 2 ? -0.3 : 0.3, n)[0]);
    near(strip(2 * tau, 0.3, n)[0], strip(0, 0.3, n)[0]);
  }
});

test("Ry on zero gives the expected probability of one", () => {
  [0, 0.5, 1, 0.5, 0].forEach((p, i) => near(probability(i * 90), p));
});
