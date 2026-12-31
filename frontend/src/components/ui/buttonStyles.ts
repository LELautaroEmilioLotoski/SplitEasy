import { classNames } from "../../utils/classNames";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 focus-visible:outline-brand-600",
  secondary:
    "bg-surface text-ink border border-line hover:bg-brand-50 hover:border-brand-200 focus-visible:outline-brand-600",
  ghost:
    "text-muted hover:bg-brand-50 hover:text-brand-700 dark:hover:text-brand-300 focus-visible:outline-brand-600",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-4.5 text-sm",
  lg: "min-h-12 px-6 text-base",
};

interface ButtonClassOptions {
  variant: ButtonVariant;
  size: ButtonSize;
  fullWidth: boolean;
  className?: string;
}

export function buttonClasses({ variant, size, fullWidth, className }: ButtonClassOptions): string {
  return classNames(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold",
    "transition-colors duration-200 ease-out",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    sizeClasses[size],
    fullWidth && "w-full",
    variantClasses[variant],
    className
  );
}
