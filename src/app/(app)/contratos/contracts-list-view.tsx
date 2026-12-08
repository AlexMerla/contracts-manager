"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileSearch, Search } from "lucide-react";

import type { ContractStatus, EventType, PaymentStatus } from "@/generated/prisma/client";
import { AvatarTile } from "@/components/avatar-tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TableFrame,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Money } from "@/components/money";
import { DeliveryStatus, hasPendingDelivery } from "@/components/delivery-status";
// Single source of truth for the payment vocabulary — re-exported from
// status-pill so the filter and the pill can never drift apart.
import { PAYMENT_STATUS_LABEL, StatusPill } from "@/components/status-pill";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";

export interface ContractRow {
  id: string;
  folio: string;
  clientName: string;
  eventType: EventType;
  eventDateLabel: string;
  contractStatus: ContractStatus;
  paymentStatus: PaymentStatus;
  /** `contracts.total`, the creation-time snapshot (spec §6.5). */
  total: number;
  /** "Anticipo acordado": the deposit agreed at creation. */
  deposit: number;
  balance: number;
  clientMobile: string | null;
  priceListId: string;
  priceListName: string;
  createdByName: string;
  /** public-precontract — true when this is a client-submitted pre-contract
   * (owned by the seeded "Cliente (web)" house user), compared by id rather
   * than by `createdByName` so renaming that user in /usuarios can never
   * silently drop the marker. */
  createdByHouseUser: boolean;
  // Spec §4.2 point 4 — the five post-confirmation pipeline flags, surfaced
  // in the list so an incomplete step is visible without opening the contract.
  imageGenerated: boolean;
  driveUploaded: boolean;
  calendarCreated: boolean;
  emailSent: boolean;
  /** Not a status column — see `DeliverySteps` in @/components/delivery-status. */
  hasClientEmail: boolean;
  whatsappSent: boolean;
  /** Not a status column — see `DeliverySteps` in @/components/delivery-status. */
  hasClientMobile: boolean;
}

export interface ContractsFilters {
  estado: string;
  q: string;
  tipoEvento: string;
  listaPrecios: string;
  estatusPago: string;
  pendientes: boolean;
}

const ALL = "todos";

// Tab order follows the contract lifecycle, not the enum's declaration order.
const STATUS_TABS: { value: string; label: string }[] = [
  { value: ALL, label: "Todos" },
  { value: "pre_contract", label: "Pre-contrato" },
  { value: "confirmed", label: "Confirmados" },
  { value: "completed", label: "Completados" },
  { value: "cancelled", label: "Cancelados" },
];

/** Share of the snapshot total already paid, 0-100. */
export function paidPercent(total: number, balance: number): number {
  if (total <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, ((total - balance) / total) * 100)));
}

interface ContractsListViewProps {
  contracts: ContractRow[];
  showCreatedBy: boolean;
  initialFilters: ContractsFilters;
}

