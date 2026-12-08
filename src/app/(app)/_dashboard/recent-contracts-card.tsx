import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { AvatarTile } from "@/components/avatar-tile";
import { Money } from "@/components/money";
import { StatusPill } from "@/components/status-pill";
import type { DashboardContract } from "@/lib/dashboard/dashboard-data";
import { formatDateShort } from "@/lib/dates";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";

/**
 * The mockup prints folios as `CT-0412`. Real folios are a plain 5-digit
 * zero-padded number (`03142`) per design-system §3's 2026-09-19 correction
 * — "always display the folio verbatim as stored". The doc wins over the
 * mockup; do not reintroduce the prefix.
 */
export function RecentContractsCard({ rows }: { rows: readonly DashboardContract[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[22px]">Contratos recientes</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" render={<Link href="/contratos" />}>
            Ver todos
            <ArrowRight />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Evento</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="p-0">
                  <EmptyState
                    icon={FileText}
                    title="Todavía no hay contratos."
                    description="Cree el primer contrato para verlo aquí."
                    action={
                      <Button size="sm" render={<Link href="/contratos/nuevo" />}>
                        Nuevo contrato
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ) : null}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <AvatarTile name={row.clientName} />
                    <div className="flex min-w-0 flex-col leading-[1.3]">
                      <Link href={`/contratos/${row.id}`} className="font-semibold hover:underline">
                        {row.clientName}
                      </Link>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {row.folio}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-foreground-soft">{EVENT_TYPE_LABEL[row.eventType]}</TableCell>
                <TableCell className="text-foreground-soft tabular-nums">
                  {formatDateShort(row.eventDateIso)}
                </TableCell>
                <TableCell>
                  <StatusPill kind="contrato" value={row.contractStatus} />
                </TableCell>
                <TableCell className="text-right font-semibold">
                  <Money amount={row.total} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
