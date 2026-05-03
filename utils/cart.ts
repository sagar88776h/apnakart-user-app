import type { CartItem } from "@/contexts/AppContext";
import { COUPONS } from "@/contexts/AppContext";
import { PRODUCTS, type Product } from "@/constants/data";

export type CartLine = {
  product: Product;
  qty: number;
  lineTotal: number;
  lineMrp: number;
};

export function computeLines(cart: CartItem[]): CartLine[] {
  return cart
    .map((c) => {
      const product = PRODUCTS.find((p) => p.id === c.productId);
      if (!product) return null;
      return {
        product,
        qty: c.qty,
        lineTotal: product.price * c.qty,
        lineMrp: product.mrp * c.qty,
      };
    })
    .filter((x): x is CartLine => x !== null);
}

export function computeTotals(lines: CartLine[], appliedCoupon: string | null) {
  const itemTotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const mrpTotal = lines.reduce((s, l) => s + l.lineMrp, 0);
  const productSavings = mrpTotal - itemTotal;

  const deliveryFee = itemTotal === 0 ? 0 : itemTotal >= 199 ? 0 : 25;
  const handlingFee = itemTotal === 0 ? 0 : 6;

  let discount = 0;
  let couponInfo: { code: string; description: string } | null = null;
  if (appliedCoupon) {
    const c = COUPONS.find((x) => x.code === appliedCoupon);
    if (c && itemTotal >= c.minOrder) {
      if (c.type === "flat") discount = c.value;
      else discount = Math.min(100, Math.round((itemTotal * c.value) / 100));
      couponInfo = { code: c.code, description: c.description };
    }
  }

  const total = Math.max(0, itemTotal + deliveryFee + handlingFee - discount);
  const totalSavings = productSavings + discount + (itemTotal >= 199 && itemTotal > 0 ? 25 : 0);

  return {
    itemTotal,
    mrpTotal,
    productSavings,
    deliveryFee,
    handlingFee,
    discount,
    total,
    totalSavings,
    couponInfo,
  };
}

export function maxEta(lines: CartLine[]) {
  return lines.reduce((m, l) => Math.max(m, l.product.eta), 0);
}
