import * as React from "react";
import { cn } from "@/frontend/lib/utils";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  tone?: "warm" | "white" | "cream";
  containerClassName?: string;
}

const toneClasses: Record<NonNullable<SectionProps["tone"]>, string> = {
  warm: "bg-warm-white",
  white: "bg-surface",
  cream: "bg-cream-alt",
};

export function Section({
  tone = "warm",
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-14 sm:py-20", toneClasses[tone], className)}
      {...props}
    >
      <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", containerClassName)}>
        {children}
      </div>
    </section>
  );
}
