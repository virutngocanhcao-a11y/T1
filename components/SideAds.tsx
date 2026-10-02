import { AD_TITLE, LEFT_AD_POSITIONS, RIGHT_AD_POSITIONS, type AdSlotDTO } from "@/lib/ads";
import { getAdSlots } from "@/lib/adSlots";

function AdColumn({ slots }: { slots: AdSlotDTO[] }) {
  const filled = slots.filter((s) => s.imageUrl);
  if (filled.length === 0) return <div className="hidden min-[1440px]:block w-40 shrink-0" />;

  return (
    <aside className="hidden min-[1440px]:block w-40 shrink-0">
      <div className="sticky top-6 py-6 space-y-3">
        <p className="text-[11px] font-semibold text-slate-500 text-center leading-snug">{AD_TITLE}</p>
        {filled.map((s) => {
          // eslint-disable-next-line @next/next/no-img-element
          const img = <img src={s.imageUrl!} alt="Quảng cáo" className="w-full h-auto max-h-[38vh] object-cover block" loading="lazy" />;
          return (
            <div
              key={s.position}
              className="rounded-xl overflow-hidden border border-brand-cyan/30 bg-white shadow-card"
            >
              {s.linkUrl ? (
                <a href={s.linkUrl} target="_blank" rel="noopener noreferrer sponsored" className="block hover:opacity-90">
                  {img}
                </a>
              ) : (
                img
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

// Wraps a public page with sticky ad banners on the left (slots 1-2) and right (slots 3-4).
// Sidebars only appear on wide screens so they never squeeze the main content.
export default async function SideAds({ children }: { children: React.ReactNode }) {
  let slots: AdSlotDTO[] = [];
  try {
    slots = await getAdSlots();
  } catch (err) {
    // Never let ads break the page (e.g. table not migrated yet).
    console.error("Failed to load ad slots", err);
  }

  if (!slots.some((s) => s.imageUrl)) return <>{children}</>;

  return (
    <div className="flex justify-center gap-4 px-4">
      <AdColumn slots={slots.filter((s) => LEFT_AD_POSITIONS.includes(s.position))} />
      <div className="flex-1 min-w-0">{children}</div>
      <AdColumn slots={slots.filter((s) => RIGHT_AD_POSITIONS.includes(s.position))} />
    </div>
  );
}
