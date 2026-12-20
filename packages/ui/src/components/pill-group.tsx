"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "cn";

type PillGroupProps = RadioGroup.Props & {
  options: readonly { value: string; label: string }[];
};

function PillGroup({ options, className, ...props }: PillGroupProps) {
  return (
    <RadioGroup data-slot="pill-group" className={cn("flex flex-wrap gap-1", className)} {...props}>
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          data-slot="pill"
          className="rounded-full border bg-background px-3 py-1 text-xs capitalize outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground"
        >
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

export { PillGroup };
