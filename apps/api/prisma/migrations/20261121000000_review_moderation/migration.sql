-- New public reviews start hidden until a moderator approves them.
-- Existing rows keep their current is_approved value.
ALTER TABLE "reviews" ALTER COLUMN "is_approved" SET DEFAULT false;

-- Lookup for "has this email already reviewed this hostel?"
CREATE INDEX IF NOT EXISTS "reviews_hostel_id_author_email_idx"
ON "reviews" ("hostel_id", "author_email");
