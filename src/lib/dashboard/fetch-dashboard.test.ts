import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { prisma } from "@/lib/prisma";
import { fetchDashboardContracts } from "@/lib/dashboard/fetch-dashboard";
import { buildDashboard } from "@/lib/dashboard/dashboard-data";

// Spec §5 against the real database: the dashboard query (including the new
// placeName field and the data behind "Cobranza en vivo") must stay scoped
// by createdById for a `normal` session.
describe("fetchDashboardContracts role scoping", () => {
  const priceListId = randomUUID();
  const ownerAId = randomUUID();
  const ownerBId = randomUUID();
  const contractAId = randomUUID();
  const contractBId = randomUUID();

  function sessionFor(userId: string, role: "super" | "normal") {
    return {
      user: { id: userId, role, name: "Test User", email: "test@example.com" },
      expires: new Date(Date.now() + 60_000).toISOString(),
    };
  }

  beforeAll(async () => {
    await prisma.priceList.create({ data: { id: priceListId, name: "Throwaway dashboard list" } });
    await prisma.user.createMany({
      data: [ownerAId, ownerBId].map((id, index) => ({
        id,
        name: `Throwaway Dashboard ${index}`,
        email: `throwaway-dashboard-${index}-${id}@example.com`,
        passwordHash: "unused-in-this-test",
        role: "normal" as const,
      })),
    });

    const base = {
      eventType: "wedding" as const,
      eventDate: new Date("2099-12-01"),
      subtotal: 1000,
      total: 1000,
      deposit: 200,
      balance: 800,
      contractStatus: "confirmed" as const,
      priceListId,
    };

    await prisma.contract.create({
      data: {
        ...base,
        id: contractAId,
        folio: "DASH-A",
        clientName: "Cliente A",
        placeName: "Salón A",
        viewerToken: randomUUID(),
        createdById: ownerAId,
      },
    });
    await prisma.contract.create({
      data: {
        ...base,
        id: contractBId,
        folio: "DASH-B",
        clientName: "Cliente B",
        placeName: "Salón B",
        viewerToken: randomUUID(),
        createdById: ownerBId,
      },
    });
  });

  afterAll(async () => {
    await prisma.contract.deleteMany({ where: { id: { in: [contractAId, contractBId] } } });
    await prisma.user.deleteMany({ where: { id: { in: [ownerAId, ownerBId] } } });
    await prisma.priceList.delete({ where: { id: priceListId } });
  });

  it("a normal session only gets its own contracts, with placeName", async () => {
    const rows = await fetchDashboardContracts(sessionFor(ownerAId, "normal"));

    expect(rows.map((row) => row.id)).toEqual([contractAId]);
    expect(rows[0]?.placeName).toBe("Salón A");
  });

  it("Cobranza en vivo never lists another user's contract for a normal session", async () => {
    const rows = await fetchDashboardContracts(sessionFor(ownerAId, "normal"));
    const data = buildDashboard(rows, "2026-12-08", false);

    expect(data.collection.map((row) => row.id)).toEqual([contractAId]);
  });

  it("a super session sees both owners' contracts", async () => {
    const rows = await fetchDashboardContracts(sessionFor(ownerAId, "super"));
    const ids = rows.map((row) => row.id);

    expect(ids).toContain(contractAId);
    expect(ids).toContain(contractBId);
  });
});
