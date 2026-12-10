import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export function EditorField({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-5 space-y-2">
      <Label htmlFor={id} className="text-xs font-medium">
        {label}
      </Label>
      {children}
      {(error || hint) && (
        <p
          id={`${id}-description`}
          className={
            error
              ? "text-xs text-destructive"
              : "text-xs leading-5 text-muted-foreground"
          }
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
