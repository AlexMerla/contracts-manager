import { PageHero } from "@/components/page-hero";

// Spec §10 / sprint-07 task 1: the single generic response for an unknown
// token, a malformed token, and a cancelled contract. It deliberately says
// nothing about whether the link ever existed — a prober learns the same
// thing from every token they try. Scoped to this route segment so the
// client sees Spanish, client-facing copy instead of the admin 404.
export default function ContractViewerNotFound() {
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
