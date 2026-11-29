import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import styles from "./list-row.module.css";

export interface SelectableListProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  /** The list's name for screen readers, such as "Reports". */
  label: string;
  /** The rows: ListRow elements. */
  children: ReactNode;
}

/**
 * A column of two-line rows you pick one of, as in a mail inbox: the picked row opens beside the list. 4px between rows,
 * so the picked and hovered fills never touch. Give it a height (it fills a flex or grid parent) and it scrolls on its
 * own.
 */
export function SelectableList({ label, children, className, ...props }: SelectableListProps) {
  return <ul {...props} role="list" aria-label={label} className={[styles.list, className].filter(Boolean).join(" ")}>{children}</ul>;
}

export interface ListRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onSelect"> {
  /**
   * The first line: chips, a sender, counts. Any nodes, in a row 8px apart. Wrap the one item that should take the room
   * left, and end in "…" when it runs out, in ListRowText.
   */
  meta?: ReactNode;
  /** The end of the first line, such as the age ("2h"): muted caption type, never wrapping. */
  end?: ReactNode;
  /** The row that is open. It gets the muted fill and aria-current. */
  selected?: boolean;
  /**
   * Not opened yet: the message, the ListRowText and the end are semibold in full-strength text, and screen readers
   * hear "Unread." first. Read rows have their message in secondary text.
   */
  unread?: boolean;
  /** Called when the row is pressed. */
  onSelect?: () => void;
  /** The second line, the message: two lines at most, then "…". */
  children?: ReactNode;
}

/** One row of a SelectableList: a first line of meta and an end, then the message. The whole row is one button. */
export function ListRow({ meta, end, selected = false, unread = false, onSelect, onClick, children, className, type = "button", ...props }: ListRowProps) {
  return <li className={styles.item}>
    <button
      {...props}
      type={type}
      aria-current={selected}
      data-unread={unread || undefined}
      className={[styles.row, className].filter(Boolean).join(" ")}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) onSelect?.(); }}
    >
      {meta || end || unread ? <span className={styles.meta}>
        {unread ? <span className={styles.hidden}>Unread.</span> : null}
        {meta}
        {end ? <span className={styles.end}>{end}</span> : null}
      </span> : null}
      {children ? <span className={styles.body}>{children}</span> : null}
    </button>
  </li>;
}

export interface ListRowTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** The words, or a Chip with `shrink` (a sender with its icon). */
  children: ReactNode;
}

/**
 * The one item in a ListRow's meta that takes the room left and ends in "…": a sender, a title. Words end in "…" on
 * their own; a Chip inside should have `shrink`.
 */
export function ListRowText({ children, className, ...props }: ListRowTextProps) {
  return <span {...props} className={[styles.text, className].filter(Boolean).join(" ")}>
    {typeof children === "string" || typeof children === "number" ? <span className={styles.words}>{children}</span> : children}
  </span>;
}

export default ListRow;
