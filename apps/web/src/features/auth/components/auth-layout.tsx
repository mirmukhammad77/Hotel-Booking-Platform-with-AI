import type { ReactNode } from "react";
import { Brand } from "@/shared/ui/brand";
import { Icon } from "@/shared/ui/icon";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh grid-cols-1 gap-0 min-[801px]:grid-cols-[minmax(0,1fr)_minmax(410px,1fr)] min-[801px]:gap-4 min-[801px]:p-4 xl:grid-cols-2">
      <aside
        className="relative isolate hidden min-h-[740px] flex-col overflow-hidden rounded-xl bg-[#3c594d] text-white min-[801px]:flex"
        aria-label="A little inspiration for your next stay"
      >
        <div
          className="absolute inset-0 -z-10 bg-[#638279] bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85')",
          }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#0d251d]/35 via-[#0d231b]/40 to-[#0d231b]/85" />
        <div className="flex items-center justify-between gap-6 p-7 lg:p-9">
          <Brand />
          <span className="hidden max-w-40 text-right text-[10px] leading-5 tracking-wide opacity-90 xl:block">
            A little closer to somewhere special
          </span>
        </div>
        <div className="mt-auto px-8 pt-24 pb-14 xl:px-13 xl:pb-16">
          <div className="mb-7 flex items-center gap-2.5 text-[9px] font-medium tracking-[2px]">
            <span className="size-1.5 rounded-full bg-[#c5d4a7]" />
            THE ART OF GETTING AWAY
          </div>
          <h1 className="font-serif text-[48px] leading-[1.12] font-normal tracking-[-2px] xl:text-[clamp(48px,4.1vw,69px)]">
            Good places.
            <br />
            Great memories.
            <br />
            <em className="text-[#e1e8cc]">Your next chapter.</em>
          </h1>
          <p className="mt-6 text-[13px] leading-6 text-white/90">
            Find a stay that feels like you.
            <br />
            We’ll take care of the possibilities.
          </p>
          <div className="mt-10 flex items-center gap-2 text-[10px] tracking-wide">
            <Icon name="pin" className="size-3.5" />
            <span>Somewhere you’d rather be</span>
            <span className="ml-2 h-px w-12 bg-white/50" />
          </div>
        </div>
        <div className="mx-7 flex items-center justify-between gap-3 border-t border-white/20 py-6 text-[9px] tracking-wide text-white/80 lg:mx-9">
          <span>Thoughtful stays. Beautiful escapes.</span>
          <Icon name="spark" className="size-3" />
          <span>HAVEN JOURNAL</span>
        </div>
      </aside>
      <section className="flex min-h-svh min-w-0 flex-col px-6 pt-7 pb-3 min-[801px]:min-h-0 min-[801px]:px-7 xl:px-11">
        <header className="flex min-h-9 items-center justify-between gap-6 min-[801px]:justify-end">
          <div className="text-primary min-[801px]:hidden">
            <Brand />
          </div>
          <span className="max-w-36 text-right text-[10px] leading-5 text-muted-foreground sm:max-w-none">
            Make room for something good.
          </span>
        </header>
        <div className="m-auto w-full max-w-[390px] py-12">{children}</div>
        <footer className="flex items-center justify-between gap-3 py-4 text-[9px] text-muted-foreground">
          <span>© {new Date().getFullYear()} Haven</span>
          <span className="flex items-center gap-1.5">
            <Icon name="spark" className="size-3" />
            Made for your next adventure
          </span>
        </footer>
      </section>
    </main>
  );
}
