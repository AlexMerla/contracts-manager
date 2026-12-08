import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { prisma } from "@/lib/prisma";

import { fetchCalendarContracts } from "./fetch-calendar-contracts";

// Spec §5 against the real database: the calendar query (including the new
// folio / placeName / total / balance fields) stays scoped by createdById.
describe("fetchCalendarContracts role scoping", () => {
  const priceListId = randomUUID();
  const ownerAId = randomUUID();
  const ownerBId = randomUUID();
  const contractAId = randomUUID();
  const contractBId = randomUUID();
  const bounds = { gte: new Date("2099-12-01"), lt: new Date("2100-01-01") };

  function sessionFor(userId: string, role: "super" | "normal") {
    return {
      user: { id: userId, role, name: "Test User", email: "test@example.com" },
      expires: new Date(Date.now() + 60_000).toISOString(),
    };
  }

  beforeAll(async () => {
    await prisma.priceList.create({ data: { id: priceListId, name: "Throwaway calendar list" } });
    await prisma.user.createMany({
      data: [ownerAId, ownerBId].map((id, index) => ({
        id,
        name: `Throwaway Calendar ${index}`,
        email: `throwaway-calendar-${index}-${id}@example.com`,
        passwordHash: "unused-in-this-test",
        role: "normal" as const,
      })),
    });

    const base = {
      eventType: "wedding" as const,
      eventDate: new Date("2099-12-05"),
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
        folio: "CAL-A",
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
        folio: "CAL-B",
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

  it("a normal session only gets its own events, with the summary fields", async () => {
    const rows = await fetchCalendarContracts(sessionFor(ownerAId, "normal"), bounds);
    expect(rows.map((row) => row.id)).toEqual([contractAId]);
    expect(rows[0]?.folio).toBe("CAL-A");
    expect(rows[0]?.placeName).toBe("Salón A");
    expect(Number(rows[0]?.balance)).toBe(800);
  });

  it("a super session sees every owner's events", async () => {
    const rows = await fetchCalendarContracts(sessionFor(randomUUID(), "super"), bounds);
    const ids = rows.map((row) => row.id);
    expect(ids).toContain(contractAId);
    expect(ids).toContain(contractBId);
  });
});
