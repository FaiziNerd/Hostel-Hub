import { cn } from "@/lib/utils";

const widths = {
  content: "max-w-6xl",
  dashboard: "max-w-6xl",
  wide: "max-w-6xl",
  marketing: "max-w-6xl",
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
  return <div className={cn("hh-page", widths[width], className)}>{children}</div>;
}

export function PageHeader({
  title,
  lede,
  actions,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col items-stretch gap-6">
      <div className="min-w-0">
        <h1 className="hh-page-title">{title}</h1>
        {lede && <p className="hh-page-lede">{lede}</p>}
      </div>
      {actions}
    </header>
  );
}
