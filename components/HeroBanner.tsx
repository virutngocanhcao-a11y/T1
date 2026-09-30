import Image from "next/image";

// Paste an image URL here (e.g. an R2-hosted image) to show the hero banner
// on the homepage. Leave empty to keep it hidden — nothing renders until set.
const HERO_IMAGE_URL = "";

export default function HeroBanner() {
  if (!HERO_IMAGE_URL) return null;

  return (
    <div className="relative w-full h-48 sm:h-64 rounded-2xl overflow-hidden mb-6">
      <Image src={HERO_IMAGE_URL} alt="Hero banner" fill priority className="object-cover" />
    </div>
  );
}
