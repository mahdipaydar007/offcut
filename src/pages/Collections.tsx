import { useLayoutEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { collections, products } from '../data/products';
import { ProductCard } from '../components/ProductCard';

gsap.registerPlugin(ScrollTrigger);

export function Collections() {
  const { slug } = useParams();
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    const cleanups: Array<() => void> = [];
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.collections-masthead h1 .title-word',
        { yPercent: 115, rotate: 2, opacity: 0 },
        { yPercent: 0, rotate: 0, opacity: 1, duration: 1.05, stagger: 0.1, ease: 'power4.out', delay: 0.12 }
      );
      gsap.fromTo('.collections-masthead-copy > p',
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.48, ease: 'power3.out' }
      );
      gsap.utils.toArray<HTMLElement>('.collection-edit').forEach((section) => {
        const image = section.querySelector('.collection-edit-image');
        const content = section.querySelectorAll('.collection-edit-content > *, .collection-edit-title-wrap > *');
        const rows = section.querySelectorAll('.collection-edit-product');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: section, start: 'top 78%', end: 'bottom 55%', toggleActions: 'play none none reverse' }
        });
        tl.fromTo(image, { clipPath: 'inset(12% 0 12% 0)', scale: 0.96, opacity: 0.65 },
          { clipPath: 'inset(0% 0 0% 0)', scale: 1, opacity: 1, duration: 1.05, ease: 'power3.out' })
          .fromTo(content, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.72, stagger: 0.09, ease: 'power3.out' }, '-=0.72')
          .fromTo(rows, { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.48, stagger: 0.055, ease: 'power2.out' }, '-=0.35');
      });
      gsap.utils.toArray<HTMLElement>('.collection-detail-heading > *').forEach((node, i) => {
        gsap.fromTo(node, { y: 28, opacity: 0, clipPath: 'inset(0 0 28% 0)' },
          { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.85, delay: i * 0.08, ease: 'power3.out' });
      });
      gsap.fromTo('.collection-detail-grid .product-card', { y: 34, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out',
        scrollTrigger: { trigger: '.collection-detail-grid', start: 'top 82%', once: true }
      });
      gsap.utils.toArray<HTMLElement>('.collection-edit-image').forEach((link) => {
        const photo = link.querySelector('img');
        const enter = () => gsap.to(photo, { scale: 1.045, duration: 0.8, ease: 'power2.out' });
        const leave = () => gsap.to(photo, { scale: 1, duration: 0.8, ease: 'power2.out' });
        link.addEventListener('mouseenter', enter);
        link.addEventListener('mouseleave', leave);
        cleanups.push(() => { link.removeEventListener('mouseenter', enter); link.removeEventListener('mouseleave', leave); });
      });
      gsap.utils.toArray<HTMLElement>('.collection-edit-product').forEach((row) => {
        const thumb = row.querySelector('img');
        const enter = () => gsap.to(thumb, { scale: 1.09, duration: 0.45, ease: 'power2.out' });
        const leave = () => gsap.to(thumb, { scale: 1, duration: 0.45, ease: 'power2.out' });
        row.addEventListener('mouseenter', enter);
        row.addEventListener('mouseleave', leave);
        cleanups.push(() => { row.removeEventListener('mouseenter', enter); row.removeEventListener('mouseleave', leave); });
      });
    }, element);
    return () => { cleanups.forEach((cleanup) => cleanup()); ctx.revert(); };
  }, [slug]);

  if (slug) {
    const collection = collections.find((item) => item.slug === slug);
    if (!collection) {
      return <div className="empty-results"><h2>Set not found.</h2><Link to="/collections">VIEW ALL SETS</Link></div>;
    }
    const items = collection.products
      .map((item) => products.find((product) => product.slug === item))
      .filter((product): product is (typeof products)[number] => Boolean(product));

    return (
      <main className="page-wrap collection-detail collection-redesign" ref={root}>
        <div className="collection-detail-topline"><Link to="/collections">ALL COLLECTIONS</Link></div>
        <header className="collection-detail-heading">
          <h1>{collection.name}</h1>
          <p>{collection.copy}</p>
        </header>
        <div className="collection-detail-grid">
          {items.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
        </div>
      </main>
    );
  }

  return (
    <main className="collections-redesign" ref={root}>
      <header className="collections-masthead">
        <div className="collections-masthead-copy">
          <h1><span className="title-word">Wear</span> <em className="title-word">it</em><br/><span className="title-word">together.</span></h1>
          <p>Five points of view. One considered wardrobe. Pieces designed to work together.</p>
        </div>
      </header>

      <div className="collections-editorial-list">
        {collections.map((collection, index) => {
          const items = collection.products
            .map((item) => products.find((product) => product.slug === item))
            .filter((product): product is (typeof products)[number] => Boolean(product));
          const model = index === 1 || index === 3 ? 'model-f01' : index === 4 ? 'model-f02' : 'model-m01';
          return (
            <section className={`collection-edit ${index % 2 ? 'collection-edit-reverse' : ''}`} id={collection.slug} key={collection.slug}>
              <Link to={`/collections/${collection.slug}`} className="collection-edit-image" aria-label={`Explore ${collection.name}`}>
                <img src={`${collection.source}`} alt={`${collection.name} editorial`} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
                <span className="collection-edit-image-link">{collection.name}</span>
              </Link>
              <div className="collection-edit-content">
                <div className="collection-edit-title-wrap">
                  <h2>{collection.name}</h2>
                  <p>{collection.copy}</p>
                </div>
                <div className="collection-edit-products">
                  {items.map((product) => (
                    <Link to={`/product/${product.slug}`} className="collection-edit-product" key={product.id}>
                      <span className="collection-edit-product-thumb"><img src={product.variants[0].image} alt="" loading="lazy" /></span>
                      <span className="collection-edit-product-name"><strong>{product.name}</strong><small>{product.category}</small></span>
                      <span className="collection-edit-product-price">€{product.price}</span>
                    </Link>
                  ))}
                </div>
                <Link to={`/collections/${collection.slug}`} className="collection-edit-cta">EXPLORE {collection.name.toUpperCase()}</Link>
              </div>
            </section>
          );
        })}
      </div>

      <footer className="collections-endnote">
        <p>Build a wardrobe.<br/><em>Not a uniform.</em></p>
        <Link to="/shop">SHOP ALL PIECES</Link>
      </footer>
    </main>
  );
}
