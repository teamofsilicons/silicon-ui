import { useState } from "react";
import { CalendarDays, CalendarRange, Calendar, CalendarClock } from "lucide-react";

function CompactExample() {
  const [mode, setMode] = useState("edit");
  return <SegmentedControl size="xs" label="Mode" value={mode} onValueChange={setMode} options={[{ value: "edit", label: "Edit" }, { value: "read", label: "Read" }]} />;
}

import SegmentedControl, { type SegmentedControlProps } from "@/registry/components/segmented-control/segmented-control";
import { defineDemo } from "../lib/demo";

const options = [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }];
// The props panel's "icons" switch: the same options, each with an icon before its label.
const icons = { day: <CalendarClock />, week: <CalendarRange />, month: <CalendarDays />, year: <Calendar /> } as const;

export default defineDemo<SegmentedControlProps & { icons?: boolean }>({
  props: { label: "Range", options, icons: false },
  hideControls: ["value", "label"],
  Preview: ({ props: { icons: withIcons, ...props } }) => {
    const [value, setValue] = useState("week");
    const shown = withIcons ? (props.options ?? options).map(option => ({ ...option, icon: icons[option.value as keyof typeof icons] })) : props.options;
    return <SegmentedControl {...props} options={shown} value={value} onValueChange={next => { setValue(next); props.onValueChange?.(next); }} />;
  },
  examples: [
    {
      title: "Compact (experimental)",
      description: "size=\"xs\": 24px segments for a toolbar, such as an Edit/Read toggle.",
      render: () => <CompactExample />,
    },
  ],
  usage: `const [range, setRange] = useState("week");

<SegmentedControl
  label="Range"
  value={range}
  onValueChange={setRange}
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ]}
/>`,
});
