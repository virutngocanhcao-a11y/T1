"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

function TikTokIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.5 2c.3 2 1.7 3.6 3.7 4.1v3a7.6 7.6 0 0 1-3.7-1v6.4a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v3.1a2.5 2.5 0 1 0 1.8 2.4V2h2.9Z" />
    </svg>
  );
}

function ThreadsIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3c4.5 0 7 2.8 7 7.2 0 3.7-1.7 6-4.4 6-1.6 0-2.6-.8-2.6-2.1 0-1.2.9-2 2.3-2 .5 0 1 .1 1.3.3" strokeLinecap="round" />
      <path d="M13.5 12.4c0 2.3-1.5 3.6-3.6 3.6-2.4 0-4-1.7-4-4.4 0-3.2 2-5.6 5.2-5.6" strokeLinecap="round" />
    </svg>
  );
}

function InstagramIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "TikTok: @abtmenus", href: "https://www.tiktok.com/@abtmenus", icon: TikTokIcon },
  { label: "Threads: @baeucrush", href: "https://www.threads.com/@baeucrush", icon: ThreadsIcon },
  { label: "Instagram: @abtmenus", href: "https://www.instagram.com/abtmenus/", icon: InstagramIcon },
];

function SignatureItems() {
  return (
    <>
      <span className="inline-flex items-center text-[11px] sm:text-xs tracking-wider text-white/95 font-medium mx-6">
        ✦ Trang web này thuộc sở hữu của{" "}
        <span className="font-semibold uppercase tracking-wide mx-1">baeucrush</span> ✦
      </span>
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.href}
          href={s.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs tracking-wider text-white/95 font-medium mx-6 hover:underline"
        >
          <s.icon />
          {s.label}
        </a>
      ))}
    </>
  );
}

export default function SiteSignature() {
  const pathname = usePathname();
  // Dismissal is intentionally not persisted: reloading the page brings the banner back.
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  // Admin pages have their own sticky sidebar, so the banner stays in normal flow there.
  const stickyClass = pathname.startsWith("/admin") ? "" : "sticky top-0 z-50";

  return (
    <div className={`${stickyClass} relative w-full bg-gradient-to-r from-brand-cyan to-brand-blue overflow-hidden`}>
      <div className="flex w-max animate-marquee py-1.5 hover:[animation-play-state:paused]">
        {/* Each group is at least one viewport wide so the loop never shows a gap on wide screens. */}
        <div className="flex shrink-0 items-center justify-around min-w-[100vw]">
          <SignatureItems />
        </div>
        <div className="flex shrink-0 items-center justify-around min-w-[100vw]" aria-hidden="true">
          <SignatureItems />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Tắt banner"
        className="absolute right-0 top-0 h-full w-9 flex items-center justify-center text-white/90 hover:text-white bg-gradient-to-l from-brand-blue via-brand-blue/90 to-transparent"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
