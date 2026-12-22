"use client";

import { useEffect, useRef } from "react";

type Particle = {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  driftAmp: number;
  driftSpeed: number;
  isScatter: boolean;
};

function hash(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function drawFinderCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const stroke = Math.max(2, size * 0.14);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = color;
  ctx.lineWidth = stroke;
  ctx.strokeRect(x + stroke / 2, y + stroke / 2, size - stroke, size - stroke);
  ctx.fillStyle = color;
  const inner = size * 0.42;
  ctx.fillRect(x + (size - inner) / 2, y + (size - inner) / 2, inner, inner);
  ctx.restore();
}

export default function QRNotFoundArt() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let dotColor = "#171717";

    const buildParticles = () => {
      const rect = wrapper.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.round(Math.min(300, Math.max(180, width * 0.42)));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const computed = getComputedStyle(wrapper);
      dotColor = computed.color || "#171717";
      const fontFamily = computed.fontFamily || "system-ui, sans-serif";

      // Rasterize bold "404" onto an offscreen canvas to sample QR-style modules.
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const fontSize = Math.min(height * 0.82, width * 0.34);
      offCtx.fillStyle = "#000";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.font = `800 ${fontSize}px ${fontFamily}`;
      offCtx.fillText("404", width / 2, height / 2 + fontSize * 0.04);

      const image = offCtx.getImageData(0, 0, width, height).data;
      const step = width < 420 ? 5 : 6;
      const dotSize = step * 0.72;
      const next: Particle[] = [];

      let seed = 1;
      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4 + 3;
          if (image[idx] < 120) continue;

          seed++;
          const r1 = hash(seed);
          const r2 = hash(seed + 101);
          const r3 = hash(seed + 211);
          const r4 = hash(seed + 307);

          // Normalized coordinates from center for organic disintegration bias.
          const nx = x / width;
          const ny = y / height;

          // Subtle erosion near the top/center edges (inspired by disintegrating dot matrix).
          const topEdgeBias = Math.max(0, 0.52 - ny) * 0.85;
          const leftDriftBias = Math.max(0, 0.36 - nx) * 0.55;
          const erodeChance = topEdgeBias * 0.42 + leftDriftBias * 0.35;

          const isEroded = r1 < erodeChance * 0.65;
          if (isEroded) {
            // Shift eroded module outward like dissolving QR pixels.
            const offsetX = (r2 - 0.55) * (width * 0.14) - leftDriftBias * 38;
            const offsetY = -r3 * (height * 0.22) + (r4 - 0.5) * 14;
            next.push({
              homeX: x + offsetX,
              homeY: y + offsetY,
              x: x + offsetX,
              y: y + offsetY,
              vx: 0,
              vy: 0,
              size: dotSize * (0.55 + r4 * 0.45),
              alpha: 0.28 + r3 * 0.52,
              phase: r1 * Math.PI * 2,
              driftAmp: 2.5 + r2 * 4.5,
              driftSpeed: 0.7 + r3 * 1.1,
              isScatter: true,
            });
            continue;
          }

          next.push({
            homeX: x,
            homeY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            size: dotSize * (0.86 + r2 * 0.18),
            alpha: 0.78 + r3 * 0.22,
            phase: r1 * Math.PI * 2,
            driftAmp: 0.45 + r2 * 0.6,
            driftSpeed: 0.5 + r4 * 0.7,
            isScatter: false,
          });
        }
      }

      // Add a handful of ambient loose QR dust modules around the left and upper-right edges.
      for (let i = 0; i < 65; i++) {
        const s = 5000 + i * 7;
        const r1 = hash(s);
        const r2 = hash(s + 13);
        const r3 = hash(s + 29);
        const side = i % 2 === 0;
        const px = side
          ? width * (0.06 + r1 * 0.24)
          : width * (0.45 + r1 * 0.36);
        const py = side
          ? height * (0.28 + r2 * 0.55)
          : height * (0.04 + r2 * 0.28);

        next.push({
          homeX: px,
          homeY: py,
          x: px,
          y: py,
          vx: 0,
          vy: 0,
          size: dotSize * (0.48 + r3 * 0.5),
          alpha: 0.2 + r3 * 0.45,
          phase: r1 * Math.PI * 2,
          driftAmp: 3 + r2 * 5,
          driftSpeed: 0.6 + r3 * 0.9,
          isScatter: true,
        });
      }

      particles = next;
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle QR finder corner markers framing the composition.
      const finderSize = Math.round(Math.min(34, width * 0.065));
      const pad = 8;
      drawFinderCorner(ctx, pad, pad, finderSize, dotColor);
      drawFinderCorner(ctx, width - finderSize - pad, pad, finderSize, dotColor);
      drawFinderCorner(
        ctx,
        pad,
        height - finderSize - pad,
        finderSize,
        dotColor,
      );

      // Subtle scan-line rule inspired by QR readers.
      if (!reduceMotion) {
        const scanY = ((Math.sin(time * 0.001) + 1) / 2) * (height - 16) + 8;
        ctx.save();
        ctx.strokeStyle = dotColor;
        ctx.globalAlpha = 0.08;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(width, scanY);
        ctx.stroke();
        ctx.restore();
      }

      const radius = 1.2;
      const t = time * 0.001;
      const repelRadius = 72;

      ctx.fillStyle = dotColor;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const floatX = reduceMotion
          ? 0
          : Math.sin(t * p.driftSpeed + p.phase) * p.driftAmp;
        const floatY = reduceMotion
          ? 0
          : Math.cos(t * p.driftSpeed * 0.8 + p.phase) * p.driftAmp;

        const targetX = p.homeX + floatX;
        const targetY = p.homeY + floatY;

        if (!reduceMotion) {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          const distSq = dx * dx + dy * dy;

          if (distSq < repelRadius * repelRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = ((repelRadius - dist) / repelRadius) * 1.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.vx += (targetX - p.x) * 0.09;
          p.vy += (targetY - p.y) * 0.09;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        } else {
          p.x = targetX;
          p.y = targetY;
        }

        ctx.globalAlpha = p.alpha;
        const half = p.size / 2;
        ctx.beginPath();
        ctx.roundRect(p.x - half, p.y - half, p.size, p.size, radius);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (!reduceMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    buildParticles();
    drawFrame(0);

    let unmounted = false;
    document.fonts?.ready?.then(() => {
      if (unmounted) return;
      cancelAnimationFrame(rafId);
      buildParticles();
      drawFrame(performance.now());
    });

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      buildParticles();
      drawFrame(performance.now());
    });
    observer.observe(wrapper);

    if (!reduceMotion) {
      canvas.addEventListener("pointermove", handlePointerMove);
      canvas.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      unmounted = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto w-full max-w-2xl text-foreground"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="404 disintegrating QR code matrix"
        className="block w-full touch-pan-y select-none"
      />
    </div>
  );
}
