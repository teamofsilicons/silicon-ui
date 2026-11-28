"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { motionTokens } from "@/lib/motion-tokens";
import { CopyButton } from "@/registry/components/copy-button/copy-button";
import SegmentedControl from "@/registry/components/segmented-control/segmented-control";
import { TextMorph } from "@/registry/components/text-morph/text-morph";

const PACKAGE = "@teamofsilicons/silicon-ui";
const managers = [
  { value: "npm", verb: "npm install" },
  { value: "pnpm", verb: "pnpm add" },
  { value: "yarn", verb: "yarn add" },
  { value: "bun", verb: "bun add" },
] as const;

/** The pixel field behind the box is hidden for now (Anil, 2026-11-28); set to true to show it again. */
const SHOW_FIELD = true;

/** One pixel of the field, in CSS px. */
const PIXEL = 2;
/** The shades of the accent a pixel can take, as opacities over the box's surface (the first is no ink). */
const SHADES = [0, .03, .06, .095, .14, .2, .27, .36];
/** The glow's radius around the pointer, in CSS px. */
const RADIUS = 140;
/** The 4×4 Bayer matrix, as offsets from -.5 to .5: it spreads each pixel between its two nearest shades. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + .5) / 16 - .5);

/** Smooth value noise, 0 to 1. */
function noise(x: number, y: number) {
  const hash = (i: number, j: number) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * The page behind the box: a field of small pixels in a few shades of the accent, faint at rest, reaching past the box on
 * every side and fading out at its edges. While a mouse or pen is over the field a glow lifts the shades around the
 * pointer, trails it slightly, and fades on leave; the field drifts while it shows. Touch and reduced motion get the
 * still field only.
 */
function usePixelField(canvas: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const context = surface.getContext("2d");
    if (!context) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, time = 0, glow = 0, target = 0;
    let x = 0, y = 0, toX = 0, toY = 0;

    const draw = () => {
      const width = surface.width, height = surface.height;
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(surface).color;
      const cx = x / PIXEL, cy = y / PIXEL, r = RADIUS / PIXEL, top = SHADES.length - 1;
      // One path per shade, so each is a single fill.
      const paths = SHADES.map(() => new Path2D());
      for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
        // The resting field: two octaves of noise, drifting slowly, kept low.
        const field = noise(i * .06 + time * .4, j * .09 - time * .25) * .65 + noise(i * .17 - time * .3, j * .21) * .35;
        let level = field * 1.4;
        if (glow > 0) {
          const d = Math.hypot(i - cx, j - cy) / r;
          if (d < 1) level += (1 - d) * (1 - d) * glow * (3.5 + field * 3.5);
        }
        const shade = Math.max(0, Math.min(top, Math.round(level + BAYER[(j % 4) * 4 + (i % 4)]!)));
        if (shade) paths[shade]!.rect(i, j, 1, 1);
      }
      paths.forEach((path, shade) => { if (shade) { context.globalAlpha = SHADES[shade]!; context.fill(path); } });
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
      last = now;
      time += dt;
      glow += Math.sign(target - glow) * Math.min(Math.abs(target - glow), dt / motionTokens.duration.considered);
      const follow = 1 - Math.pow(.002, dt);
      x += (toX - x) * follow; y += (toY - y) * follow;
      draw();
      // Keep drawing while hovered (the field drifts) or while the glow is still fading out.
      frame = target || glow > 0 ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };

    const size = () => {
      const rect = surface.getBoundingClientRect();
      surface.width = Math.ceil(rect.width / PIXEL);
      surface.height = Math.ceil(rect.height / PIXEL);
      draw();
    };
    // The canvas takes no pointer events (it lies under the text), so the page's pointer moves decide when it is over the field.
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reduced.matches) return;
      const rect = surface.getBoundingClientRect();
      const px = event.clientX - rect.left, py = event.clientY - rect.top;
      const inside = px >= 0 && py >= 0 && px <= rect.width && py <= rect.height;
      if (inside) {
        toX = px; toY = py;
        if (!target) { if (glow <= 0) { x = toX; y = toY; } target = 1; run(); }
      } else if (target) { target = 0; run(); }
    };
    const leave = () => { if (target) { target = 0; run(); } };

    // A new theme or accent repaints the field in its colour.
    const theme = new MutationObserver(() => draw());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });
    const resize = new ResizeObserver(size);
    resize.observe(surface);
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      resize.disconnect();
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [canvas]);
}

/** The install command as a small terminal (a package-manager switch on top, the command below with its verb morphing, a copy button), set on a field of accent pixels that glows under the pointer. */
export function InstallBox() {
  const [manager, setManager] = useState<(typeof managers)[number]["value"]>("npm");
  const verb = managers.find(item => item.value === manager)!.verb;
  const command = `${verb} ${PACKAGE}`;
  const field = useRef<HTMLCanvasElement>(null);
  usePixelField(field);

  return <div className="install">
    {SHOW_FIELD ? <canvas ref={field} className="install-field" aria-hidden="true" /> : null}
    <div className="install-box">
    <div className="install-bar">
      <SegmentedControl size="xs" label="Package manager" value={manager} onValueChange={value => setManager(value as typeof manager)} options={managers.map(item => ({ value: item.value, label: item.value }))} />
      <CopyButton value={command} label="Copy install command" iconOnly variant="plain" />
    </div>
    <code className="install-command">
      <span className="install-prompt" aria-hidden="true">$</span>
      <TextMorph className="install-verb">{verb}</TextMorph>
      <span className="install-package">{PACKAGE}</span>
    </code>
    </div>
  </div>;
}
