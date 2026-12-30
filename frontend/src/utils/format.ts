const moneyFormatter = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const percentageFormatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatMoney(cents: number): string {
  return moneyFormatter.format(cents / 100);
}

export function formatPercentage(value: number): string {
  return `${percentageFormatter.format(value)} %`;
}

export function formatExpenseDate(value: string): string {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return dateFormatter.format(new Date(year, month - 1, day));
}

export function formatBasisPoints(basisPoints: number): string {
  const whole = Math.floor(basisPoints / 100);
  const fraction = basisPoints % 100;

  if (fraction === 0) {
    return String(whole);
  }

  return `${whole},${String(fraction).padStart(2, "0").replace(/0$/, "")}`;
}

export function getTodayIsoDate(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

export function formatTimestampDate(value: string): string {
  return dateFormatter.format(new Date(value));
}