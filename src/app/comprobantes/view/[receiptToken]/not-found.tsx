import { PageHero } from "@/components/page-hero";

// payment-receipt R5 / spec §10: the one generic response for an unknown
// token, a malformed one, a cancelled contract and a payment with no receipt.
// Same copy as the contract viewer's not-found — a prober learns nothing,
// including which of the two public viewers a token belonged to.
export default function ReceiptViewerNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-col px-5 py-20 md:px-10">
      <PageHero
        eyebrow="Todo con un Solo Proveedor"
        title="Este enlace no está disponible"
        description="Revise que el enlace esté completo o solicítenos uno nuevo."
      />
    </main>
  );
}
