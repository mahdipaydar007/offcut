export type Variant = { id: string; color: string; hex: string; image: string; stock: number };
export type Product = {
  id: string; slug: string; name: string; category: string; price: number; description: string;
  material: string; fit: string; construction: string[]; model: 'm01' | 'f01' | 'f02';
  variants: Variant[]; sizes: string[]; badge?: string;
};
export type CartLine = { key: string; productId: string; variantId: string; size: string; quantity: number };
