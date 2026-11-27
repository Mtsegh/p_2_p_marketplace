-- Prices and deal amounts carry their ISO 4217 currency explicitly.
-- Existing rows are priced in USD, so that is the safe default.

ALTER TABLE "listings" ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "deals" ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';
