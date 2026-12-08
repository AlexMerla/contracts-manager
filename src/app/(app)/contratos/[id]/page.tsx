import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CircleAlert, Pencil } from "lucide-react";

import { auth } from "@/lib/auth";
import { scopeToOwner } from "@/lib/authorization";
import { contractViewerImagePath, tryContractViewerUrl } from "@/lib/app-url";
import { clientFacingImage } from "@/lib/contract-template/client-facing-variant";
import {
  CONTRACT_EDIT_BLOCK_MESSAGE,
  contractEditBlock,
  type ContractEditBlock,
} from "@/lib/contracts/contract-edit";
import { formatDateShort, toIsoDate } from "@/lib/dates";
import { EVENT_TYPE_LABEL } from "@/lib/event-type";
import { driveFileViewUrl } from "@/lib/google/drive";
import { PAYMENT_METHOD_LABEL } from "@/lib/payments/labels";
import { normalizeMexicanMobile } from "@/lib/phone";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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
import { Money } from "@/components/money";
import { StatusPill } from "@/components/status-pill";
import { DeliveryRow } from "@/components/delivery-row";
import { Page } from "@/components/page";
import { PageHero } from "@/components/page-hero";
import { ShowcaseCard } from "@/components/showcase-card";

import { CancelContractDialog } from "./cancel-contract-dialog";
import { CopyViewerLink } from "./copy-viewer-link";
import { NotesTab } from "./notes-tab";
import { PaymentsTab } from "./payments-tab";
import { RegisterPaymentDialog } from "./register-payment-dialog";
import { ResendMenu } from "./resend-menu";
import { RetryImageButton } from "./retry-image-button";
import { RetryStepButton } from "./retry-step-button";

// `eventTime` is a `@db.Time`; UTC avoids the local-timezone shift that would
// otherwise print the wrong hour (same hazard as `eventDate`, which goes
// through `formatDateShort`'s UTC reading).
const timeFormatter = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

const weekdayFormatter = new Intl.DateTimeFormat("es-MX", { weekday: "long", timeZone: "UTC" });

function weekdayLabel(date: Date): string {
  const name = weekdayFormatter.format(date);
  return `${name.charAt(0).toLocaleUpperCase("es-MX")}${name.slice(1)}`;
}

interface ContratoDetailPageProps {
  params: Promise<{ id: string }>;
  /** edit-precontract: `edicion=<block>` when the edit route refused a
   * non-editable contract. (The saved-edit reminder is a toast now.) */
  searchParams: Promise<{ edicion?: string }>;
}

function isEditBlock(value: string | undefined): value is ContractEditBlock {
  return value !== undefined && Object.hasOwn(CONTRACT_EDIT_BLOCK_MESSAGE, value);
}

