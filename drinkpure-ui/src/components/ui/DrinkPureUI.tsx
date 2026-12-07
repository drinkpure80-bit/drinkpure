import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "ghost" | "onDark";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground border-transparent hover:bg-brand-hover",
  outline: "bg-transparent text-primary border-primary hover:bg-brand-soft",
  ghost: "bg-transparent text-primary border-transparent hover:bg-brand-soft",
  onDark: "bg-background text-navy border-transparent hover:bg-brand-soft",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  className,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[10px] border-2 font-medium leading-none tracking-wide transition-all duration-150 hover:-translate-y-px disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: "info" | "popular" | "success";
  className?: string;
}

export function Badge({ children, variant = "info", className }: BadgeProps) {
  const styles =
    variant === "popular"
      ? "bg-highlight text-navy"
      : variant === "success"
        ? "bg-success-soft text-success"
        : "bg-brand-tint text-brand-hover";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider",
        styles,
        className,
      )}
    >
      {children}
    </span>
  );
}

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-border-subtle bg-card p-6 shadow-[var(--shadow-dp-sm)]",
        interactive &&
          "transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-dp-md)]",
        className,
      )}
      {...props}
    />
  );
}
