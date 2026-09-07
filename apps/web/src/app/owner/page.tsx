import Link from "next/link";

export default function OwnerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-forest)]">
        List your hostel
      </h1>
      <p className="mt-3 text-lg text-black/75">
        Free listings for Islamabad owners. Students reach you by Call or WhatsApp — no booking fees
        in MVP.
      </p>
      <ul className="mt-6 space-y-2 text-black/80">
        <li>• Create an owner account via API (`POST /api/v1/auth/owner/register`)</li>
        <li>• Add hostel with city, map pin, gender policy, and photos</li>
        <li>• Get a Verified badge after admin review</li>
      </ul>
      <p className="mt-6 text-sm text-black/60">
        Full owner dashboard UI ships next — API endpoints are already available. See{" "}
        <Link href="/discover" className="underline">
          Discover
        </Link>{" "}
        for the student experience.
      </p>
    </div>
  );
}
