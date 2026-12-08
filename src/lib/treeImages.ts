import type { OpportunityCategory, TreeId } from "@/types/legit";

export const TREE_IMAGE_MAP: Record<TreeId, string> = {
  jati: "/images/tree_jati.jpg",
  ulin: "/images/tree_ulin.jpg",
  trembesi: "/images/tree_trembesi.jpg",
  bakau: "/images/tree_bakau.jpg",
  mahoni: "/images/tree_mahoni.jpg",
  mangga: "/images/tree_mangga.jpg",
  cemara: "/images/tree_cemara.jpg",
  pinus: "/images/tree_pinus.jpg",
  kenari: "/images/tree_kenari.jpg",
  kayu_manis: "/images/tree_kayu_manis.jpg",
  kelapa: "/images/tree_kelapa.jpg",
  ketapang: "/images/tree_ketapang.jpg",
  gaharu: "/images/tree_gaharu.jpg",
  flamboyan: "/images/tree_flamboyan.jpg",
  karet: "/images/tree_karet.jpg",
  cendana: "/images/tree_cendana.jpg",
};

export const OPPORTUNITY_BANNER_IMAGES: readonly string[] = [
  "/images/03-curated-opportunities.jpg",
  "/images/04-maba-fresh-start.jpg",
  "/images/05-career-shifter-bridge.jpg",
  "/images/01-mobile-story-tree.jpg",
  "/images/02-career-tree-dossier.jpg",
  "/images/06-free-honest-reflection.jpg",
];

export function getOpportunityImage(category: OpportunityCategory, index: number): string {
  const offset = category === "competition" ? 0 : category === "certification" ? 1 : 2;
  return OPPORTUNITY_BANNER_IMAGES[(index + offset) % OPPORTUNITY_BANNER_IMAGES.length];
}
