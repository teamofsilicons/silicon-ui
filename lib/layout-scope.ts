/**
 * A LayoutGroup id that no other mounted component has, and that is used again once this one is gone.
 *
 * motion keeps every layoutId it has ever seen, each with its last element. So an id per mount (useId) keeps every
 * closed control, and the dialog around it, in memory; and an id two mounted controls share makes one highlight leave
 * the first control for the second. `useLayoutScope("segmented")` gives each mounted control a slot of its own
 * ("segmented-0", "segmented-1"), and a closed control's slot goes to the next one that mounts: there are never more
 * ids than controls that were on screen at once.
 */
import { useState, useSyncExternalStore } from "react";

const slots = new Map<string, (object | null)[]>();

function createTicket(scope: string) {
  const owner = {};
  /** The slot this ticket holds, or the first free one, which it then holds. */
  const slot = () => {
    const held = slots.get(scope) ?? [];
    slots.set(scope, held);
    let index = held.indexOf(owner);
    if (index < 0) index = held.indexOf(null);
    if (index < 0) index = held.length;
    held[index] = owner;
    return index;
  };
  /** Held from mount to unmount. StrictMode lets go and takes it again, and React renders again if it got another. */
  const subscribe = () => {
    slot();
    return () => {
      const held = slots.get(scope);
      const index = held?.indexOf(owner) ?? -1;
      if (held && index >= 0) held[index] = null;
    };
  };
  return { slot, subscribe };
}

const onServer = () => 0;

export function useLayoutScope(scope: string): string {
  const [ticket] = useState(() => createTicket(scope));
  // Taken while rendering, so controls that mount together differ from their first frame, hydration included: the id
  // is not in the markup, so there is nothing to mismatch. The server never unmounts, so it takes none.
  const slot = useSyncExternalStore(ticket.subscribe, ticket.slot, typeof window === "undefined" ? onServer : ticket.slot);
  return `${scope}-${slot}`;
}
