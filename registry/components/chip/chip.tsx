import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import styles from "./chip.module.css";

/** The chip's height in px: 20 for dense table cells, 24 and 32 the heights of xs and sm controls, 28 between. */
export type ChipSize = 20 | 24 | 28 | 32;
/** A colour from Silicon UI's tones (--tone-*), the accent palette with a neutral grey. */
export type ChipTone = "neutral" | "blue" | "violet" | "green" | "amber" | "orange" | "coral" | "rose";
/** tint: a soft fill. outline: the fill and a hairline. ring: the hairline alone, for labels that sit back. quiet: no box. */
export type ChipVariant = "tint" | "outline" | "ring" | "quiet";
/** soft: the size's own corner. pill: fully round ends. */
export type ChipShape = "soft" | "pill";

interface ChipLook {
  /** Height in px. Defaults to 24. */
  size?: ChipSize;
  /** Defaults to neutral. */
  tone?: ChipTone;
  /** Defaults to tint. */
  variant?: ChipVariant;
  /** Defaults to soft. */
  shape?: ChipShape;
  /**
   * An icon at the start, sized by the chip (12 to 18px). Its colour is the tone. Duotone icons look as designed: a
   * back layer drawn with an `opacity` attribute (Phosphor's duotone weight) shows at 40%.
   */
  icon?: ReactNode;
  /** Shows the icon alone in a square; the words stay as the chip's name for screen readers and its tooltip. */
  iconOnly?: boolean;
  /** Lets the chip shrink in a row that is too narrow; its words end in "…". */
  shrink?: boolean;
  /** The words. */
  children: ReactNode;
}

export type ChipProps = ChipLook & Omit<HTMLAttributes<HTMLSpanElement>, "children">;
export type ChipButtonProps = ChipLook & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

function parts({ size = 24, tone = "neutral", variant = "tint", shape = "soft", icon, iconOnly, shrink, children }: ChipLook) {
  const content = iconOnly && icon ? "icon" : icon ? "both" : "text";
  return {
    data: { "data-size": size, "data-tone": tone, "data-variant": variant, "data-shape": shape, "data-content": content, "data-shrink": shrink || undefined },
    body: <>
      {icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null}
      <span className={content === "icon" ? styles.hidden : styles.label}>{children}</span>
    </>,
    title: content === "icon" && typeof children === "string" ? children : undefined,
  };
}

/**
 * A small label with an optional icon: a status, a type, an app, a priority. Every measure comes from its height: the
 * icon sits in a square well at the start, the end has more room than the start (text has no ink at its edges), and
 * the corner is a third of the height (squircled where the browser can).
 */
export function Chip({ size, tone, variant, shape, icon, iconOnly, shrink, children, className, title, ...props }: ChipProps) {
  const look = parts({ size, tone, variant, shape, icon, iconOnly, shrink, children });
  return <span {...props} {...look.data} title={title ?? look.title} className={[styles.chip, className].filter(Boolean).join(" ")}>{look.body}</span>;
}

/** A chip you can press: a filter, or the trigger of a picker that sets the chip's value. */
export function ChipButton({ size, tone, variant, shape, icon, iconOnly, shrink, children, className, title, type = "button", ...props }: ChipButtonProps) {
  const look = parts({ size, tone, variant, shape, icon, iconOnly, shrink, children });
  return <button {...props} type={type} {...look.data} title={title ?? look.title} className={[styles.chip, className].filter(Boolean).join(" ")}>{look.body}</button>;
}

export default Chip;
