import type { Product } from "./cart";

export function Duck({ product }: { product: Product }) {
  return (
    <svg className="duck" viewBox="0 0 200 180" aria-hidden="true">
      <ellipse cx="104" cy="170" rx="70" ry="6" fill="#00000014" />
      <path
        d="M28 104c18 10 34 4 46-6 14-12 12-24 8-36C76 38 92 18 116 18s42 18 42 42c0 14-6 24-14 32 20 8 30 22 30 38 0 26-24 40-68 40-46 0-78-20-78-66z"
        fill={product.body}
      />
      <path
        d="M70 122c20-12 46-10 62 2-6 20-24 28-42 26-12-2-20-12-20-28z"
        fill={product.wing}
      />
      <path d="M152 52c14-4 28-2 36 4-4 12-18 18-34 16z" fill="#ff7a1a" />
      <circle cx="128" cy="50" r="8" fill="#fff" />
      <circle cx="130" cy="50" r="5" fill="#1d1d1f" />
    </svg>
  );
}
