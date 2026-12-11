import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 text-base font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-mic-gold text-night hover:bg-[#ffc94a]",
        secondary:
          "border border-paper/20 bg-studio text-paper hover:border-paper/40",
        ghost: "bg-transparent text-paper hover:bg-paper/10",
        danger: "bg-on-air text-paper hover:bg-[#d93a40]",
        violet: "bg-dance-violet text-night hover:brightness-110",
      },
      size: {
        default: "min-h-11 px-5",
        sm: "min-h-10 px-4 text-sm",
        lg: "min-h-12 px-6 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
