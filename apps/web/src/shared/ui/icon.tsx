import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

const icons = {
  arrow: ArrowRight,
  check: Check,
  eye: Eye,
  "eye-off": EyeOff,
  lock: LockKeyhole,
  mail: Mail,
  user: UserRound,
  spark: Sparkles,
  pin: MapPin,
};

export function Icon({
  name,
  className,
  ...props
}: LucideProps & { name: keyof typeof icons }) {
  const Component = icons[name];
  return (
    <Component
      {...props}
      className={cn("size-5 shrink-0", className)}
      strokeWidth={1.6}
      aria-hidden="true"
    />
  );
}
