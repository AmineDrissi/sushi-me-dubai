"use client";

import { useEffect, useRef } from "react";
import {
  SUSHI_SEQUENCE_STATES,
  clamp01,
  createDeterministicGrains,
  lerp,
  rangeProgress,
  sequenceWeights,
} from "./sushi-sequence";

export type SushiScrollCanvasProps = {
  onMenu: () => void;
  onLocations: () => void;
  className?: string;
};

type LoadedImages = Record<"salmon" | "rolls" | "chef" | "table", HTMLImageElement>;

const DESKTOP_GRAINS = createDeterministicGrains(80);
const COMPACT_GRAINS = DESKTOP_GRAINS.slice(0, 36);
const INK = "#17261f";
const PAPER = "#f3f0e8";
const CREAM = "#fffdf7";
const SALMON = "#f47867";
const WASABI = "#b8d674";

function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.roundRect(x, y, width, height, safeRadius);
}

function coverImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  if (!image.complete || !image.naturalWidth) return;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.naturalWidth - sourceWidth) / 2;
  const sourceY = (image.naturalHeight - sourceHeight) / 2;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

function drawSequence(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  compact: boolean,
  images: LoadedImages,
) {
  const weights = sequenceWeights(progress);
  const grains = compact ? COMPACT_GRAINS : DESKTOP_GRAINS;
  const artLeft = compact ? width * 0.08 : width * 0.44;
  const artWidth = compact ? width * 0.84 : width * 0.52;
  const centerX = compact ? width * 0.5 : width * 0.7;
  const centerY = compact ? height * 0.61 : height * 0.5;

  context.clearRect(0, 0, width, height);
  context.fillStyle = PAPER;
  context.fillRect(0, 0, width, height);

  context.save();
  context.strokeStyle = "rgba(23,38,31,.09)";
  context.lineWidth = 1;
  for (let column = 1; column < 4; column += 1) {
    const x = (width * column) / 4;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  context.restore();

  const rollProgress = rangeProgress(progress, 0.34, 0.6);
  const currentProgress = rangeProgress(progress, 0.54, 0.82);
  const plateProgress = rangeProgress(progress, 0.76, 0.98);

  // State 1 → 3: individual rice grains align into a top-view roll.
  context.save();
  context.globalAlpha = clamp01(weights[0] + weights[1] * 0.55 + weights[2]);
  context.fillStyle = CREAM;
  context.strokeStyle = "rgba(23,38,31,.16)";
  for (const grain of grains) {
    const drift = Math.sin(progress * Math.PI * 3 + grain.drift) * height * 0.006 * (1 - rollProgress);
    const x = lerp(grain.x * width, grain.rollX * width, rollProgress);
    const y = lerp(grain.y * height, grain.rollY * height, rollProgress) + drift;
    const grainWidth = Math.max(5, grain.size * width * 1.8);
    const grainHeight = grainWidth * 0.46;
    context.save();
    context.translate(x, y);
    context.rotate(grain.angle + rollProgress * 0.8);
    roundedRect(context, -grainWidth / 2, -grainHeight / 2, grainWidth, grainHeight, grainHeight / 2);
    context.fill();
    context.stroke();
    context.restore();
  }
  context.restore();

  // State 2: an exact registration line reveals measured salmon cuts.
  const cutProgress = rangeProgress(progress, 0.14, 0.42);
  if (weights[1] > 0.001) {
    const cutX = lerp(artLeft, artLeft + artWidth, cutProgress);
    const panelY = height * (compact ? 0.43 : 0.2);
    const panelHeight = height * (compact ? 0.36 : 0.6);
    context.save();
    context.globalAlpha = weights[1];
    context.beginPath();
    context.rect(artLeft, panelY, Math.max(0, cutX - artLeft), panelHeight);
    context.clip();
    coverImage(context, images.salmon, artLeft, panelY, artWidth, panelHeight);
    context.fillStyle = "rgba(244,120,103,.18)";
    context.fillRect(artLeft, panelY, artWidth, panelHeight);
    context.restore();

    context.save();
    context.globalAlpha = weights[1];
    context.strokeStyle = SALMON;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cutX, panelY - 28);
    context.lineTo(cutX, panelY + panelHeight + 28);
    context.stroke();
    context.fillStyle = INK;
    context.font = `${Math.max(9, width * 0.008)}px system-ui`;
    context.textAlign = "center";
    for (let index = 0; index < 8; index += 1) {
      const markerX = artLeft + (artWidth * (index + 0.5)) / 8;
      context.fillText(String(index + 1).padStart(2, "0"), markerX, panelY + panelHeight + 22);
    }
    context.restore();
  }

  // State 3: the nori ring and salmon center complete the roll.
  if (weights[2] > 0.001) {
    const radius = Math.min(artWidth, height * 0.72) * 0.38;
    context.save();
    context.globalAlpha = weights[2];
    context.strokeStyle = INK;
    context.lineWidth = Math.max(12, radius * 0.22);
    context.beginPath();
    context.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rollProgress);
    context.stroke();
    context.fillStyle = SALMON;
    context.beginPath();
    context.arc(centerX, centerY, radius * 0.28 * rollProgress, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = WASABI;
    context.beginPath();
    context.arc(centerX + radius * 0.18, centerY - radius * 0.12, radius * 0.08 * rollProgress, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  // State 4: three restrained ink currents carry image windows across the stage.
  if (weights[3] > 0.001) {
    context.save();
    context.globalAlpha = weights[3];
    context.strokeStyle = INK;
    context.lineCap = "round";
    for (let stream = 0; stream < 3; stream += 1) {
      const offset = (stream - 1) * height * 0.115;
      context.lineWidth = Math.max(2, 7 - stream * 1.5);
      context.beginPath();
      context.moveTo(artLeft, centerY + offset);
      context.bezierCurveTo(
        artLeft + artWidth * 0.25,
        centerY - height * 0.25 + offset,
        artLeft + artWidth * 0.68,
        centerY + height * 0.28 - offset,
        artLeft + artWidth * currentProgress,
        centerY + offset * 0.3,
      );
      context.stroke();
    }
    const windowWidth = compact ? artWidth * 0.3 : artWidth * 0.24;
    const windowHeight = windowWidth * 0.82;
    const sources: HTMLImageElement[] = [images.rolls, images.chef, images.salmon];
    sources.forEach((image, index) => {
      const phase = clamp01(currentProgress * 1.35 - index * 0.16);
      const x = lerp(artLeft - windowWidth, artLeft + artWidth - windowWidth, phase);
      const y = centerY + (index - 1) * height * 0.16 - windowHeight / 2;
      context.save();
      roundedRect(context, x, y, windowWidth, windowHeight, 2);
      context.clip();
      coverImage(context, image, x, y, windowWidth, windowHeight);
      context.restore();
    });
    context.restore();
  }

  // State 5: all movement resolves into one ceramic plate and image mask.
  if (weights[4] > 0.001) {
    const radius = Math.min(artWidth * 0.44, height * (compact ? 0.24 : 0.38)) * plateProgress;
    context.save();
    context.globalAlpha = weights[4];
    context.fillStyle = CREAM;
    context.strokeStyle = INK;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(centerX, centerY, radius * 1.12, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.clip();
    coverImage(context, images.table, centerX - radius, centerY - radius, radius * 2, radius * 2);
    context.restore();

    const stampRadius = radius * 0.28;
    context.save();
    context.globalAlpha = weights[4];
    context.translate(centerX + radius * 0.78, centerY + radius * 0.72);
    context.rotate(-0.12);
    context.fillStyle = WASABI;
    context.beginPath();
    context.arc(0, 0, stampRadius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = INK;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `400 ${Math.max(13, stampRadius * 0.75)}px Georgia, serif`;
    context.fillText("28", 0, -stampRadius * 0.12);
    context.font = `600 ${Math.max(7, stampRadius * 0.2)}px system-ui`;
    context.fillText("PIECES", 0, stampRadius * 0.42);
    context.restore();
  }

  // The salmon registration line is shared by every state.
  context.save();
  context.fillStyle = SALMON;
  context.globalAlpha = 0.9;
  context.fillRect(compact ? 12 : 26, height * 0.08, 2, height * 0.84 * clamp01(progress * 1.15));
  context.restore();
}

export function SushiScrollCanvas({ onMenu, onLocations, className = "" }: SushiScrollCanvasProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const copy = copyRef.current;
    if (!section || !canvas || !copy) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const images = {
      salmon: new Image(),
      rolls: new Image(),
      chef: new Image(),
      table: new Image(),
    } satisfies LoadedImages;
    images.salmon.src = "/images/salmon.jpg";
    images.rolls.src = "/images/rolls.jpg";
    images.chef.src = "/images/chef.jpg";
    images.table.src = "/images/table.jpg";

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = media.matches;
    let compact = section.clientWidth <= 700;
    let visible = true;
    let frame = 0;
    let progress = reducedMotion ? 1 : 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      compact = rect.width <= 700;
      const dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const updateCopy = (value: number) => {
      const weights = sequenceWeights(value);
      copy.style.setProperty("--sequence-progress", String(value));
      section.style.setProperty("--sequence-progress", String(value));
      Array.from(copy.querySelectorAll<HTMLElement>("[data-sequence-state]")).forEach((node, index) => {
        const opacity = reducedMotion ? 1 : weights[index] ?? 0;
        node.style.setProperty("--state-opacity", String(opacity));
        node.style.setProperty("--state-shift", `${(1 - opacity) * 42}px`);
        node.style.setProperty("--state-clip", `${(1 - opacity) * 58}%`);
        node.toggleAttribute("data-active", opacity > 0.5);
      });
      const actions = copy.querySelector<HTMLElement>(".sushi-sequence__actions");
      const actionOpacity = reducedMotion ? 1 : rangeProgress(value, 0.9, 0.97);
      actions?.style.setProperty("--state-opacity", String(actionOpacity));
      actions?.style.setProperty("--state-shift", `${(1 - actionOpacity) * 26}px`);
      actions?.toggleAttribute("data-active", actionOpacity > 0.5);
    };

    const paint = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      resize();
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      progress = reducedMotion ? 1 : clamp01(-rect.top / travel);
      updateCopy(progress);
      const cssWidth = canvas.width / Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      const cssHeight = canvas.height / Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      drawSequence(context, cssWidth, cssHeight, progress, compact, images);
    };

    const schedule = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
    };
    const onVisibility = () => { if (!document.hidden) schedule(); };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      section.classList.toggle("is-reduced-motion", reducedMotion);
      schedule();
    };

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(section);
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      section.classList.toggle("is-in-viewport", visible);
      if (visible) schedule();
    }, { rootMargin: "25% 0px 25%" });
    intersectionObserver.observe(section);

    Object.values(images).forEach((image) => image.addEventListener("load", schedule));
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotionChange);
    section.classList.toggle("is-reduced-motion", reducedMotion);
    schedule();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      Object.values(images).forEach((image) => image.removeEventListener("load", schedule));
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section ref={sectionRef} className={`sushi-sequence ${className}`.trim()} aria-label="From grain to plate">
      <div className="sushi-sequence__sticky">
        <canvas ref={canvasRef} className="sushi-sequence__canvas" aria-hidden="true" />
        <div ref={copyRef} className="sushi-sequence__copy">
          {SUSHI_SEQUENCE_STATES.map((state) => (
            <article className={`sushi-sequence__state sushi-sequence__state--${state.id}`} data-sequence-state={state.id} key={state.id}>
              <span className="sushi-sequence__index">{state.index}</span>
              <p className="sushi-sequence__kicker">{state.kicker}</p>
              <h1 className="sushi-sequence__title">{state.title}</h1>
              <p className="sushi-sequence__body">{state.body}</p>
            </article>
          ))}
          <div className="sushi-sequence__actions">
            <button className="sushi-sequence__action sushi-sequence__action--primary" type="button" onClick={onMenu}>Taste the menu →</button>
            <button className="sushi-sequence__action sushi-sequence__action--secondary" type="button" onClick={onLocations}>Find us in Dubai ↗</button>
          </div>
        </div>
        <noscript>
          <p className="sushi-sequence__noscript">Made precise. Eaten your way. Japanese technique, Dubai appetite.</p>
        </noscript>
      </div>
    </section>
  );
}
