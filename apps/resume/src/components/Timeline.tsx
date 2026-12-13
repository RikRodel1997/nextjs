import type { ReactNode } from "react";

type TimelineProps = {
  children: ReactNode;
};

export function Timeline({ children }: TimelineProps) {
  return <ol className="ml-1.5 mt-1">{children}</ol>;
}

type TimelineItemProps = {
  variant?: "major" | "minor";
  children: ReactNode;
};

const dotVariants = {
  major: "top-[3.5px] -left-[4.5px] size-2 bg-[#8a7d63]",
  minor: "top-[4.5px] -left-[3.5px] size-1.5 border border-[#8a7d63] bg-white",
} as const;

const spacingVariants = {
  major: "pb-5",
  minor: "pb-3",
} as const;

/**
 * One step on the rail. Each item draws its own segment of the rail
 * (left border); the last item's segment is hidden so the line stops
 * at the final dot.
 */
export function TimelineItem({ variant = "major", children }: TimelineItemProps) {
  return (
    <li
      className={`relative border-l border-[#C5BBA8] pl-4 ${spacingVariants[variant]} break-inside-avoid last:border-l-transparent last:pb-0`}
    >
      <span aria-hidden className={`absolute rounded-full ${dotVariants[variant]}`} />
      {children}
    </li>
  );
}
