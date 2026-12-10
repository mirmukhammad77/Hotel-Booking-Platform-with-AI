import { AppLink } from "@/shared/routing/app-link";

export function Brand() {
  return (
    <AppLink
      className="inline-flex items-center gap-2.5 text-[32px] leading-none font-semibold tracking-[-1.8px]"
      href="/hotels"
      aria-label="Haven home"
    >
      <svg
        className="h-9 w-8"
        viewBox="0 0 33 36"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 32V13L16.5 3 30 13v19M3 20h27M12 32V20m9 12V20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        haven<span className="text-[#bac894]">.</span>
      </span>
    </AppLink>
  );
}
