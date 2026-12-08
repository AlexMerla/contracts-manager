import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { auth } from "@/lib/auth";
import { scopeToOwner } from "@/lib/authorization";
import { HOUSE_USER_EMAIL } from "@/lib/contracts/house-user";
import { formatDateShort, toIsoDate } from "@/lib/dates";
import { normalizeMexicanMobile } from "@/lib/phone";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Page } from "@/components/page";
import { PageHero } from "@/components/page-hero";

import { ContractsListView, type ContractRow } from "./contracts-list-view";

interface ContratosPageProps {
  // Same `searchParams` pattern as catalogo/page.tsx. Read only to seed the
  // client view's initial state — filtering itself is client-side.
  searchParams: Promise<{
    estado?: string;
    q?: string;
    tipoEvento?: string;
    listaPrecios?: string;
    estatusPago?: string;
    pendientes?: string;
  }>;
}

// Spec §5: `normal` sees only contracts where `createdById = self`, `super`
// sees all. Enforced at the data-access layer via `scopeToOwner` (not just
// by hiding rows in the UI) — sprint-04 task 8's "a normal user's list never
// includes another user's contracts". The tabs/filters below operate on the
// array this query already scoped, so they add no authorization surface.
export default async function ContratosPage({ searchParams }: ContratosPageProps) {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const db = scopeToOwner(session);
  const contracts = await db.contract.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true } },
      priceList: { select: { name: true } },
    },
  });

  // public-precontract: looked up by id, not name — a `super` renaming the
  // house user in /usuarios must not silently break this marker. A direct,
  // non-throwing query (not `getHouseUserId()`) so a missing house-user row
  // degrades to "no contract is client-created" instead of 500ing the whole
  // list.
  const houseUser = await prisma.user.findUnique({
    where: { email: HOUSE_USER_EMAIL },
    select: { id: true },
  });

  // Decimal is not serializable across the RSC boundary -> Number().
  // eventDate is formatted here, not on the client, so the server's ICU is
  // the only one that ever runs (no hydration locale mismatch).
  const rows: ContractRow[] = contracts.map((contract) => ({
    id: contract.id,
    folio: contract.folio,
    clientName: contract.clientName,
    eventType: contract.eventType,
    eventDateLabel: formatDateShort(toIsoDate(contract.eventDate)),
    contractStatus: contract.contractStatus,
    paymentStatus: contract.paymentStatus,
    total: Number(contract.total),
    deposit: Number(contract.deposit),
    balance: Number(contract.balance),
    clientMobile: contract.clientMobile?.trim() || null,
    priceListId: contract.priceListId,
    priceListName: contract.priceList.name,
    createdByName: contract.createdBy.name,
    createdByHouseUser: houseUser != null && contract.createdById === houseUser.id,
    // Spec §4.2 point 4. Already selected by the unqualified `findMany` above
    // — these are plain scalar columns on `contracts`, no join, no migration.
    imageGenerated: contract.imageGenerated,
    driveUploaded: contract.driveUploaded,
    calendarCreated: contract.calendarCreated,
    emailSent: contract.emailSent,
    // Not a status column: a contract with no `clientEmail` has no email
    // step at all, so it must not be counted as pending (see `DeliverySteps`).
    hasClientEmail: contract.clientEmail != null && contract.clientEmail.trim() !== "",
    whatsappSent: contract.whatsappSent,
    // Same rule as `hasClientEmail`: no valid mobile, no WhatsApp step.
    hasClientMobile:
      contract.clientMobile != null && normalizeMexicanMobile(contract.clientMobile) !== null,
  }));

  const { estado, q, tipoEvento, listaPrecios, estatusPago, pendientes } = await searchParams;

  const isSuper = session.user.role === "super";

  return (
    <Page>
      <PageHero
        eyebrow={`${rows.length} ${rows.length === 1 ? "contrato" : "contratos"}`}
        title="Contratos"
        description={
          isSuper
            ? "Busque, filtre y dé seguimiento a cada contrato del sistema y sus pagos."
            : "Busque, filtre y dé seguimiento a sus contratos y sus pagos."
        }
        actions={
          <Button size="lg" render={<Link href="/contratos/nuevo" />}>
            <Icon icon={Plus} className="size-4" />
            Nuevo contrato
          </Button>
        }
      />
      <ContractsListView
        contracts={rows}
        showCreatedBy={isSuper}
        initialFilters={{
          estado: estado ?? "todos",
          q: q ?? "",
          tipoEvento: tipoEvento ?? "todos",
          listaPrecios: listaPrecios ?? "todos",
          estatusPago: estatusPago ?? "todos",
          pendientes: pendientes === "1",
        }}
      />
    </Page>
  );
}
