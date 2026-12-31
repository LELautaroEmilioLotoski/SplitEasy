import type { ReactNode } from "react";
import { classNames } from "../../utils/classNames";

type AlertVariant = "error" | "success" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}

const variantClasses: Record<AlertVariant, string> = {
  error: "bg-rose-50 text-rose-900 ring-rose-200 dark:bg-rose-950 dark:text-rose-100 dark:ring-rose-800",
  success: "bg-brand-50 text-brand-900 ring-brand-200 dark:text-brand-300",
  info: "bg-canvas text-ink ring-line",
};

export function Alert({ variant = "error", title, children, action }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={classNames(
        "rounded-xl px-4 py-3.5 text-sm leading-relaxed ring-1 ring-inset",
        variantClasses[variant]
      )}
    >
      {title && <p className="font-semibold">{title}</p>}
      <div className={classNames(title && "mt-1")}>{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
