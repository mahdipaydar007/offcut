import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine } from '../types';
import { products } from '../data/products';

type CartState = {
  lines: CartLine[];
  add: (line: Omit<CartLine, 'key' | 'quantity'>, quantity?: number) => { ok: boolean; message?: string };
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};
const validLines = (value: unknown): CartLine[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw: any) => {
    const product = products.find(p => p.id === raw?.productId);
    const variant = product?.variants.find(v => v.id === raw?.variantId);
    if (!product || !variant || !product.sizes.includes(raw?.size)) return [];
    const quantity = Math.max(1, Math.min(variant.stock, Math.floor(Number(raw.quantity) || 1)));
    return [{ key: `${product.id}:${variant.id}:${raw.size}`, productId: product.id, variantId: variant.id, size: raw.size, quantity }];
  });
};
export const useCart = create<CartState>()(persist((set, get) => ({
  lines: [],
  add: (line, quantity = 1) => {
    const product = products.find(p => p.id === line.productId);
    const variant = product?.variants.find(v => v.id === line.variantId);
    if (!product || !variant || !product.sizes.includes(line.size)) return { ok: false, message: 'This product selection is no longer available.' };
    const key = `${line.productId}:${line.variantId}:${line.size}`;
    const current = get().lines.find(x => x.key === key)?.quantity ?? 0;
    if (current >= variant.stock) return { ok: false, message: 'The available quantity is already in your bag.' };
    const next = Math.max(1, Math.floor(Number(quantity) || 1));
    const accepted = Math.min(next, variant.stock - current);
    set(state => ({ lines: state.lines.some(x => x.key === key)
      ? state.lines.map(x => x.key === key ? { ...x, quantity: x.quantity + accepted } : x)
      : [...state.lines, { ...line, key, quantity: accepted }] }));
    return { ok: true, ...(accepted < next ? { message: `Only ${accepted} additional item(s) were available.` } : {}) };
  },
  remove: key => set(state => ({ lines: state.lines.filter(x => x.key !== key) })),
  setQuantity: (key, quantity) => set(state => {
    const line = state.lines.find(x => x.key === key);
    if (!line) return state;
    if (quantity <= 0) return { lines: state.lines.filter(x => x.key !== key) };
    const product = products.find(p => p.id === line.productId);
    const stock = product?.variants.find(v => v.id === line.variantId)?.stock ?? 1;
    return { lines: state.lines.map(x => x.key === key ? { ...x, quantity: Math.min(stock, Math.max(1, Math.floor(quantity))) } : x) };
  }),
  clear: () => set({ lines: [] })
}), {
  name: 'offcut-cart',
  storage: createJSONStorage(() => localStorage),
  version: 2,
  migrate: persisted => ({ lines: validLines((persisted as CartState)?.lines) }),
  partialize: state => ({ lines: state.lines }) as CartState,
  merge: (persisted, current) => ({ ...current, lines: validLines((persisted as CartState)?.lines) })
}));
