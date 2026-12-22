import type { Turf } from "./types";

/**
 * Real turf photography. Backend images always win; these are the curated
 * fallbacks for seeded/demo turfs that have no uploaded photo yet, so cards
 * never fall back to a flat green placeholder.
 */
export const HERO_PHOTO =
  "https://ffprod.blob.core.windows.net/media/DJI_0041-optimised_2-optimised.jpg";

const POOL = [
  // Floodlit artificial pitch at night, wide corner view
  "https://surfacingstandards.co.uk/wp-content/uploads/2020/01/RC1_0004-scaled.jpg",
  // Indoor futsal court
  "https://futsal-database.jp/wp-content/themes/futsal-db/img/match-hero-bg.jpg",
  // Night pitch under floodlights
  "https://www.dunstable.gov.uk/wp-content/uploads/2021/04/DSC_3449-scaled.jpg",
  // Aerial match on artificial turf
  "https://eco-shaper.com/wp-content/uploads/2024/06/sport-and-sustainability.jpg",
  // Stadium pitch
  "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80",
  // Floodlit night field
  "https://henricosea.com/wp-content/uploads/IMG_3520-2048x1536.jpg",
  // Empty illuminated turf, corner arc
  "https://sh-prod-storage.s3.amazonaws.com/uploads/image/image/3412/big_DSCF2777.jpg",
  // Ball on green pitch
  "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
];

const BY_NAME: Array<[RegExp, string]> = [
  [/futsal/i, POOL[1]],
  [/night/i, POOL[2]],
  [/green arena/i, POOL[0]],
  [/river/i, POOL[3]],
  [/stadium/i, POOL[4]],
  [/north/i, POOL[5]],
];

export function turfPhoto(turf: Turf): string {
  const own = turf.images?.[0] || turf.image;
  if (own) return own;
  const named = BY_NAME.find(([re]) => re.test(turf.name || ""));
  if (named) return named[1];
  const key = `${turf.name || ""}|${turf.city || ""}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return POOL[hash % POOL.length];
}
