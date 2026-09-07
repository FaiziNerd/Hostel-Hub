export default function PrivacyPage() {
  return (
    <article className="prose prose-stone mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-forest)]">
        Privacy
      </h1>
      <p className="text-black/80">
        Hostel Hub is built for students discovering hostels without creating an account.
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-black/80">
        <li>
          <strong>Location:</strong> GPS is used only in your browser to search nearby hostels. We do
          not store a personal GPS profile.
        </li>
        <li>
          <strong>Anonymous analytics:</strong> A random session ID may log page views and contact
          clicks (Call / WhatsApp). These events are kept for about <strong>90 days</strong>, then
          deleted or aggregated.
        </li>
        <li>
          <strong>Owner contacts:</strong> Phone and WhatsApp numbers appear because hostel owners
          chose to list them. Owners can update contact details from their dashboard.
        </li>
        <li>
          <strong>Reviews:</strong> Name and email help reduce spam. Email addresses are not shown
          publicly.
        </li>
      </ul>
      <p className="mt-6 text-sm text-black/60">Last updated: September 2026</p>
    </article>
  );
}
