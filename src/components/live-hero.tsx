"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ProductCard } from "@/lib/api";
import { som } from "@/lib/format";

// Marg'ilon's own time, ticking: what a customer sees on their recorder's screen
const clock = new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const useTime = () => useSyncExternalStore(subscribe, () => clock.format(Date.now()), () => "");

const STEP = 4000; // ms between products

/** The homepage hero, drawn as a live security-camera view: REC, the time, "Kamera N/M", and the shop's products
 *  passing on the screen (swipe on phones, arrows on desktop). It moves by itself only when the visitor allows motion,
 *  and stops while it is pointed at, focused or touched. `image` must be a full URL: the API address is server-only. */
export function LiveHero({ products }: { products: ProductCard[] }) {
  const time = useTime();
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const show = (i: number) => {
    const el = strip.current;
    if (el) el.scrollTo({ left: ((i + products.length) % products.length) * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || products.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = strip.current;
      if (!el) return;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % products.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, STEP);
    return () => clearInterval(id);
  }, [paused, products.length]);

  if (products.length === 0) return null;
  const arrow = "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow ring-1 ring-line hover:bg-white lg:grid";

  return (
    <div className="rounded-2xl bg-ink-soft p-2.5 ring-1 ring-white/10 sm:p-3"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={() => setPaused(true)}>
      {/* the recorder's status line */}
      <div className="flex items-center justify-between gap-3 px-2 pb-2.5 text-xs text-white/70 tabular-nums sm:text-sm">
        <span className="flex items-center gap-2 font-semibold text-white">
          <span className="rec-dot size-2.5 rounded-full bg-red-500" aria-hidden /> REC
        </span>
        <span aria-hidden>Kamera {current + 1}/{products.length}</span>
        <span className="min-w-[8.5rem] text-right" aria-hidden>Marg'ilon {time || "--:--:--"}</span>
      </div>

      <div className="relative">
        <div ref={strip} onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-xl [scrollbar-width:none]" aria-roledescription="karusel" aria-label="Tanlangan mahsulotlar">
          {products.map((p, i) => (
            <Link key={p.id} href={`/product/${p.slug}`} aria-label={`${p.name}${p.price_som !== null ? `, ${som(p.price_som)}` : ""}`}
              className="group block w-full flex-none snap-start">
              {/* the picture, framed by the camera's corner marks */}
              <span className="relative block aspect-[4/3] bg-white sm:aspect-[16/10]">
                {p.image && (
                  <Image src={p.image} alt="" fill priority={i === 0} loading={i === 0 ? undefined : "lazy"}
                    sizes="(min-width: 1024px) 52vw, 100vw" className="object-contain p-8 sm:p-12" />
                )}
                <span aria-hidden className="pointer-events-none absolute inset-4 sm:inset-6">
                  <span className="absolute top-0 left-0 size-6 border-t-2 border-l-2 border-ink" />
                  <span className="absolute top-0 right-0 size-6 border-t-2 border-r-2 border-ink" />
                  <span className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-ink" />
                  <span className="absolute right-0 bottom-0 size-6 border-r-2 border-b-2 border-ink" />
                </span>
              </span>
              <span className="flex flex-col gap-1 bg-ink px-4 py-3.5 text-white sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-5">
                <span className="min-w-0">
                  <span className="block text-xs text-white/60">{[p.brand, p.category].filter(Boolean).join(", ")}</span>
                  <span className="mt-0.5 line-clamp-2 font-semibold group-hover:underline sm:line-clamp-1">{p.name}</span>
                </span>
                {p.price_som !== null && <span className="flex-none font-bold whitespace-nowrap tabular-nums sm:text-right">{som(p.price_som)}</span>}
              </span>
            </Link>
          ))}
        </div>
        {products.length > 1 && (
          <>
            <button type="button" onClick={() => show(current - 1)} aria-label="Oldingi mahsulot" className={`${arrow} left-3`}><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => show(current + 1)} aria-label="Keyingi mahsulot" className={`${arrow} right-3`}><ChevronRight className="size-5" /></button>
          </>
        )}
      </div>
    </div>
  );
}
