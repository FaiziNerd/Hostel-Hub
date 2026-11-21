/**
 * Public contact details, set per deployment so they can change without a code edit.
 * Leave both empty and the site hides every contact line instead of showing
 * a placeholder.
 *
 *   NEXT_PUBLIC_CONTACT_EMAIL=hello@example.com
 *   NEXT_PUBLIC_CONTACT_WHATSAPP=+923001234567   (international format)
 */
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "";
const whatsapp = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.trim() || "";

export const siteContact = {
  email,
  whatsapp,
  /** wa.me wants digits only. */
  whatsappHref: whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}` : "",
  hasAny: Boolean(email || whatsapp),
};

export const siteCities = [
  { slug: "islamabad", name: "Islamabad" },
  { slug: "rawalpindi", name: "Rawalpindi" },
  { slug: "lahore", name: "Lahore" },
  { slug: "karachi", name: "Karachi" },
] as const;
