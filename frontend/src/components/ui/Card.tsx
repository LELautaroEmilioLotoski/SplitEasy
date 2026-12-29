import type { HTMLAttributes } from "react";
import { classNames } from "../../utils/classNames";

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={classNames(
        "rounded-2xl border border-line bg-surface p-6 sm:p-8",
        className
      )}
      {...rest}
    />
  );
}
