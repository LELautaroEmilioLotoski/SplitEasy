import { classNames } from "../../utils/classNames";

export function inputClasses(hasError: boolean): string {
  return classNames(
    "block w-full rounded-xl border-0 bg-surface px-4 text-base text-ink ring-1 ring-inset",
    "placeholder:text-slate-400 transition-shadow duration-200 ease-out",
    "focus:outline-none focus:ring-2 focus:ring-inset",
    "disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted",
    hasError ? "ring-rose-400 focus:ring-rose-600" : "ring-line focus:ring-brand-600"
  );
}
