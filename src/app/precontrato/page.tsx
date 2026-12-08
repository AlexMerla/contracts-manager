import type { Metadata } from "next";

import { getPublicPriceList } from "@/lib/contracts/public-price-list";
import { getDepositThresholds } from "@/lib/deposit-config";
import { prisma } from "@/lib/prisma";
import { isPublicPreContractEnabled } from "@/lib/public-precontract";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/page";
import { PageHero } from "@/components/page-hero";

import { PrecontractWizard } from "./precontract-wizard";
import { PrecontratoUnavailable } from "./unavailable";
import type { PublicCategory } from "./types";

// Spec §8.1 / §10 — the public pre-contract flow. `/precontrato` is FINAL,
// not a placeholder (confirmed by the user alongside the marketing-landing
// decision). Same isolation precedent as the read-only viewer
// (`src/app/contracts/view/[viewerToken]/page.tsx`): `force-dynamic`,
// `noindex` (this is a direct-link/QR funnel, not meant to be organically
// discovered), and registered in `src/proxy.ts`'s `PUBLIC_PREFIXES` —
// without that, the edge guard redirects every anonymous visitor to
// `/login` before this ever renders.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Arme su pedido | Todo con un Solo Proveedor",
  robots: { index: false, follow: false },
};

// Both the kill switches from @/lib/public-precontract's own docs land here:
// the env flag, and (independently) whether a `PriceList` is marked
// "pública". Either absence renders the SAME calm "no disponible" state —
// an anonymous visitor has no way to tell which one it was, which is the
// point (no internal configuration detail leaks through this page).
export default async function PrecontratoPage() {
  if (!isPublicPreContractEnabled()) {
    return <PrecontratoUnavailable />;
  }

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (!turnstileSiteKey) {
    console.error(
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY no está configurada — el flujo público de precontrato queda inactivo."
    );
    return <PrecontratoUnavailable />;
  }

  const priceList = await getPublicPriceList();
  if (!priceList) {
    return <PrecontratoUnavailable />;
  }

  const rawCategories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      packages: {
        where: { active: true },
        orderBy: { name: "asc" },
        include: {
          packageServices: { include: { service: true } },
          packagePrices: { where: { priceListId: priceList.id } },
        },
      },
    },
  });

  const categories: PublicCategory[] = rawCategories
    .map((category) => ({
      id: category.id,
      name: category.name,
      packages: category.packages
        // Skip packages with no price in the public list — otherwise this
        // page would offer something ./actions.ts then rejects (its own
        // "price presence" gate), the same rule page.tsx's internal-wizard
        // counterpart follows for its own price list.
        .filter((pkg) => pkg.packagePrices[0]?.price != null)
        .map((pkg) => ({
          id: pkg.id,
          name: pkg.name,
          description: pkg.description,
          categoryId: pkg.categoryId,
          categoryName: category.name,
          maxQuantity: pkg.maxQuantity,
          quantityUnit: pkg.quantityUnit,
          services: pkg.packageServices.map(({ service }) => ({
            id: service.id,
            name: service.name,
            options: Array.isArray(service.options) ? (service.options as string[]) : [],
          })),
          price: Number(pkg.packagePrices[0]?.price),
        })),
    }))
    .filter((category) => category.packages.length > 0);

  if (categories.length === 0) {
    return <PrecontratoUnavailable />;
  }

  const depositThresholds = getDepositThresholds();

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero above the step flow — presentational only, does not touch the
          cart/form step mechanics below. */}
      <Page className="pb-2 md:pb-4">
        <PageHero
          size="lg"
          eyebrow="Todo con un Solo Proveedor"
          title="Arme su paquete y reciba su precontrato en minutos"
          description="Elija los paquetes y servicios para su evento, complete sus datos y confirme: nosotros nos encargamos del resto."
          actions={
            <Button size="lg" render={<a href="#precontrato-wizard" />}>
              Comenzar
            </Button>
          }
        />
      </Page>

      {/* Cart/form step mechanics below are UNCHANGED by the hero — the
          anchor only scrolls to this id, nothing here affects wizard state
          or logic. */}
      <div id="precontrato-wizard">
        <PrecontractWizard
          categories={categories}
          priceListName={priceList.name}
          depositThresholds={depositThresholds}
          turnstileSiteKey={turnstileSiteKey}
        />
      </div>
    </main>
  );
}
