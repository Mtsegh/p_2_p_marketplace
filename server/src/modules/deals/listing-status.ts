import type { Prisma } from "../../generated/prisma/client.js";

type Outcome = "COMPLETED" | "CANCELLED";

const LIVE_DEAL_STATUSES = ["ACCEPTED", "PAYMENT_PENDING", "DISPUTED"] as const;

/**
 * Keeps listing statuses consistent when a deal reaches a terminal state.
 * Every listing involved is the target plus any listings offered in a swap.
 *
 * Completion marks them SOLD/EXCHANGED. Cancellation returns RESERVED listings
 * to ACTIVE, but never overrides an admin removal or a different live deal.
 * Callers run this inside the same transaction as the deal transition.
 */
export async function finalizeDealListings(
  tx: Prisma.TransactionClient,
  dealId: string,
  outcome: Outcome,
): Promise<void> {
  const deal = await tx.deal.findUnique({
    where: { id: dealId },
    select: {
      id: true,
      type: true,
      listingId: true,
      offeredListings: { select: { listingId: true } },
    },
  });

  if (!deal) return;

  const listingIds = [
    ...new Set([deal.listingId, ...deal.offeredListings.map((item) => item.listingId)]),
  ];

  const listings = await tx.listing.findMany({
    where: { id: { in: listingIds } },
    select: { id: true, status: true },
  });

  for (const listing of listings) {
    // Admin moderation wins over deal-driven state changes.
    if (listing.status === "REMOVED") continue;

    if (outcome === "COMPLETED") {
      const next = deal.type === "SALE" ? "SOLD" : "EXCHANGED";

      await tx.listing.updateMany({
        where: { id: listing.id, status: "RESERVED" },
        data: { status: next },
      });
      continue;
    }

    if (listing.status !== "RESERVED") continue;

    const otherLiveDeal = await tx.deal.findFirst({
      where: {
        id: { not: deal.id },
        status: { in: [...LIVE_DEAL_STATUSES] },
        OR: [
          { listingId: listing.id },
          { offeredListings: { some: { listingId: listing.id } } },
        ],
      },
      select: { id: true },
    });

    if (otherLiveDeal) continue;

    await tx.listing.updateMany({
      where: { id: listing.id, status: "RESERVED" },
      data: { status: "ACTIVE" },
    });
  }
}
