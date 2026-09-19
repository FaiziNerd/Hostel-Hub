import { cn } from "@/lib/utils";

export function StatusBlock({
  children,
  variant = "empty",
  className,
  title,
  action,
}: {
  children?: React.ReactNode;
  variant?: "empty" | "error" | "success" | "loading";
  className?: string;
  title?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const role = variant === "error" ? "alert" : variant === "success" ? "status" : undefined;
  return (
    <div
      role={role}
      aria-busy={variant === "loading" || undefined}
      className={cn(
        variant === "error" && "hh-error",
        variant === "empty" && "hh-empty",
        variant === "success" && "hh-success",
        variant === "loading" && "hh-empty",
        className,
      )}
    >
      {title && <p className="font-semibold tracking-[-0.02em] text-current">{title}</p>}
      {children && <div className={title ? "mt-1 text-sm leading-6" : ""}>{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