// Spec §5: `normal` may only view a contract where `createdById = self`;
// `scopeToOwner` makes `findUnique` return `null` for a contract the
// session doesn't own, which this renders as a plain 404 — a `normal` user
// gets no signal that another user's contract even exists at that id.
export default async function ContratoDetailPage({
  params,
  searchParams,
}: ContratoDetailPageProps) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const { edicion } = await searchParams;

  const db = scopeToOwner(session);
  const contract = await db.contract.findUnique({
    where: { id },
    include: {
      contractPackages: true,
      contractServiceSelections: { include: { service: true } },
      createdBy: { select: { name: true } },
      priceList: { select: { name: true } },
      // Sprint 8 tasks 1-3: both tabs now read real data. Ordered
      // chronologically (oldest first) so each reads as a running ledger —
      // payments by folio-assignment order, notes newest-last like a log.
      payments: { orderBy: { createdAt: "asc" } },
      notes: { orderBy: { createdAt: "asc" }, include: { user: { select: { name: true } } } },
    },
  });

  if (!contract) {
    notFound();
  }

  const total = Number(contract.total);
  const eventDateLabel = formatDateShort(toIsoDate(contract.eventDate));
  const eventTimeLabel = contract.eventTime ? timeFormatter.format(contract.eventTime) : null;

  // Drives three things on this page: the Cancelación card's mode, and the
  // removal of BOTH "Registrar pago" triggers — `registerPayment` now rejects
  // a cancelled contract server-side (resolved Q3), so leaving the dialog
  // reachable would only offer a form that cannot succeed.
  const isCancelled = contract.contractStatus === "cancelled";
  // Spec §7: what the client is shown right now (`null` once cancelled) — the
  // "Ver" link below opens exactly that, through the public image route.
  const clientImage = clientFacingImage(contract.contractStatus);
  // highlevel-whatsapp: the same rule the send applies server-side — without
  // a valid Mexican mobile there is no WhatsApp to send or retry.
  const hasWhatsAppMobile =
    contract.clientMobile != null && normalizeMexicanMobile(contract.clientMobile) !== null;
  // Spec §5 editing rule. Ownership is already proven (this page 404s on a
  // contract the session cannot see), so editability is the only gate left.
  const isEditable = contractEditBlock(contract.contractStatus, contract.paymentStatus) === null;

  // Sprint 8 task 2 / spec "Live Balance Derivation": `contracts.total` is a
  // snapshot rewritten only by an edit (edit-precontract), never by a
  // payment; the amount actually collected is always the live SUM of
  // `payments`, never a stored column. The
  // displayed "saldo por cobrar" clamps at zero rather than going negative
  // on an accepted overpayment (design decision #6) — the row itself still
  // keeps the real amount paid.
  const totalPaid = contract.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const balanceDue = Math.max(0, total - totalPaid);
  const paidForDisplay = Math.min(totalPaid, total > 0 ? total : totalPaid);

  const viewerUrl = tryContractViewerUrl(contract.viewerToken);
  const paidPercent = total > 0 ? Math.round(Math.min(100, (totalPaid / total) * 100)) : 0;

  return (
    <Page>
      <PageHero
        back={{ href: "/contratos", label: "Contratos" }}
        eyebrow={
          <>
            Contrato <span className="font-mono tracking-normal tabular-nums">{contract.folio}</span>{" "}
            · {EVENT_TYPE_LABEL[contract.eventType]}
          </>
        }
        title={contract.clientName}
        meta={
          <>
            <StatusPill kind="contrato" value={contract.contractStatus} />
            <StatusPill kind="pago" value={contract.paymentStatus} />
            <span className="text-[17px] font-light text-foreground-soft">
              {weekdayLabel(contract.eventDate)} {eventDateLabel}
              {eventTimeLabel ? ` · ${eventTimeLabel}` : ""}
              {contract.placeName ? ` · ${contract.placeName}` : ""} · creado por{" "}
              {contract.createdBy.name}
            </span>
          </>
        }
        actions={
          <>
            <CopyViewerLink url={viewerUrl} compact />
            {/* Client-facing redelivery only. Drive/Calendar/image retries
                are NOT folded in here — they repair internal artefacts and
                sit on their own row in "Documento y respaldos". Hidden once
                cancelled: both channels refuse a cancelled contract
                server-side (spec §7 — no client-facing image). */}
            {!isCancelled && (
              <ResendMenu
                contractId={contract.id}
                hasEmail={Boolean(contract.clientEmail)}
                hasMobile={hasWhatsAppMobile}
              />
            )}
            {/* Spec §5 editing rule — hidden once settled or closed. */}
            {isEditable && (
              <Button
                variant="outline"
                size="lg"
                render={<Link href={`/contratos/${contract.id}/editar`} />}
              >
                <Icon icon={Pencil} />
                Editar
              </Button>
            )}
          </>
        }
      />

      {isEditBlock(edicion) && (
        <Alert tone="warning" icon={CircleAlert} title={CONTRACT_EDIT_BLOCK_MESSAGE[edicion]} />
      )}

      <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Tabs defaultValue="resumen">
            <TabsList variant="pill">
              <TabsTab value="resumen">Resumen</TabsTab>
              <TabsTab value="pagos" count={contract.payments.length}>
                Pagos
              </TabsTab>
              <TabsTab value="notas" count={contract.notes.length}>
                Notas
              </TabsTab>
            </TabsList>

            <TabsPanel value="resumen" className="flex flex-col gap-5">
              <Card>
                <CardHeader>
                  <CardTitle>Datos del contrato</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <DetailField label="Cliente" value={contract.clientName} />
                  <DetailField label="Tipo de evento" value={EVENT_TYPE_LABEL[contract.eventType]} />
                  <DetailField label="Festejado(s)" value={contract.celebrated} />
                  <DetailField label="Fecha del evento" value={eventDateLabel} />
                  <DetailField
                    label="Hora del evento"
                    value={eventTimeLabel}
                  />
                  <DetailField label="Lugar" value={contract.placeName} />
                  <DetailField label="Dirección del lugar" value={contract.placeAddress} />
                  <DetailField label="Teléfono" value={contract.clientPhone} />
                  <DetailField label="Celular" value={contract.clientMobile} />
                  <DetailField label="Correo" value={contract.clientEmail} />
                  <DetailField label="Dirección del cliente" value={contract.clientAddress} />
                  <DetailField label="Lista de precios" value={contract.priceList.name} />
                  <DetailField label="Creado por" value={contract.createdBy.name} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Servicios contratados</CardTitle>
                  <CardDescription>
                    Nombre y precio tomados del contrato al momento de crearse — no
                    reflejan cambios posteriores del catálogo (spec §6.5).
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <TableFrame>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Paquete</TableHead>
                          <TableHead className="text-right">Cantidad</TableHead>
                          <TableHead className="text-right">Precio unitario</TableHead>
                          <TableHead className="text-right">Importe</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contract.contractPackages.map((line) => (
                          <TableRow key={line.id}>
                            <TableCell>{line.nameSnapshot}</TableCell>
                            <TableCell className="text-right">{line.quantity}</TableCell>
                            <TableCell className="text-right">
                              <Money amount={Number(line.priceSnapshot)} />
                            </TableCell>
                            <TableCell className="text-right">
                              <Money amount={Number(line.priceSnapshot) * line.quantity} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableFrame>

                  {contract.contractServiceSelections.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <SectionLabel>Opciones de servicio elegidas</SectionLabel>
                      {contract.contractServiceSelections.map((selection) => (
                        <div
                          key={selection.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-muted-foreground">{selection.service.name}</span>
                          <span>{selection.selectedOption}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Anticipo and Saldo deliberately do NOT repeat here: the
                      sidebar's "Estado de cuenta" owns the money still owed
                      (derived live from SUM(payments)), and two places showing
                      the same figures is two places to drift. */}
                  <div className="flex flex-col gap-2 border-t pt-4">
                    <AmountRow label="Subtotal" amount={Number(contract.subtotal)} />
                    {contract.discount != null && (
                      <AmountRow label="Descuento" amount={-Number(contract.discount)} />
                    )}
                    {contract.extraCharge != null && (
                      <AmountRow label="Cargo extra" amount={Number(contract.extraCharge)} />
                    )}
                    <AmountRow label="Total" amount={total} emphasize />
                  </div>
                </CardContent>
              </Card>
            </TabsPanel>

            <TabsPanel value="pagos">
              <PaymentsTab
                contractId={contract.id}
                isCancelled={isCancelled}
                hasEmail={Boolean(contract.clientEmail)}
                hasMobile={hasWhatsAppMobile}
                payments={contract.payments.map((payment) => ({
                  id: payment.id,
                  folio: payment.folio,
                  paymentDate: payment.paymentDate,
                  concept: payment.concept,
                  method: payment.method,
                  amount: Number(payment.amount),
                  hasReceipt: payment.receiptSnapshot !== null,
                  receiptEmailSent: payment.receiptEmailSent,
                  receiptWhatsappSent: payment.receiptWhatsappSent,
                }))}
              />
            </TabsPanel>

            <TabsPanel value="notas">
              <NotesTab
                contractId={contract.id}
                notes={contract.notes.map((note) => ({
                  id: note.id,
                  text: note.text,
                  createdAt: note.createdAt,
                  authorName: note.user.name,
                }))}
              />
            </TabsPanel>
          </Tabs>
        </div>

        <aside className="flex flex-col gap-5">
          {balanceDue > 0 && (
            <Alert
              tone="warning"
              icon={CircleAlert}
              title="Saldo pendiente antes del evento"
              description={
                <>
                  Faltan <Money amount={balanceDue} /> y el evento es el {eventDateLabel}. Cobre el
                  saldo antes de esa fecha.
                </>
              }
            />
          )}

          {/* The page's ONE ShowcaseCard. Sprint 8 task 2 / spec "Live Balance
              Derivation": everything here derives from SUM(payments), never
              from the frozen `contracts.balance` snapshot. */}
          <ShowcaseCard eyebrow="Estado de cuenta">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm text-surface-inverse-muted">Saldo pendiente</span>
              <Money
                amount={balanceDue}
                className="font-heading text-[38px] leading-tight font-bold tracking-[-0.03em]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Progress
                surface="dark"
                tone="auto"
                value={Math.max(0, paidForDisplay)}
                max={total > 0 ? total : 1}
                aria-label="Cobrado del contrato"
                className="[&_[data-slot=progress-track]]:h-2.5"
              />
              <div className="flex justify-between gap-3 text-[13px] text-surface-inverse-muted tabular-nums">
                {total > 0 ? (
                  <>
                    <span>
                      Pagado <Money amount={totalPaid} /> · {paidPercent}%
                    </span>
                    <span>
                      Total <Money amount={total} />
                    </span>
                  </>
                ) : (
                  <span>El total del contrato es cero, no hay nada que cobrar.</span>
                )}
              </div>
            </div>

            {/* `paymentStatus` already encodes whether cumulative payments
                crossed `deposit` (pending = not yet; any other value =
                covered, per resolvePaymentStatus). */}
            <div className="flex items-center justify-between gap-2 text-[13px]">
              <span className="text-surface-inverse-muted">Anticipo acordado</span>
              <span className="flex items-center gap-2 tabular-nums">
                <Money amount={Number(contract.deposit)} className="font-semibold" />
                {contract.paymentStatus !== "pending" && (
                  <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold text-highlight-foreground">
                    Cubierto
                  </span>
                )}
              </span>
            </div>

            {contract.payments.length > 0 && (
              <ul className="flex flex-col gap-2.5 border-t border-surface-inverse-track pt-3.5">
                {contract.payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="flex flex-col">
                      <span className="font-mono text-xs text-surface-inverse-eyebrow">
                        {payment.folio}
                      </span>
                      <span className="text-surface-inverse-muted">
                        {formatDateShort(toIsoDate(payment.paymentDate))} ·{" "}
                        {PAYMENT_METHOD_LABEL[payment.method]}
                      </span>
                    </span>
                    <Money amount={Number(payment.amount)} className="font-semibold tabular-nums" />
                  </li>
                ))}
              </ul>
            )}

            {!isCancelled && (
              <RegisterPaymentDialog contractId={contract.id} balanceDue={balanceDue} />
            )}
          </ShowcaseCard>

          <Card>
            <CardHeader>
              <CardTitle>Documento y respaldos</CardTitle>
              <CardDescription>
                Cada paso que no se haya completado se reintenta desde su propia fila.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col">
              {/* Spec §4.2: a visual indicator plus a manual retry action for
                  an incomplete delivery step. Sprint-06 task 8's independence
                  rule still holds — each row reads its own status column, so a
                  contract with `driveUploaded = true` and `calendarCreated =
                  false` shows only the Calendar retry. */}
              <DeliveryRow
                label="Contrato generado (imagen)"
                state={contract.imageGenerated ? (clientImage ? "ok" : "idle") : "error"}
                note={
                  !contract.imageGenerated
                    ? "Pendiente"
                    : clientImage
                      ? "Generado"
                      : "No disponible"
                }
                action={
                  !contract.imageGenerated ? (
                    <RetryImageButton contractId={contract.id} label="Reintentar" />
                  ) : clientImage ? (
                    <LinkAction
                      href={contractViewerImagePath(
                        contract.viewerToken,
                        clientImage.variant,
                        contract.updatedAt
                      )}
                      label="Ver"
                    />
                  ) : null
                }
              />

              <DeliveryRow
                label="Respaldo en Google Drive"
                state={contract.driveUploaded ? "ok" : "error"}
                note={contract.driveUploaded ? "Subido" : "Pendiente"}
                action={
                  !contract.driveUploaded ? (
                    <RetryStepButton contractId={contract.id} step="drive" />
                  ) : contract.driveFileId ? (
                    <span className="flex items-center gap-3">
                      <LinkAction href={driveFileViewUrl(contract.driveFileId)} label="Abrir" />
                      {/* A contract created before the pre-contract pair
                          existed has no second file; its row simply omits
                          this link rather than offering a dead one. */}
                      {contract.preContractDriveFileId && (
                        <LinkAction
                          href={driveFileViewUrl(contract.preContractDriveFileId)}
                          label="Pre-contrato"
                        />
                      )}
                    </span>
                  ) : null
                }
              />

              <DeliveryRow
                label="Evento en Google Calendar"
                state={contract.calendarCreated ? "ok" : "error"}
                note={contract.calendarCreated ? "Creado" : "Pendiente"}
                action={
                  !contract.calendarCreated ? (
                    <RetryStepButton contractId={contract.id} step="calendar" />
                  ) : contract.calendarEventUrl ? (
                    <LinkAction href={contract.calendarEventUrl} label="Abrir" />
                  ) : null
                }
              />

              {/* highlevel-whatsapp: `whatsappSent` with its own retry, like
                  the rows above. "Enviado" means handed to the HighLevel
                  workflow; ru42 confirms the actual delivery. The retry is
                  hidden for a cancelled contract or a client with no valid
                  mobile (both refused server-side too). */}
              <DeliveryRow
                label="WhatsApp al cliente"
                state={!hasWhatsAppMobile ? "idle" : contract.whatsappSent ? "ok" : "error"}
                note={
                  !hasWhatsAppMobile
                    ? "Sin celular válido"
                    : contract.whatsappSent
                      ? "WhatsApp enviado. Se entregó a HighLevel; la entrega final se confirma en ru42."
                      : "WhatsApp pendiente"
                }
                action={
                  hasWhatsAppMobile && !contract.whatsappSent && !isCancelled ? (
                    <RetryStepButton contractId={contract.id} step="whatsapp" />
                  ) : null
                }
              />

              {/* Sprint 7 task 5 — unconditional, on every contract: the
                  manual fallback when WhatsApp cannot be sent (no valid
                  mobile, HighLevel down, client asks again). It must stay
                  visible and copyable, which is why the URL is printed in full
                  here and not only behind the hero's copy button. */}
              <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
                <span className="text-sm font-semibold">Enlace para el cliente</span>
                <CopyViewerLink url={viewerUrl} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cancelación</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {isCancelled ? (
                // Already cancelled: the card becomes the record of it. No
                // un-cancel control exists (resolved Q7) — reversal is a
                // manual DB operation, so offering nothing here is honest.
                <>
                  <p className="text-sm text-muted-foreground">
                    Este contrato está cancelado. El enlace del cliente ya no funciona y no
                    se pueden registrar más pagos.
                  </p>
                  <div className="flex flex-col gap-1">
                    <SectionLabel>Motivo registrado</SectionLabel>
                    <p className="text-sm">{contract.cancellationReason ?? "—"}</p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    Si el evento no se realizará, cancele el contrato indicando el motivo. El
                    historial se conserva.
                  </p>
                  {/* Spec §5 L106 (`Contracts — cancel | No | Yes`): only
                      `super` gets the real control. A `normal` session sees
                      the card exactly as inert as it was before this change —
                      a control that writes nothing must look like it writes
                      nothing — but now with the real reason: it is not
                      missing, it is not theirs. */}
                  {session.user.role === "super" ? (
                    <CancelContractDialog
                      contractId={contract.id}
                      isPaidInFull={contract.paymentStatus === "paid_in_full"}
                    />
                  ) : (
                    <>
                      <Button type="button" variant="destructive" disabled>
                        Cancelar contrato
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Solo un usuario con permisos de administrador puede cancelar un
                        contrato.
                      </p>
                    </>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </Page>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="text-xs font-semibold text-muted-foreground">{children}</span>;
}

function DetailField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <SectionLabel>{label}</SectionLabel>
      <span className="text-[15px] font-medium">{value ?? "—"}</span>
    </div>
  );
}

/** Text link for a DeliveryRow whose step is done (opens a Google-hosted or
 * app-hosted artefact in a new tab). `noreferrer` alongside `noopener` so the
 * Drive/Calendar URL never leaks this app's internal contract URL as a
 * referrer. */
function LinkAction({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sm font-semibold text-primary-ink hover:underline"
    >
      {label}
    </a>
  );
}

function AmountRow({
  label,
  amount,
  emphasize = false,
  tone,
}: {
  label: string;
  amount: number;
  emphasize?: boolean;
  tone?: "positive" | "negative" | "muted";
}) {
  return (
    <div
      className={
        emphasize
          ? "flex items-center justify-between border-t pt-2 text-sm font-semibold"
          : "flex items-center justify-between text-sm"
      }
    >
      <span className={emphasize ? "" : "text-muted-foreground"}>{label}</span>
      <Money amount={amount} tone={tone} />
    </div>
  );
}
