import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { products } from '../data/products';
const readLegacyWishlist = () => { try { const raw = JSON.parse(localStorage.getItem('offcut-wishlist') || '[]'); return Array.isArray(raw) ? raw.filter((slug: unknown): slug is string => typeof slug === 'string' && products.some(p => p.slug === slug)) : []; } catch { return []; } };
type WishlistState = { slugs: string[]; toggle: (slug: string) => void; has: (slug: string) => boolean; remove: (slug: string) => void };
export const useWishlist = create<WishlistState>()(persist((set, get) => ({
  slugs: readLegacyWishlist(),
  toggle: slug => set(state => { if (!products.some(product => product.slug === slug)) return state; return { slugs: state.slugs.includes(slug) ? state.slugs.filter(x => x !== slug) : [...state.slugs, slug] }; }),
  has: slug => get().slugs.includes(slug),
  remove: slug => set(state => ({ slugs: state.slugs.filter(x => x !== slug) }))
}), { name: 'offcut-wishlist-v1', storage: createJSONStorage(() => localStorage), version: 1, partialize: state => ({ slugs: state.slugs.filter(slug => products.some(p => p.slug === slug)) }) as WishlistState, merge: (persisted, current) => ({ ...current, slugs: Array.isArray((persisted as WishlistState)?.slugs) ? [...new Set((persisted as WishlistState).slugs.filter((slug): slug is string => typeof slug === 'string' && products.some(p => p.slug === slug)))] : current.slugs }) }));
