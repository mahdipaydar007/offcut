import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Plus, Minus, Check, X } from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../stores/cartStore';
import { useWishlist } from '../stores/wishlistStore';
import { ProductCard } from '../components/ProductCard';

export function ProductPage() {
  const { slug } = useParams();
  const product = products.find(p => p.slug === slug);
  const [variantIndex, setVariantIndex] = useState(0);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [notice, setNotice] = useState('');
  const [sizeError, setSizeError] = useState(false);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<typeof products>([]);
  const add = useCart(s => s.add);
  const wish = useWishlist(s => !!product && s.slugs.includes(product.slug));
  const toggleWish = useWishlist(s => s.toggle);

  useEffect(() => {
    setVariantIndex(0); setSize(''); setAdded(false); setQty(1); setNotice('');
    if (!product) return;
    document.title = `${product.name} — OFFCUT`;
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', `${product.description} Shop ${product.name} at OFFCUT.`);
    try {
      const previous: string[] = JSON.parse(localStorage.getItem('offcut-recently-viewed') || '[]');
      setRecentlyViewed(previous.filter(x => x !== product.slug).map(x => products.find(p => p.slug === x)).filter((p): p is (typeof products)[number] => !!p).slice(0, 4));
      localStorage.setItem('offcut-recently-viewed', JSON.stringify([product.slug, ...previous.filter(x => x !== product.slug)].slice(0, 8)));
    } catch { /* local storage can be unavailable */ }
  }, [slug, product]);

  if (!product) return <div className="empty-results"><h2>Piece not <em>found.</em></h2><Link to="/shop" className="text-link">Back to shop</Link></div>;

  const variant = product.variants[variantIndex];
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  return <div className="product-page page-wrap">
    <div className="breadcrumbs"><Link to="/shop">← Back to shop</Link><span>{product.category}</span></div>
    <div className="product-layout">
      <div className="product-gallery"><div className="gallery-main product-zoom"><img key={variant.id} className="variant-image" src={variant.image} alt={`${product.name} in ${variant.color}`} fetchPriority="high"/><span className="gallery-caption">OFFCUT — PRODUCT VIEW</span></div></div>
      <div className="product-info">
        <span className="eyebrow">{product.category.toUpperCase()} — OFFCUT</span><h1>{product.name}</h1><div className="product-price-large">€{product.price}</div>
        <p className="product-description">{product.description}</p><div className="detail-rule"/>
        <div className="selector-block"><div className="selector-head"><span>Color</span><strong>{variant.color}</strong></div><div className="color-options">{product.variants.map((v, i) => <button key={v.id} title={v.color} className={variantIndex === i ? 'selected' : ''} style={{ '--swatch': v.hex } as CSSProperties & {'--swatch': string}} onClick={() => { setVariantIndex(i); setAdded(false); setNotice(''); setQty(1); }} aria-label={`Select ${v.color}`} aria-pressed={variantIndex === i}><span/></button>)}</div><small className="variant-note">Color-specific photography is not yet available; the original product image is shown without artificial color alteration.</small></div>
        <div className="selector-block"><div className="selector-head"><span>Size</span><button className="size-guide" onClick={() => setSizeGuide(true)}>Size guide</button></div><div className="size-options">{product.sizes.map(s => <button key={s} onClick={() => { setSize(s); setSizeError(false); }} className={size === s ? 'selected' : ''} aria-pressed={size === s}>{s}</button>)}</div>{sizeError && <div className="form-error prominent-error" role="alert"><strong>SIZE REQUIRED</strong><span>Please choose your size before adding this item to your bag.</span></div>}</div>
        <div className="stock-note">{variant.stock > 0 ? `${variant.stock} available in this color` : 'Currently unavailable'}</div>
        <div className="purchase-row"><div className="quantity"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity"><Minus size={14}/></button><span>{qty}</span><button onClick={() => setQty(Math.min(variant.stock, qty + 1))} aria-label="Increase quantity" disabled={qty >= variant.stock}><Plus size={14}/></button></div><button className="button dark add-button" disabled={variant.stock < 1} onClick={() => { if (!size) { setSizeError(true); document.querySelector('.selector-block .size-options')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } setSizeError(false); const result = add({ productId: product.id, variantId: variant.id, size }, qty); setAdded(result.ok); setNotice(result.message || (result.ok ? 'Added to your bag.' : 'Unable to add this selection.')); }}>{added ? <><Check size={16}/> Added to bag</> : 'Add to bag'}</button><button className={`wishlist-btn ${wish ? 'saved' : ''}`} onClick={() => toggleWish(product.slug)} aria-label={wish ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wish}><Heart size={19} fill={wish ? 'currentColor' : 'none'}/></button></div>
        {notice && <p className="cart-feedback" role="status">{notice}</p>}
        <div className="detail-rule"/><div className="product-specs"><div><span>Material</span><strong>{product.material}</strong></div><div><span>Fit</span><strong>{product.fit}</strong></div><div><span>Details</span><ul>{product.construction.map(c => <li key={c}>{c}</li>)}</ul></div></div><p className="shipping-note">Complimentary shipping over €180. Returns accepted within 14 days.</p>
      </div>
    </div>
    {sizeGuide && <div className="size-modal-backdrop" role="presentation" onClick={() => setSizeGuide(false)}><section className="size-modal" role="dialog" aria-modal="true" aria-labelledby="size-guide-title" onClick={e => e.stopPropagation()}><button className="size-modal-close" onClick={() => setSizeGuide(false)} aria-label="Close size guide"><X/></button><span className="eyebrow">Fit and measurements</span><h2 id="size-guide-title">Size <em>guide.</em></h2><p>Use this as a general guide. Fit varies by garment; the fit description on this page is the best reference.</p><h3 className="size-availability-title">Available sizes</h3><div className="size-guide-options">{product.sizes.map(item => <span key={item}>{item}</span>)}</div><p className="size-guide-fit"><strong>Fit:</strong> {product.fit}. Individual garment measurements are not included in this demo catalogue.</p><small>For a more precise fit reference, compare the garment fit description with a similar piece you already own.</small></section></div>}
    {related.length > 0 && <section className="related-section"><div className="section-heading"><div><span className="eyebrow">Same category</span><h2>You may <em>also like.</em></h2></div></div><div className="product-grid">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}</div></section>}
    {recentlyViewed.length > 0 && <section className="related-section recently-viewed"><div className="section-heading"><div><span className="eyebrow">Your browsing history</span><h2>Recently <em>viewed.</em></h2></div></div><div className="product-grid">{recentlyViewed.map((p, i) => <ProductCard key={p.id} product={p} index={i}/>)}</div></section>}
  </div>;
}
