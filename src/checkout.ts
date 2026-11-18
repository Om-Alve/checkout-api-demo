// All amounts are integer cents.

export interface LineItem {
  sku: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  items: LineItem[];
}

export type Discount =
  | { code: string; kind: "percent"; percent: number }
  | { code: string; kind: "fixed"; amount: number }
  | { code: string; kind: "free_shipping" };

export interface OrderSummary {
  cartId: string;
  currency: "USD";
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export const FREE_SHIPPING_THRESHOLD = 7500;
export const FLAT_SHIPPING = 699;
export const TAX_RATE_BASIS_POINTS = 825;

const DISCOUNTS: Discount[] = [
  { code: "SAVE10", kind: "percent", percent: 10 },
  { code: "FLAT5", kind: "fixed", amount: 500 },
  { code: "FREESHIP", kind: "free_shipping" },
];

export function findDiscount(code: string): Discount | undefined {
  const normalized = code.trim().toUpperCase();
  return DISCOUNTS.find((discount) => discount.code === normalized);
}

export function subtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function discountAmount(amount: number, discount: Discount | undefined): number {
  if (discount?.kind === "percent") return Math.round((amount * discount.percent) / 100);
  if (discount?.kind === "fixed") return Math.min(discount.amount, amount);
  return 0;
}

export function shipping(amount: number, discount: Discount | undefined): number {
  if (discount?.kind === "free_shipping") return 0;
  return amount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
}

export function tax(amount: number): number {
  return Math.round((amount * TAX_RATE_BASIS_POINTS) / 10_000);
}

export function priceCart(cart: Cart, discount?: Discount): OrderSummary {
  const itemsSubtotal = subtotal(cart.items);
  const discounted = discountAmount(itemsSubtotal, discount);
  const taxable = itemsSubtotal - discounted;
  const shippingCost = shipping(taxable, discount);
  const taxAmount = tax(taxable);

  return {
    cartId: cart.id,
    currency: "USD",
    itemCount: cart.items.reduce((count, item) => count + item.quantity, 0),
    subtotal: itemsSubtotal,
    discount: discounted,
    shipping: shippingCost,
    tax: taxAmount,
    total: taxable + shippingCost + taxAmount,
  };
}
