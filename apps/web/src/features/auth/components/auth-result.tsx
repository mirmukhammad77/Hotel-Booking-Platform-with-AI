import type { ReactNode } from "react";
import { Icon } from "@/shared/ui/icon";

export function AuthResult({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="mb-7 grid size-14 place-items-center rounded-full border bg-secondary text-primary">
        <Icon name="check" className="size-6" />
      </div>
      <p className="mb-3 text-[9px] font-semibold tracking-[1.8px] text-primary/75">
        {eyebrow}
      </p>
      <h2 className="font-serif text-[42px] leading-tight tracking-[-1.5px] text-foreground">
        {title}
      </h2>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      {children}
    </>
  );
}
