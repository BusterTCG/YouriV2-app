// @vitest-environment node
//
// Règlement du déficit par l'artiste (Stan 2026-12-23, portage KN) — parcours
// complet sur une vraie base SQLite temporaire, jamais la base de dev.

import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("@/lib/auth/users", () => ({
  requireUser: vi.fn(async () => ({ id: "test", name: "Test" })),
  getCurrentUser: vi.fn(async () => null),
}));

const dir = mkdtempSync(path.join(os.tmpdir(), "youri-refund-"));
const url = `file:${path.join(dir, "test.db").replace(/\\/g, "/")}`;
process.env.DATABASE_URL = url;

let prisma: (typeof import("@/lib/db"))["prisma"];
let AM: typeof import("@/lib/actions/artist-movements");
let getArtistAccount: (typeof import("@/lib/finance/artist-account-server"))["getArtistAccount"];

function ok(res: { ok: boolean; error?: string }) {
  if (!res.ok) throw new Error(res.error);
}

beforeAll(async () => {
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
  ({ prisma } = await import("@/lib/db"));
  // Garde-fou : la base ouverte est bien la base temporaire.
  const files = await prisma.$queryRawUnsafe<Array<{ file: string }>>("PRAGMA database_list");
  expect(files[0].file.replace(/\\/g, "/")).toContain(dir.replace(/\\/g, "/"));
  AM = await import("@/lib/actions/artist-movements");
  ({ getArtistAccount } = await import("@/lib/finance/artist-account-server"));
}, 120_000);

afterAll(async () => {
  await prisma?.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

describe("règlement du déficit par l'artiste (Stan 2026-12-23)", () => {
  it("solde la date en déficit quand le compte revient à zéro ; partiel ou suppression : à solder", async () => {
    const { recomputeProductionFinancials } = await import("@/lib/finance/show-financials");
    // Cas réel : 3 mois soldés par un versement trop élevé, puis un mois à -4 €.
    const artist = await prisma.artist.create({ data: { name: "Artiste déficit", slug: "artiste-deficit" } });
    const prod = await prisma.production.create({
      data: { artistId: artist.id, name: "Résidence test", artistShareKind: "PROD_EXE", prodExePct: 15 },
    });
    const mk = (date: string, revenue: number, cost = 0) =>
      prisma.deal.create({
        data: {
          productionId: prod.id,
          title: "Petite salle",
          category: "PROD_EXE",
          status: "CONFIRME",
          date: new Date(`${date}T12:00:00Z`),
          productionLines: {
            create: [
              { kind: "REVENUE", label: "RECETTE_HT", amount: revenue, paymentStatus: "PAID" },
              ...(cost ? [{ kind: "COST" as const, label: "AUTRE" as const, amount: cost, paymentStatus: "PAID" as const }] : []),
            ],
          },
        },
      });
    const a = await mk("2026-01-10", 150);
    const b = await mk("2026-02-10", 151.92);
    const c = await mk("2026-03-10", 180);
    const loss = await mk("2026-04-10", 184, 160);
    await recomputeProductionFinancials(prod.id);
    const settledOf = async () => (await prisma.deal.findUniqueOrThrow({ where: { id: loss.id } })).settledMovementId;
    const pay = (amount: number) =>
      AM.addArtistMovement({ productionId: prod.id, kind: "REFUND", amount, date: new Date("2026-04-20T12:00:00Z") });

    ok(
      await AM.settleDatesWithPayment({
        productionId: prod.id,
        dealIds: [a.id, b.id, c.id],
        amount: 500,
        date: new Date("2026-04-01T12:00:00Z"),
      }),
    );
    expect((await getArtistAccount(prod.id, Date.now())).balance).toBe(-95.08);

    // Règlement partiel : la date reste à solder.
    ok(await pay(50));
    expect(await settledOf()).toBeNull();

    // Le reste : compte à zéro, date soldée par ce versement.
    ok(await pay(45.08));
    let acc = await getArtistAccount(prod.id, Date.now());
    expect(acc.balance).toBe(0);
    const last = acc.movements.find((m) => m.amount === 45.08)!;
    expect(await settledOf()).toBe(last.id);
    expect(last.settledLabels).toHaveLength(1);

    // Suppression : la date est rouverte, le déficit réapparaît.
    ok(await AM.deleteArtistMovement(last.id));
    expect(await settledOf()).toBeNull();
    acc = await getArtistAccount(prod.id, Date.now());
    expect(acc.balance).toBe(-45.08);
  });
});
