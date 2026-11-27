import type { DealStatus, DealType } from "@/lib/deals-api";

const STEPS = ["Proposed", "Accepted", "Funds secured", "Handoff", "Completed"];

function currentStep(status: DealStatus): number {
  switch (status) {
    case "PROPOSED":
      return 0;
    case "ACCEPTED":
      return 1;
    case "PAYMENT_PENDING":
      return 2;
    case "DISPUTED":
      return 3;
    case "COMPLETED":
    case "RESOLVED":
      return 4;
    default:
      return -1;
  }
}

function nextActions(
  status: DealStatus,
  isBuyer: boolean,
  type: DealType,
): { mine: string; other: string } {
  switch (status) {
    case "PROPOSED":
      return isBuyer
        ? {
            mine: "Waiting for the seller to review your offer.",
            other: "The seller needs to accept or reject your offer.",
          }
        : {
            mine: "Review the offer and accept or reject it.",
            other: "The buyer is waiting for your decision.",
          };
    case "ACCEPTED":
      return isBuyer
        ? {
            mine: "Pay now to secure the funds and start the handoff.",
            other: "The seller is waiting for your payment.",
          }
        : {
            mine: "Waiting for the buyer to secure the funds.",
            other: "The buyer needs to complete payment.",
          };
    case "PAYMENT_PENDING":
      return type === "EXCHANGE"
        ? {
            mine: "Confirm when you have handed over your item.",
            other: "The other party must also confirm the handoff.",
          }
        : isBuyer
          ? {
              mine: "Inspect the item, then reveal the code to the seller.",
              other: "The seller is waiting for the handoff code.",
            }
          : {
              mine: "Enter the buyer's code once they have inspected the item.",
              other: "The buyer needs to reveal the handoff code.",
            };
    case "DISPUTED":
      return {
        mine: "An admin is reviewing the dispute. Funds are frozen.",
        other: "An admin is reviewing the dispute.",
      };
    case "COMPLETED":
      return {
        mine: "This deal is complete. You can leave a review below.",
        other: "This deal is complete.",
      };
    case "RESOLVED":
      return {
        mine: "The dispute has been resolved.",
        other: "The dispute has been resolved.",
      };
    default:
      return {
        mine: "This deal has ended.",
        other: "This deal has ended.",
      };
  }
}

/** Persistent progress indicator and role-aware next-action copy. */
export function DealStepper({
  status,
  isBuyer,
  type,
}: {
  status: DealStatus;
  isBuyer: boolean;
  type: DealType;
}) {
  const step = currentStep(status);
  const actions = nextActions(status, isBuyer, type);
  const labels =
    type === "EXCHANGE"
      ? [...STEPS.slice(0, 2), "Ready for handoff", "Both confirm", "Completed"]
      : STEPS;

  return (
    <section aria-label="Deal progress" className="mt-5 border-t border-line pt-4">
      <ol className="flex flex-wrap gap-2">
        {labels.map((label, index) => {
          const done = step > index;
          const active = step === index;

          return (
            <li
              key={label}
              aria-current={active ? "step" : undefined}
              className={`rounded-full px-3 py-1 text-xs ${
                done
                  ? "bg-success/10 text-success"
                  : active
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-raised text-muted"
              }`}
            >
              {done ? <span aria-hidden="true">✓ </span> : null}
              {label}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-foreground">{actions.mine}</p>
      <p className="mt-1 text-sm text-muted">{actions.other}</p>
    </section>
  );
}
