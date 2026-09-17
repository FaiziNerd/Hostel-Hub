import { cn } from "@/lib/utils";

export function StatusBlock({
  children,
  variant = "empty",
  className,
}: {
  children: React.ReactNode;
  variant?: "empty" | "error" | "success";
  className?: string;
}) {
  const role = variant === "error" ? "alert" : variant === "success" ? "status" : undefined;
  return (
    <div
      role={role}
      className={cn(
        variant === "error" && "hh-error",
        variant === "empty" && "hh-empty",
        variant === "success" && "hh-success",
        className,
      )}
    >
      {children}
    </div>
  );
}
