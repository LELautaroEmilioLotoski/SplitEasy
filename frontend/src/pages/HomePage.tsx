import { ButtonLink } from "../components/ui/ButtonLink";
import { buttonClasses } from "../components/ui/buttonStyles";
import { Card } from "../components/ui/Card";

const benefits = [
  {
    title: "Sin registro",
    description:
      "Creás el grupo y compartís un enlace. Quien lo reciba puede ver y cargar gastos desde el celular.",
  },
  {
    title: "Cuentas exactas",
    description:
      "Los importes se manejan en centavos y el reparto siempre suma exactamente lo que se pagó.",
  },
  {
    title: "Pocos pagos",
    description: "Calculamos quién le paga a quién para dejar todo saldado con pocas transferencias.",
  },
];

const steps = [
  { title: "Creá el grupo", description: "Poné un nombre y sumá a quienes participan." },
  {
    title: "Cargá los gastos",
    description: "Indicá quién pagó y cómo se reparte: en partes iguales o por porcentajes.",
  },
  {
    title: "Mirá los saldos",
    description: "Ves cuánto puso cada uno y cuánto le corresponde, siempre al día.",
  },
  {
    title: "Saldá las cuentas",
    description: "Te mostramos las transferencias y tildás cada pago cuando se hace.",
  },
];

const exampleBalances = [
  { name: "Ana", amount: "+ $ 5.000", className: "text-emerald-700 dark:text-emerald-400" },
  { name: "Bruno", amount: "− $ 1.000", className: "text-rose-700 dark:text-rose-400" },
  { name: "Carla", amount: "− $ 4.000", className: "text-rose-700 dark:text-rose-400" },
];

export function HomePage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div className="space-y-5">
          <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 ring-1 ring-inset ring-brand-200 dark:text-brand-300">
            Gratis y sin registro
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
            Dividí los gastos del grupo sin hacer cuentas
          </h1>
          <p className="text-lg text-slate-600">
            Viajes, salidas o la casa compartida: cargá lo que gastó cada uno y SplitEasy te dice quién le debe
            a quién.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/groups/new" size="lg">
              Crear grupo
            </ButtonLink>
            <a
              href="#como-funciona"
              className={buttonClasses({ variant: "secondary", size: "lg", fullWidth: false })}
            >
              Cómo funciona
            </a>
          </div>
        </div>

        <Card className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Así se ve el resultado</p>
            <h2 className="text-xl font-bold">Cena del viernes</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {exampleBalances.map((balance) => (
              <li key={balance.name} className="flex items-center justify-between py-3">
                <span className="font-medium">{balance.name}</span>
                <span className={`font-semibold ${balance.className}`}>{balance.amount}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200 dark:bg-amber-950 dark:text-amber-100 dark:ring-amber-800">
            <p className="font-semibold">Para dejar todo saldado</p>
            <p className="mt-1">Carla le paga $ 4.000 a Ana y Bruno le paga $ 1.000 a Ana.</p>
          </div>
        </Card>
      </section>

      <section aria-labelledby="beneficios" className="space-y-6">
        <h2 id="beneficios" className="text-2xl font-bold sm:text-3xl">
          Pensado para que nadie salga perdiendo
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {benefits.map((benefit) => (
            <Card key={benefit.title} className="space-y-2">
              <h3 className="text-lg font-semibold">{benefit.title}</h3>
              <p className="text-slate-600">{benefit.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="space-y-6">
        <h2 id="como-funciona-titulo" className="text-2xl font-bold sm:text-3xl">
          Cómo funciona
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 rounded-2xl bg-surface p-5 ring-1 ring-slate-200">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600 font-display font-bold text-white"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-slate-600">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl bg-brand-50 p-8 text-center ring-1 ring-inset ring-brand-200 sm:p-12">
        <h2 className="text-2xl font-bold sm:text-3xl">¿Listo para ordenar las cuentas?</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-600">
          Armá tu grupo en menos de un minuto y compartí el enlace con los demás.
        </p>
        <div className="mt-6">
          <ButtonLink to="/groups/new" size="lg">
            Crear grupo
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}