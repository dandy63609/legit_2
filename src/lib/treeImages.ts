import type { OpportunityCategory, TreeId } from "@/types/legit";

export const TREE_IMAGE_MAP: Record<TreeId, string> = {
  jati: "/images/tree_jati.png",
  ulin: "/images/tree_ulin.png",
  trembesi: "/images/tree_trembesi.png",
  bakau: "/images/tree_bakau.png",
  mahoni: "/images/tree_mahoni.png",
  mangga: "/images/tree_mangga.png",
  cemara: "/images/tree_cemara.png",
  pinus: "/images/tree_pinus.png",
  kenari: "/images/tree_kenari.png",
  kayu_manis: "/images/tree_kayu_manis.png",
  kelapa: "/images/tree_kelapa.png",
  ketapang: "/images/tree_ketapang.png",
  gaharu: "/images/tree_gaharu.png",
  flamboyan: "/images/tree_flamboyan.png",
  karet: "/images/tree_karet.png",
  cendana: "/images/tree_cendana.png",
};

/** 800px copies of the scene illustrations: sharp on phones at a fraction of the size. */
export const OPPORTUNITY_BANNER_IMAGES: readonly string[] = [
  "/images/03-curated-opportunities-card.jpg",
  "/images/04-maba-fresh-start-card.jpg",
  "/images/05-career-shifter-bridge-card.jpg",
  "/images/01-mobile-story-tree-card.jpg",
  "/images/02-career-tree-dossier-card.jpg",
  "/images/06-free-honest-reflection-card.jpg",
];

export function getOpportunityImage(category: OpportunityCategory, index: number): string {
  const offset = category === "competition" ? 0 : category === "certification" ? 1 : 2;
  return OPPORTUNITY_BANNER_IMAGES[(index + offset) % OPPORTUNITY_BANNER_IMAGES.length];
}
