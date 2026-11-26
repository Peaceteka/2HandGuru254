-- Stock per listing: each paid order takes one unit; the listing leaves the storefront at 0.
ALTER TABLE "Listing" ADD COLUMN "quantity" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "Order" ADD COLUMN "stockReserved" BOOLEAN NOT NULL DEFAULT false;

-- Backfill: orders that already hold or consumed the item, and listings already taken.
UPDATE "Order" SET "stockReserved" = true WHERE "status" IN ('PAID_HELD', 'DISPATCHED', 'DELIVERED_CONFIRMED', 'DISPUTED', 'RELEASED');
UPDATE "Listing" SET "quantity" = 0 WHERE "status" IN ('RESERVED', 'SOLD');
