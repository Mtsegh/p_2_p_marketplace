import { prisma } from "../../db/prisma.js";
import { logger } from "../../lib/logger.js";
import { notifyDealEvent } from "../notifications/deal-notifications.service.js";
import { testPaymentProvider } from "./payment.provider.js";
import { finalizeDealListings } from "../deals/listing-status.js";
import { invalidateCache } from "../../lib/cache.js";

/**
 * Finds deals whose secured funds have passed the escrow window and refunds
 * them automatically: refund via the gateway, mark the transaction REFUNDED,
 * move the deal to CANCELLED with a history entry, and record a REFUND ledger
 * entry. Each deal is processed once (status guard + unique ledger reference).
 *
 * This is called by a scheduler via a secret-protected endpoint; it is also
 * safe to call repeatedly.
 */
export async function processExpiredEscrows(now = new Date()) {
  const expired = await prisma.deal.findMany({
    where: {
      status: "PAYMENT_PENDING",
      escrowExpiresAt: { lte: now },
    },
    include: { transactions: true },
  });

  let processed = 0;

  for (const deal of expired) {
    const tx = deal.transactions[0];

    if (!tx) {
      continue;
    }

    await prisma.$transaction(async (db) => {
      // Lock the deal row, then re-check: concurrent escrow runs cannot both
      // refund the same payment.
      await db.$queryRaw`SELECT id FROM deals WHERE id = ${deal.id}::uuid FOR UPDATE`;

      const current = await db.deal.findUnique({ where: { id: deal.id } });

      if (!current || current.status !== "PAYMENT_PENDING") {
        return;
      }

      await testPaymentProvider.refund(
        tx.providerPaymentId,
        tx.amountCents,
        `refund:${deal.id}`,
      );

      await db.transaction.update({
        where: { id: tx.id },
        data: { status: "REFUNDED" },
      });

      await db.deal.update({
        where: { id: deal.id },
        data: { status: "CANCELLED" },
      });

      await db.dealHistory.create({
        data: {
          dealId: deal.id,
          fromStatus: "PAYMENT_PENDING",
          toStatus: "CANCELLED",
          note: "Escrow window expired; funds refunded to buyer",
        },
      });

      await finalizeDealListings(db, deal.id, "CANCELLED");

      const already = await db.ledgerEntry.findFirst({
        where: { transactionId: tx.id, reference: `refund:${deal.id}` },
      });

      if (!already) {
        await db.ledgerEntry.create({
          data: {
            transactionId: tx.id,
            type: "REFUND",
            amountCents: tx.amountCents,
            currency: tx.currency,
            reference: `refund:${deal.id}`,
          },
        });
      }
    });

    await invalidateCache("categories:v1");

    // Notify the buyer that the funds are back.
    try {
      const refundDeal = await prisma.deal.findUnique({
        where: { id: deal.id },
        select: { buyerId: true, listing: { select: { title: true } } },
      });

      if (refundDeal) {
        await notifyDealEvent({
          dealId: deal.id,
          event: "refund_issued",
          recipientId: refundDeal.buyerId,
          listingTitle: refundDeal.listing.title,
        });
      }
    } catch (error) {
      logger.error({ err: error }, "could not send refund notification");
    }

    processed += 1;
  }

  return { processed };
}
