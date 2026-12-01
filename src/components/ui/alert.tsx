import { cn } from "@/lib/cn";

type AlertProps = {
  tone?: "error" | "success";
  children: React.ReactNode;
};

/** Melding bovenaan een formulier. Wordt voorgelezen door screenreaders. */
export function Alert({ tone = "error", children }: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md px-4 py-3 text-sm",
        tone === "error" ? "bg-danger-muted text-danger" : "bg-success-muted text-success",
      )}
    >
      {children}
    </div>
  );
}
