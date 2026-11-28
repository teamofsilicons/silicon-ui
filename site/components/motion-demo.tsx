"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Play } from "lucide-react";

import { Button } from "@/registry/components/button/button";

export interface MotionItem {
  /** The token's short name, shown in the caption. */
  name: string;
  /** What the caption says under the name. */
  note?: string;
  /** The CSS duration the dot travels in, such as "var(--duration-fast)". */
  duration: string;
  /** The CSS easing it travels with, such as "var(--ease-standard)". */
  easing: string;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (change: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/** Milliseconds a duration token resolves to, read from the page (so the dot rests for its real length before snapping back). */
function msOf(duration: string) {
  const probe = document.createElement("span");
  probe.style.transitionDuration = duration;
  document.body.append(probe);
  const value = getComputedStyle(probe).transitionDuration;
  probe.remove();
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

/**
 * Durations and easings shown as motion, not numbers: each row has a dot that crosses its track in that duration with
 * that curve. Hover a row to play it, or Play to run them all together and compare. Reduced motion shows the tracks only.
 */
export function MotionDemo({ items, label }: { items: MotionItem[]; label: string }) {
  const [playing, setPlaying] = useState<Set<number>>(new Set());
  const timers = useRef<number[]>([]);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  /** Sends the dots across, holds them at the end a moment, then snaps them back (the return isn't animated). */
  const play = (indexes: number[]) => {
    if (reduced) return;
    setPlaying(current => new Set([...current, ...indexes]));
    for (const index of indexes) {
      const hold = msOf(items[index]!.duration) + 600;
      timers.current.push(window.setTimeout(() => setPlaying(current => { const next = new Set(current); next.delete(index); return next; }), hold));
    }
  };

  return <div className="fd-motion">
    {reduced ? null : <div className="fd-motion-bar">
      <Button variant="secondary" size="sm" onClick={() => play(items.map((_, index) => index))}><Play size={14} aria-hidden="true" />Play {label}</Button>
    </div>}
    <div className="fd-rows">{items.map((item, index) => <div key={item.name} className="fd-row" onPointerEnter={() => { if (!playing.has(index)) play([index]); }}>
      <span className="fd-track" data-go={playing.has(index) || undefined} style={{ "--d": item.duration, "--e": item.easing } as CSSProperties}>
        <span className="fd-dot" />
      </span>
      <span className="fd-spec"><code>{item.name}</code>{item.note ? <span className="fd-use">{item.note}</span> : null}</span>
    </div>)}</div>
  </div>;
}
