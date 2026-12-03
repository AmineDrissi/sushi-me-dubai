export type SushiSequenceState = {
  id: "grain" | "cut" | "roll" | "current" | "plate";
  start: number;
  peak: number;
  end: number;
  index: string;
  kicker: string;
  title: string;
  body: string;
};

export type Grain = {
  x: number;
  y: number;
  rollX: number;
  rollY: number;
  size: number;
  angle: number;
  drift: number;
};

export const SUSHI_SEQUENCE_STATES: readonly SushiSequenceState[] = [
  {
    id: "grain",
    start: 0,
    peak: 0.1,
    end: 0.25,
    index: "01",
    kicker: "Sushi, minus the rules",
    title: "Made precise.",
    body: "Every roll starts with small things in the right place.",
  },
  {
    id: "cut",
    start: 0.14,
    peak: 0.3,
    end: 0.46,
    index: "02",
    kicker: "The cut",
    title: "Clear cuts. Clear flavours.",
    body: "Measured, clean and made when you order.",
  },
  {
    id: "roll",
    start: 0.34,
    peak: 0.5,
    end: 0.66,
    index: "03",
    kicker: "The roll",
    title: "Raw, cooked, crisp, warming.",
    body: "A menu with room for the thing you always reorder.",
  },
  {
    id: "current",
    start: 0.54,
    peak: 0.7,
    end: 0.86,
    index: "04",
    kicker: "Your choice",
    title: "Eaten your way.",
    body: "Maki, poke, ramen and hot plates move at your pace.",
  },
  {
    id: "plate",
    start: 0.74,
    peak: 0.92,
    end: 1,
    index: "05",
    kicker: "Sushi Me Dubai",
    title: "Japanese technique. Dubai appetite.",
    body: "Stay for a table, or take the whole box home.",
  },
] as const;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function smoothstep(from: number, to: number, value: number) {
  if (from === to) return value >= to ? 1 : 0;
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function rangeProgress(value: number, from: number, to: number) {
  return smoothstep(from, to, value);
}

export function stateWeight(state: SushiSequenceState, progress: number) {
  const fadeIn = state.start <= 0 ? 1 : smoothstep(state.start, state.peak, progress);
  const fadeOut = state.end >= 1 && progress >= state.peak
    ? 1
    : 1 - smoothstep(state.peak, state.end, progress);
  return clamp01(fadeIn * fadeOut);
}

export function sequenceWeights(progress: number) {
  return SUSHI_SEQUENCE_STATES.map((state) => stateWeight(state, clamp01(progress)));
}

export function createDeterministicGrains(count: number, seed = 0x534d2026): Grain[] {
  let value = seed >>> 0;
  const random = () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296;
  };

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + (random() - 0.5) * 0.28;
    const radius = 0.08 + Math.sqrt(random()) * 0.27;
    return {
      x: 0.08 + random() * 0.84,
      y: 0.12 + random() * 0.76,
      rollX: 0.69 + Math.cos(angle) * radius,
      rollY: 0.5 + Math.sin(angle) * radius,
      size: 0.0045 + random() * 0.006,
      angle: (random() - 0.5) * Math.PI,
      drift: random() * Math.PI * 2,
    };
  });
}

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
