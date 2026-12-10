import { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function HotelImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const valid = src && /^https?:\/\//i.test(src) && src !== failedSrc;
  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      {valid ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 text-primary/50">
          <Building2 className="size-10" strokeWidth={1} />
          <span className="text-xs">A new place to discover</span>
        </div>
      )}
    </div>
  );
}