export function ContractsListView({
  contracts,
  showCreatedBy,
  initialFilters,
}: ContractsListViewProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [estado, setEstado] = useState(initialFilters.estado);
  const [tipoEvento, setTipoEvento] = useState(initialFilters.tipoEvento);
  const [listaPrecios, setListaPrecios] = useState(initialFilters.listaPrecios);
  const [estatusPago, setEstatusPago] = useState(initialFilters.estatusPago);
  const [pendientes, setPendientes] = useState(initialFilters.pendientes);
  // Two states for search: `queryInput` is what the user sees (immediate),
  // `query` is what actually filters and hits the URL (debounced 300ms).
  // No debounce utility exists in the repo, so this is hand-rolled.
  const [queryInput, setQueryInput] = useState(initialFilters.q);
  const [query, setQuery] = useState(initialFilters.q);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(queryInput), 300);
    return () => clearTimeout(timer);
  }, [queryInput]);

  // `replace`, not `push` — filtering shouldn't fill the back-history.
  // `scroll: false` keeps the viewport put. Same pattern as the catalog's
  // price-list-switcher.
  useEffect(() => {
    const params = new URLSearchParams();
    if (estado !== ALL) params.set("estado", estado);
    if (query.trim()) params.set("q", query.trim());
    if (tipoEvento !== ALL) params.set("tipoEvento", tipoEvento);
    if (listaPrecios !== ALL) params.set("listaPrecios", listaPrecios);
    if (estatusPago !== ALL) params.set("estatusPago", estatusPago);
    if (pendientes) params.set("pendientes", "1");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [estado, query, tipoEvento, listaPrecios, estatusPago, pendientes, pathname, router]);

  // Counts come from the UNFILTERED array — a tab badge must show how many
  // contracts are in that state, not how many survive the other filters.
  const counts = useMemo(() => {
    const base: Record<string, number> = { [ALL]: contracts.length };
    for (const contract of contracts) {
      base[contract.contractStatus] = (base[contract.contractStatus] ?? 0) + 1;
    }
    return base;
  }, [contracts]);

  // eventType is now an `EventType` enum column, but the filter's options
  // still only list the values that actually appear among loaded contracts
  // — a distinct list derived from real data, not the full enum vocabulary.
  const eventTypeOptions = useMemo(
    () =>
      [...new Set(contracts.map((c) => c.eventType))].sort((a, b) =>
        a.localeCompare(b, "es-MX")
      ),
    [contracts]
  );

  const priceListOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const contract of contracts) {
      map.set(contract.priceListId, contract.priceListName);
    }
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "es-MX"));
  }, [contracts]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return contracts.filter((contract) => {
      if (estado !== ALL && contract.contractStatus !== estado) return false;
      if (tipoEvento !== ALL && contract.eventType !== tipoEvento) return false;
      if (listaPrecios !== ALL && contract.priceListId !== listaPrecios) return false;
      if (estatusPago !== ALL && contract.paymentStatus !== estatusPago) return false;
      if (pendientes && !hasPendingDelivery(contract)) return false;
      if (
        needle &&
        !contract.folio.toLowerCase().includes(needle) &&
        !contract.clientName.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [contracts, estado, tipoEvento, listaPrecios, estatusPago, pendientes, query]);

  // Count for the "Con pendientes" checkbox comes from the UNFILTERED array,
  // same rule as the tab counts above: it answers "how many need attention in
  // total", not "how many survive the filters I already applied".
  const pendingCount = useMemo(
    () => contracts.filter((contract) => hasPendingDelivery(contract)).length,
    [contracts]
  );

  // "Limpiar" resets the filter row but NOT the tab — the mockup treats the
  // active status tab and the filters as two separate concepts.
  const filtersDirty =
    queryInput !== "" ||
    tipoEvento !== ALL ||
    listaPrecios !== ALL ||
    estatusPago !== ALL ||
    pendientes;

  function clearFilters() {
    setQueryInput("");
    setQuery("");
    setTipoEvento(ALL);
    setListaPrecios(ALL);
    setEstatusPago(ALL);
    setPendientes(false);
  }

  const columnCount = showCreatedBy ? 9 : 8;
  const showingLabel = `Mostrando ${filtered.length} de ${contracts.length} contratos`;

  const eventTypeItems = {
    [ALL]: "Todos los eventos",
    ...Object.fromEntries(eventTypeOptions.map((option) => [option, EVENT_TYPE_LABEL[option]])),
  };

  const priceListItems = {
    [ALL]: "Todas las listas",
    ...Object.fromEntries(priceListOptions.map((option) => [option.id, option.name])),
  };

  const paymentStatusItems = {
    [ALL]: "Todos los pagos",
    ...Object.fromEntries(
      (Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map((status) => [
        status,
        PAYMENT_STATUS_LABEL[status],
      ])
    ),
  };

  return (
    <Tabs value={estado} onValueChange={(value) => setEstado(String(value))}>
      <TabsList variant="pill">
        {STATUS_TABS.map((tab) => (
          <TabsTab key={tab.value} value={tab.value} count={counts[tab.value] ?? 0}>
            {tab.label}
          </TabsTab>
        ))}
      </TabsList>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-72 max-w-full">
          <Icon
            icon={Search}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Buscar cliente o folio"
            aria-label="Buscar contratos"
            className="h-10.5 rounded-full pl-10"
          />
        </div>

        <Select
          items={eventTypeItems}
          value={tipoEvento}
          onValueChange={(value) => setTipoEvento(String(value))}
        >
          <SelectTrigger className="w-48" aria-label="Tipo de evento">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los eventos</SelectItem>
            {eventTypeOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {EVENT_TYPE_LABEL[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={priceListItems}
          value={listaPrecios}
          onValueChange={(value) => setListaPrecios(String(value))}
        >
          <SelectTrigger className="w-48" aria-label="Lista de precios">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas las listas</SelectItem>
            {priceListOptions.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={paymentStatusItems}
          value={estatusPago}
          onValueChange={(value) => setEstatusPago(String(value))}
        >
          <SelectTrigger className="w-48" aria-label="Estatus de pago">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos los pagos</SelectItem>
            {(Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map((status) => (
              <SelectItem key={status} value={status}>
                {PAYMENT_STATUS_LABEL[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* A checkbox, not a fifth Select: it's a yes/no cut across the same
            client-side array the other filters use, and the count tells the
            operator up front whether it's worth ticking. Hidden entirely when
            nothing is pending, so the healthy system shows no extra control. */}
        {pendingCount > 0 ? (
          <Label htmlFor="pendientes" className="font-normal">
            <Checkbox
              id="pendientes"
              checked={pendientes}
              onCheckedChange={(checked) => setPendientes(checked === true)}
            />
            Con pendientes ({pendingCount})
          </Label>
        ) : null}

        {filtersDirty ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Limpiar
          </Button>
        ) : null}
      </div>

      <TabsPanel value={estado}>
        <TableFrame>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Pagado</TableHead>
                <TableHead>Entrega</TableHead>
                <TableHead className="text-right">Anticipo acordado</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                {showCreatedBy && <TableHead>Creado por</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columnCount} className="p-0">
                    <EmptyState
                      icon={FileSearch}
                      title="Ningún contrato coincide con los filtros."
                      description="Ajuste la búsqueda o limpie los filtros para ver más resultados."
                    />
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <AvatarTile name={contract.clientName} />
                      <div className="flex min-w-0 flex-col leading-[1.3]">
                        <Link
                          href={`/contratos/${contract.id}`}
                          className="font-semibold hover:underline"
                        >
                          {contract.clientName}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          <span className="font-mono tabular-nums">{contract.folio}</span>
                          {contract.clientMobile ? ` · ${contract.clientMobile}` : ""}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground-soft">
                    {EVENT_TYPE_LABEL[contract.eventType]}
                  </TableCell>
                  <TableCell className="text-foreground-soft tabular-nums">
                    {contract.eventDateLabel}
                  </TableCell>
                  <TableCell>
                    <StatusPill kind="contrato" value={contract.contractStatus} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Progress
                        className="w-22"
                        tone="auto"
                        value={paidPercent(contract.total, contract.balance)}
                        aria-label={`Pagado de ${contract.clientName}`}
                      />
                      <span className="text-[13px] font-medium text-foreground-soft tabular-nums">
                        {paidPercent(contract.total, contract.balance)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DeliveryStatus
                      imageGenerated={contract.imageGenerated}
                      driveUploaded={contract.driveUploaded}
                      calendarCreated={contract.calendarCreated}
                      emailSent={contract.emailSent}
                      hasClientEmail={contract.hasClientEmail}
                      whatsappSent={contract.whatsappSent}
                      hasClientMobile={contract.hasClientMobile}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Money amount={contract.deposit} />
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <Money
                      amount={contract.balance}
                      tone={contract.balance > 0 ? "negative" : "muted"}
                    />
                  </TableCell>
                  {showCreatedBy && (
                    <TableCell>
                      <span className="flex items-center gap-1.5">
                        {contract.createdByName}
                        {contract.createdByHouseUser && (
                          <Badge variant="info">Creado por cliente</Badge>
                        )}
                      </span>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="border-t border-border-subtle px-6 py-3.5 text-[13px] text-muted-foreground">
            {showingLabel}
          </p>
        </TableFrame>
      </TabsPanel>
    </Tabs>
  );
}
