import { AvatarTile } from "@/components/avatar-tile";
import { Money } from "@/components/money";
import { ShowcaseCard } from "@/components/showcase-card";
import { Progress } from "@/components/ui/progress";
import type { CollectionProgressRow, MonthlyRevenue } from "@/lib/dashboard/dashboard-data";
import { monthNameOfKey } from "@/lib/dates";

const percentFormatter = new Intl.NumberFormat("es-MX", {
  maximumFractionDigits: 0,
  signDisplay: "exceptZero",
});

interface CollectionShowcaseProps {
  monthKey: string;
  revenue: MonthlyRevenue;
  rows: readonly CollectionProgressRow[];
}

/**
 * The page's ONE ShowcaseCard (docs/design-system.md): cash collected this
 * month, its delta against the previous month, and the soonest confirmed
 * contracts that still owe money (decision Q1).
 */
export function CollectionShowcase({ monthKey, revenue, rows }: CollectionShowcaseProps) {
  return (
    <ShowcaseCard
      eyebrow="Cobranza en vivo"
      className="gap-[18px]"
      aside={
        revenue.deltaPercent === null ? null : (
          <span className="rounded-full bg-highlight px-3 py-1.25 text-xs font-semibold whitespace-nowrap text-highlight-foreground">
            {percentFormatter.format(revenue.deltaPercent)}% vs. {monthNameOfKey(revenue.previousMonthKey)}
          </span>
        )
      }
    >
      <p className="font-heading text-4xl font-bold tracking-[-0.03em] tabular-nums">
        <Money amount={revenue.current} />{" "}
        <span className="font-sans text-base font-light tracking-normal text-surface-inverse-muted">
          cobrado en {monthNameOfKey(monthKey)}
        </span>
      </p>

      {rows.length === 0 ? (
        <p className="text-sm text-surface-inverse-muted">
          Ningún contrato confirmado tiene saldo pendiente con evento próximo.
        </p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3">
              <AvatarTile name={row.clientName} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex justify-between gap-2">
                  <span className="truncate text-sm font-medium">{row.clientName}</span>
                  <span className="shrink-0 text-[13px] text-surface-inverse-muted tabular-nums">
                    <Money amount={row.collected} /> de <Money amount={row.total} />
                  </span>
                </div>
                <Progress
                  surface="dark"
                  tone="auto"
                  value={row.percent}
                  aria-label={`Cobrado de ${row.clientName}`}
                />
              </div>
              <span className="w-10 text-right text-[13px] font-semibold tabular-nums">
                {row.percent}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </ShowcaseCard>
  );
}
