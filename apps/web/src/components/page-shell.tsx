import { cn } from "@/lib/utils";

const widths = {
  content: "max-w-6xl",
  dashboard: "max-w-6xl",
  wide: "max-w-7xl",
  marketing: "max-w-7xl",
  auth: "max-w-lg",
} as const;

export function PageShell({
  children,
  width = "wide",
  className,
}: {
  children: React.ReactNode;
  width?: keyof typeof widths;
  className?: string;
}) {
  return <div className={cn("hh-page hh-inner-page", widths[width], className)}>{children}</div>;
}

export function PageHeader({
  title,
  lede,
  actions,
  eyebrow,
  size = "app",
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  size?: "app" | "hero";
}) {
  return (
    <header className="hh-page-header mb-8 flex flex-col items-stretch gap-6">
      <div className="min-w-0">
        {eyebrow && <div className="mb-3 text-sm font-semibold text-[var(--color-brand-mid)]">{eyebrow}</div>}
        <h1 className={size === "hero" ? "hh-page-title" : "hh-app-title"}>{title}</h1>
        {lede && <p className="hh-page-lede">{lede}</p>}
      </div>
      {actions}
    </header>
  );
}
