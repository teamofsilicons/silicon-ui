import { useState } from "react";
import { Bug, CheckCircle2, Circle, CircleDashed, Lightbulb, ListChecks, Sparkles } from "lucide-react";

import { Chip, ChipButton, type ChipProps, type ChipTone, type ChipVariant } from "@/registry/components/chip/chip";
import { defineDemo } from "../lib/demo";

const row = { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", justifyContent: "center" } as const;
const grid = { display: "grid", gap: 10, justifyItems: "center" } as const;
const tones: ChipTone[] = ["neutral", "blue", "violet", "green", "amber", "orange", "coral", "rose"];
const variants: ChipVariant[] = ["tint", "outline", "ring", "quiet"];
const label = (tone: ChipTone) => tone[0]!.toUpperCase() + tone.slice(1);

/** Filter chips: press to include a type, again to leave it out. */
function Filters() {
  const types = [
    { value: "feature", label: "Feature", tone: "violet", icon: <Sparkles /> },
    { value: "bug", label: "Bug", tone: "coral", icon: <Bug /> },
    { value: "task", label: "Task", tone: "blue", icon: <ListChecks /> },
    { value: "idea", label: "Idea", tone: "amber", icon: <Lightbulb /> },
  ] as const;
  const [on, setOn] = useState<string[]>(["feature", "bug"]);
  return <div style={row} role="group" aria-label="Show types">
    {types.map(type => {
      const pressed = on.includes(type.value);
      return <ChipButton key={type.value} tone={pressed ? type.tone : "neutral"} variant={pressed ? "tint" : "ring"} icon={type.icon} aria-pressed={pressed}
        onClick={() => setOn(list => pressed ? list.filter(value => value !== type.value) : [...list, type.value])}>{type.label}</ChipButton>;
    })}
  </div>;
}

export default defineDemo<ChipProps>({
  component: Chip,
  props: { children: "In progress", tone: "blue", shape: "soft", icon: <CircleDashed /> },
  hideControls: ["icon"],
  examples: [
    {
      title: "Tones and variants",
      description: "Eight tones (the accent palette, with a neutral grey) in four looks: tint, outline (the tint and a hairline), ring (the hairline alone, for labels that sit back) and quiet (no box).",
      render: () => <div style={grid}>
        {variants.map(variant => <div key={variant} style={row}>
          {tones.map(tone => <Chip key={tone} tone={tone} variant={variant} icon={<Circle />}>{label(tone)}</Chip>)}
        </div>)}
      </div>,
    },
    {
      title: "Sizes",
      description: "20, 24, 28 and 32px. Everything comes from the height: the icon sits in a square well, the end has a little more room than the start, and 24 and 32 match the xs and sm controls beside them.",
      render: () => <div style={grid}>
        {([20, 24, 28, 32] as const).map(size => <div key={size} style={row}>
          <Chip size={size} tone="green" icon={<CheckCircle2 />}>Done</Chip>
          <Chip size={size} tone="green">Done</Chip>
          <Chip size={size} tone="green" icon={<CheckCircle2 />} iconOnly>Done</Chip>
          <Chip size={size} tone="green" shape="pill" icon={<CheckCircle2 />}>Done</Chip>
        </div>)}
      </div>,
    },
    {
      title: "As filters",
      description: "ChipButton is a chip you can press: here a filter, with aria-pressed. It can also open a picker that sets the chip's value.",
      render: () => <Filters />,
    },
  ],
  usage: `<Chip tone="blue" icon={<CircleDashed />}>In progress</Chip>
<Chip size={20} tone="coral" variant="outline">Bug</Chip>
<Chip tone="green" icon={<CheckCircle2 />} iconOnly>Done</Chip>   // a square; "Done" is its name
<ChipButton tone="violet" icon={<Sparkles />} aria-pressed={on} onClick={toggle}>Feature</ChipButton>`,
});
