import { ApiError } from "./api";

/** Known API codes mapped to plain language for end users. */
const MESSAGES: Record<string, string> = {
  EMAIL_NOT_VERIFIED: "Confirm your email address before continuing.",
  LISTING_NOT_AVAILABLE: "This item is no longer available.",
  LISTING_IN_DEAL: "This item is part of an active deal.",
  INVALID_TRANSITION: "This deal has changed. Reload to see its current state.",
  INVALID_STATUS: "This action is no longer available for this deal.",
  PROPOSAL_EXISTS: "You already have an offer on this item.",
  PAYOUT_NOT_ONBOARDED: "Set up payouts before accepting a paid deal.",
  RATE_LIMITED: "Too many attempts. Wait a moment and try again.",
  UNAUTHENTICATED: "Sign in and try again.",
  FORBIDDEN: "You do not have access to this action.",
};

/**
 * Never render raw API text. Unknown codes get a generic, actionable message
 * rather than internal error detail.
 */
export function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    return (
      MESSAGES[error.code] ??
      "We could not complete that request. Please try again."
    );
  }

  return "Check your connection and try again.";
}
