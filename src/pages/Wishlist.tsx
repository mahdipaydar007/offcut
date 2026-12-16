import { Link } from 'react-router-dom';
import { products } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { useWishlist } from '../stores/wishlistStore';
export function Wishlist() {
  const saved = useWishlist(s => s.slugs);
  const items = products.filter(p => saved.includes(p.slug));
  return <div className="page-wrap wishlist-page"><div className="page-hero compact"><span className="eyebrow">YOUR SAVED PIECES</span><h1>Wish <em>list.</em></h1><p>The pieces you want to come back to.</p></div>{items.length ? <><p className="wishlist-count">{items.length} saved {items.length === 1 ? 'piece' : 'pieces'}</p><div className="product-grid">{items.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}</div></> : <div className="empty-results"><h2>Nothing saved <em>yet.</em></h2><p>Tap the heart on a product to keep it here.</p><Link className="button dark" to="/shop">DISCOVER THE COLLECTION</Link></div>}</div>;
}
