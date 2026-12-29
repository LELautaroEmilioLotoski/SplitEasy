import { classNames } from "../../utils/classNames";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={classNames("animate-pulse rounded-lg bg-slate-200/80", className)}
    />
  );
}
