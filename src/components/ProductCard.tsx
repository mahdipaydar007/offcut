import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { useWishlist } from '../stores/wishlistStore';
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const variant = product.variants[0];
  const saved = useWishlist(state => state.slugs.includes(product.slug));
  const toggle = useWishlist(state => state.toggle);
  return <article className="product-card" style={{ '--delay': `${(index % 4) * 70}ms` } as CSSProperties & { '--delay': string }}>
    <div className="product-image-wrap">
      <Link to={`/product/${product.slug}`} className="product-image"><img src={variant.image} alt={`${product.name} in ${variant.color}`} loading={index === 0 ? 'eager' : 'lazy'} decoding="async"/></Link>
      <button className={`card-wishlist ${saved ? 'saved' : ''}`} onClick={() => toggle(product.slug)} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} aria-pressed={saved}><Heart size={17} fill={saved ? 'currentColor' : 'none'}/></button>
    </div>
    <div className="product-meta"><div><Link to={`/product/${product.slug}`} className="product-name">{product.name}</Link><span className="product-category">{product.category}</span></div><span className="product-price">€{product.price}</span></div>
    <div className="mini-swatches">{product.variants.map(v => <span key={v.id} title={v.color} style={{ background: v.hex }}/>)}</div>
  </article>;
}
