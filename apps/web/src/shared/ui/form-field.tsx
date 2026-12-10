import type { InputHTMLAttributes, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

export function FormField({
  label,
  error,
  hint,
  icon,
  action,
  id,
  ...props
}: Props) {
  const descriptionId = `${id}-description`;
  return (
    <div className="mb-5 space-y-2">
      <Label htmlFor={id} className="text-xs font-medium text-foreground/80">
        {label}
      </Label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted-foreground [&>svg]:size-4">
            {icon}
          </span>
        )}
        <Input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? descriptionId : undefined}
          className="h-12 rounded-md bg-card pr-12 pl-10 text-sm shadow-none md:text-sm"
        />
        {action && (
          <span className="absolute inset-y-0 right-1.5 flex items-center">
            {action}
          </span>
        )}
      </div>
      {(error || hint) && (
        <p
          id={descriptionId}
          className={
            error
              ? "text-xs leading-relaxed text-destructive"
              : "text-[11px] leading-relaxed text-muted-foreground"
          }
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
