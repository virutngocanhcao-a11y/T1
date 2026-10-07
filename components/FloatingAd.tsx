"use client";

import { useEffect, useState } from "react";
import type { AdSlotDTO } from "@/lib/ads";

const ROTATE_MS = 5000;

// Module-level so closing it survives client-side navigation between pages, but resets on reload.
let dismissedThisVisit = false;

// Floating ad card for screens too narrow for the side columns (< 1440px): phones, tablets, smaller windows.
export default function FloatingAd({ ads, title }: { ads: AdSlotDTO[]; title: string }) {
  const [dismissed, setDismissed] = useState(dismissedThisVisit);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (ads.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % ads.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [ads.length]);

  if (dismissed || ads.length === 0) return null;

  const ad = ads[index];
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={ad.imageUrl!} alt="Quảng cáo" className="w-full h-auto max-h-[30vh] sm:max-h-[40vh] object-contain block bg-white" />;

  return (
    <div className="min-[1440px]:hidden fixed bottom-3 right-3 z-40 w-36 sm:w-48 rounded-xl overflow-hidden border border-brand-cyan/40 bg-white shadow-xl">
      <div className="flex items-start gap-1 bg-gradient-to-r from-brand-cyan to-brand-blue pl-2 pr-1 py-1.5">
        <p className="flex-1 text-[10px] sm:text-[11px] font-bold leading-tight text-white">{title}</p>
        <button
          type="button"
          onClick={() => {
            dismissedThisVisit = true;
            setDismissed(true);
          }}
          aria-label="Tắt quảng cáo"
          className="shrink-0 w-5 h-5 flex items-center justify-center rounded-full text-white/90 hover:bg-white/20 hover:text-white"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      {ad.linkUrl ? (
        <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer sponsored" className="block hover:opacity-90">
          {img}
        </a>
      ) : (
        img
      )}

      {ads.length > 1 && (
        <div className="flex justify-center gap-1 py-1.5">
          {ads.map((a, i) => (
            <button
              key={a.position}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Quảng cáo ${i + 1}`}
              className={`w-1.5 h-1.5 rounded-full ${i === index ? "bg-brand-blue" : "bg-slate-300"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
