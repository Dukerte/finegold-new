export const PRODUCT_FEE_LABEL = 'Үйлдвэрлэл, савлагаа, татвар, хураамж';
export const HOLIDAY_PRICE_NOTE = `${PRODUCT_FEE_LABEL} нийт үнэд багтана. Эцсийн үнийг худалдан авах өдрийн ханшаар баталгаажуулна.`;

// Fixed premium by standard product weight; custom-amount purchases are separate.
const PREMIUM_RATES: Readonly<Record<number, number>> = {
  0.5: 0.299, 1: 0.299, 2.5: 0.299,
  5: 0.249, 10: 0.249, 20: 0.249,
  31.1: 0.199, 50: 0.199, 100: 0.199,
};

export function productPrice(grams: number, pricePerGram: number) {
  const gold = Math.round(grams * pricePerGram);
  const premiumRate = PREMIUM_RATES[grams] ?? 0;
  const premium = Math.round(gold * premiumRate);
  return { gold, premiumRate, premium, total: gold + premium };
}
