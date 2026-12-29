export type Product = {
  id: string;
  name: string;
  detail: string;
  cents: number;
  body: string;
  wing: string;
  backdrop: string;
};

export const products: Product[] = [
  {
    id: "classic",
    name: "Classic duck",
    detail: "Listens to every bug.",
    cents: 2400,
    body: "#ffc928",
    wing: "#f2ab00",
    backdrop: "#fff3c9",
  },
  {
    id: "midnight",
    name: "Midnight duck",
    detail: "For 3 a.m. deploys.",
    cents: 3600,
    body: "#3b4a7a",
    wing: "#2a365e",
    backdrop: "#dfe5f7",
  },
  {
    id: "flamingo",
    name: "Flamingo duck",
    detail: "Works on my machine.",
    cents: 3200,
    body: "#ff8fab",
    wing: "#f26a8d",
    backdrop: "#ffe3ea",
  },
  {
    id: "mint",
    name: "Mint duck",
    detail: "Fresh for code review.",
    cents: 2800,
    body: "#6fd3ae",
    wing: "#46b68d",
    backdrop: "#dcf5ec",
  },
];

export const coupons: Record<string, number> = { DUCK50: 5000 };

export type Cart = {
  quantities: Record<string, number>;
  coupons: string[];
};

export const emptyCart: Cart = { quantities: {}, coupons: [] };

export const maxQuantity = 10;

export function setQuantity(cart: Cart, id: string, quantity: number): Cart {
  const quantities = { ...cart.quantities };
  if (quantity <= 0) delete quantities[id];
  else quantities[id] = Math.min(quantity, maxQuantity);
  return Object.keys(quantities).length ? { ...cart, quantities } : emptyCart;
}

export function applyCoupon(cart: Cart, input: string): Cart {
  const code = input.trim().toUpperCase();
  if (!coupons[code]) throw new Error("That coupon code isn't valid.");
  if (cart.coupons.length) throw new Error("Only one coupon can be used per order.");
  return { ...cart, coupons: [code] };
}

export function totals(cart: Cart) {
  const subtotal = products.reduce(
    (sum, product) => sum + product.cents * (cart.quantities[product.id] ?? 0),
    0,
  );
  const discount = cart.coupons.slice(0, 1).reduce(
    (sum, code) => sum + (coupons[code] ?? 0),
    0,
  );
  return { subtotal, discount, total: subtotal - discount };
}

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const money = (cents: number) => dollars.format(cents / 100);
