import { Link, Outlet } from "react-router-dom";
import { ThemeToggle } from "../components/theme/ThemeToggle";
import { ButtonLink } from "../components/ui/ButtonLink";

export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg font-display text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-brand-50 text-base font-bold text-brand-700 ring-1 ring-inset ring-brand-200 dark:text-brand-300"
            >
              ÷
            </span>
            SplitEasy
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ButtonLink to="/groups/new">Crear grupo</ButtonLink>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <p className="mx-auto max-w-4xl px-5 py-7 text-sm text-muted sm:px-8">
          SplitEasy · Dividí gastos en grupo sin vueltas.
        </p>
      </footer>
    </div>
  );
}
