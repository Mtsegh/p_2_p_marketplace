"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  acceptDeal,
  cancelDeal,
  DEAL_STATUS_LABELS,
  formatDealAmount,
  rejectDeal,
  type Deal,
  type DealStatus,
} from "@/lib/deals-api";

const STATUS_TONE: Record<DealStatus, BadgeTone> = {
  PROPOSED: "warning",
  ACCEPTED: "success",
  REJECTED: "danger",
  CANCELLED: "neutral",
  PAYMENT_PENDING: "info",
  COMPLETED: "success",
  DISPUTED: "danger",
  RESOLVED: "info",
};

/**
 * A single deal in the list. Shows the counterparty, listing, status, price,
 * and the state-machine actions available to the current user.
 */
export function DealCard({
  deal,
  onChanged,
}: {
  deal: Deal;
  onChanged: () => void;
}) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "accept" | "reject" | "cancel" | null
  >(null);

  if (!user) {
    return null;
  }

  const isSeller = deal.sellerId === user.id;
  const isBuyer = deal.buyerId === user.id;

  async function act(action: () => Promise<Deal>) {
    setBusy(true);
    setError(null);

    try {
      await action();
      onChanged();
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const actionLabels = {
    accept: "Accept this offer",
    reject: "Reject this offer",
    cancel: "Cancel your offer",
  } as const;

  const consequences = {
    accept: "The deal will be accepted and the listing reserved.",
    reject: "The seller will be told that this offer was declined.",
    cancel: "Your offer will be withdrawn and cannot be restored.",
  } as const;

  function confirmAction() {
    if (!pendingAction) return;

    const action = pendingAction;
    setPendingAction(null);

    if (action === "accept") void act(() => acceptDeal(deal.id));
    else if (action === "reject") void act(() => rejectDeal(deal.id));
    else void act(() => cancelDeal(deal.id));
  }

  return (
    <>
      <article className="rounded-lg border border-line bg-surface p-5">
      {error ? <Alert tone="danger" title="Action failed">{error}</Alert> : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/listings/${deal.listingId}`}
            className="font-medium hover:underline"
          >
            {deal.listingTitle}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {isBuyer
              ? `Seller: ${deal.sellerDisplayName}`
              : `Buyer: ${deal.buyerDisplayName}`}
          </p>
          {deal.type === "EXCHANGE" && deal.offeredListings.length > 0 ? (
            <p className="mt-1 text-xs text-muted">
              Offers: {deal.offeredListings.map((item) => item.listingTitle).join(", ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="font-semibold">
            {formatDealAmount(deal.amountCents, deal.currency)}
          </span>
          <Badge tone={STATUS_TONE[deal.status]}>
            {DEAL_STATUS_LABELS[deal.status]}
          </Badge>
        </div>
      </div>

      {deal.status === "PROPOSED" ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {isSeller ? (
            <>
              <Button
                size="sm"
                loading={busy}
                disabled={busy}
                onClick={() => setPendingAction("accept")}
              >
                Accept
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={busy}
                disabled={busy}
                onClick={() => setPendingAction("reject")}
              >
                Reject
              </Button>
            </>
          ) : null}
          {isBuyer ? (
            <Button
              size="sm"
              variant="secondary"
              loading={busy}
              disabled={busy}
              onClick={() => setPendingAction("cancel")}
            >
              Cancel proposal
            </Button>
          ) : null}
        </div>
      ) : null}

      <Link
        href={`/deals/${deal.id}`}
        className="mt-4 inline-block text-sm text-muted underline underline-offset-2 hover:text-foreground"
      >
        View history
      </Link>
      </article>

      <ConfirmDialog
        open={pendingAction !== null}
        title={pendingAction ? actionLabels[pendingAction] : ""}
        confirmLabel={pendingAction ? actionLabels[pendingAction] : "Confirm"}
        variant={pendingAction === "reject" || pendingAction === "cancel" ? "danger" : "primary"}
        loading={busy}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmAction}
      >
        <p>
          Item: <strong>{deal.listingTitle}</strong>
        </p>
        <p>
          Amount: {formatDealAmount(deal.amountCents, deal.currency)}
        </p>
        <p>
          Other party:{" "}
          {isBuyer ? deal.sellerDisplayName : deal.buyerDisplayName}
        </p>
        <p className="mt-2">
          {pendingAction ? consequences[pendingAction] : ""}
        </p>
      </ConfirmDialog>
    </>
  );
}
