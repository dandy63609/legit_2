/** Premium prices in rupiah. Used by the website and by the checkout function. */
export const PRO_PLANS = {
  monthly: { months: 1, amount: 49_000, name: "Legit Premium 1 Bulan" },
  yearly: { months: 12, amount: 468_000, name: "Legit Premium 12 Bulan" },
} as const;

export type ProPlanId = keyof typeof PRO_PLANS;
