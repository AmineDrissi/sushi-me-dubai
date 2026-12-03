import assert from "node:assert/strict";
import test from "node:test";
import {
  SUSHI_SEQUENCE_STATES,
  clamp01,
  createDeterministicGrains,
  sequenceWeights,
  smoothstep,
} from "../app/sushi-sequence.ts";

test("timeline helpers clamp and ease exact boundaries", () => {
  assert.equal(clamp01(-2), 0);
  assert.equal(clamp01(2), 1);
  assert.equal(smoothstep(0.2, 0.4, 0.2), 0);
  assert.equal(smoothstep(0.2, 0.4, 0.4), 1);
  assert.ok(Math.abs(smoothstep(0.2, 0.4, 0.3) - 0.5) < Number.EPSILON * 2);
  assert.equal(sequenceWeights(0).length, 5);
  assert.equal(sequenceWeights(0)[0], 1);
  assert.equal(sequenceWeights(1)[4], 1);
  assert.equal(SUSHI_SEQUENCE_STATES[2].id, "roll");
});

test("grain field is deterministic and normalized", () => {
  const first = createDeterministicGrains(12, 42);
  const second = createDeterministicGrains(12, 42);
  assert.deepEqual(first, second);
  assert.equal(first.length, 12);
  assert.ok(first.every((grain) => grain.x >= 0 && grain.x <= 1));
  assert.ok(first.every((grain) => grain.y >= 0 && grain.y <= 1));
});
