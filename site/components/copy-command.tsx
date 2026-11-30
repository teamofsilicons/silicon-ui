"use client";

import { CopyButton } from "@/registry/components/copy-button/copy-button";

/** A shell command with Silicon UI's copy button beside it. */
export function CopyCommand({ command, block = false }: { command: string; block?: boolean }) {
  return <span className="command" data-block={block || undefined}>
    <code><span className="command-prompt" aria-hidden="true">$</span>{command}</code>
    <CopyButton value={command} label="Copy command" iconOnly variant="plain" />
  </span>;
}
