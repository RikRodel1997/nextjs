import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap capitalize",
  {
    variants: {
      color: {
        default: "bg-primary text-primary-foreground",
        slate: "bg-slate-100 text-slate-700",
        blue: "bg-blue-100 text-blue-800",
        amber: "bg-amber-100 text-amber-800",
        violet: "bg-violet-100 text-violet-800",
        emerald: "bg-emerald-100 text-emerald-800",
        red: "bg-red-100 text-red-800",
        zinc: "bg-zinc-200 text-zinc-700",
      },
    },
    defaultVariants: {
      color: "default",
    },
  },
);

type BadgeColor = NonNullable<VariantProps<typeof badgeVariants>["color"]>;

function Badge({
  className,
  color,
  ...props
}: Omit<React.ComponentProps<"span">, "color"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ color }), className)} {...props} />;
}

export { Badge, type BadgeColor };
