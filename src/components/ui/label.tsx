"use client";

import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const labelVariants = cva(
  "flex items-center gap-2 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 truncate",
  {
    variants: {
      variant: {
        // Text thường
        default: "text-xs leading-none font-medium",
        title: "text-sm leading-normal font-normal",
        // Tiêu đề
        h1: "text-4xl leading-tight font-extrabold tracking-tight",
        h2: "text-3xl leading-tight font-semibold tracking-tight",
        h3: "text-2xl leading-snug font-semibold tracking-tight",
        h4: "text-xl leading-snug font-semibold tracking-tight",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> &
  VariantProps<typeof labelVariants>;

function Label({ className, variant, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(labelVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Label, labelVariants };
