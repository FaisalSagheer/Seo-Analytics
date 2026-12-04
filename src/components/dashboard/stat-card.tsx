import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Delta } from "@/components/dashboard/delta";

/**
 * One number with its label. Placed side by side in a grid, stat cards join into a single
 * ledger-style strip (see the [data-stat] rule in globals.css).
 */
export function StatCard({
  label,
  value,
  delta,
  deltaSuffix,
  deltaDigits,
  hint,
}: {
  label: string;
  value: string;
  delta?: number | null;
  deltaSuffix?: string;
  deltaDigits?: number;
  hint?: string;
}) {
  return (
    <Card size="sm" data-stat className="py-4">
      <CardHeader className="gap-2 px-4">
        <CardDescription className="text-[0.7rem] font-medium tracking-[0.12em] uppercase">{label}</CardDescription>
        <CardTitle className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-serif text-4xl leading-none font-normal tabular-nums group-data-[size=sm]/card:text-4xl">
          {value}
          {delta !== undefined && (
            <span className="font-sans text-sm">
              <Delta value={delta} suffix={deltaSuffix} digits={deltaDigits} />
            </span>
          )}
        </CardTitle>
        {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
      </CardHeader>
    </Card>
  );
}
