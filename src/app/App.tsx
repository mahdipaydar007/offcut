import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { Shell } from '../components/Shell';

const Home = lazy(() => import('../pages/Home').then(m => ({ default: m.Home })));
const Shop = lazy(() => import('../pages/Shop').then(m => ({ default: m.Shop })));
const ProductPage = lazy(() => import('../pages/ProductPage').then(m => ({ default: m.ProductPage })));
const Collections = lazy(() => import('../pages/Collections').then(m => ({ default: m.Collections })));
const Cart = lazy(() => import('../pages/Cart').then(m => ({ default: m.Cart })));
const Checkout = lazy(() => import('../pages/Checkout').then(m => ({ default: m.Checkout })));
const About = lazy(() => import('../pages/About').then(m => ({ default: m.About })));
const Wishlist = lazy(() => import('../pages/Wishlist').then(m => ({ default: m.Wishlist })));

function RouteMotion() {
  const loc = useLocation();
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { gsap.set('.route-fade', { clearProps: 'all' }); return; }
    const overlay = document.querySelector<HTMLElement>('.transition-curtain');
    if (!overlay) { gsap.fromTo('.route-fade', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .65, ease: 'power3.out' }); return; }
    const tl = gsap.timeline();
    tl.set(overlay, { scaleY: 1, transformOrigin: 'bottom' }).to(overlay, { scaleY: 0, duration: .7, ease: 'power4.inOut', transformOrigin: 'top' }).fromTo('.route-fade', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .55, ease: 'power3.out' }, '-.25');
    return () => { tl.kill(); };
  }, [loc.pathname]);
  return null;
}
function LoadingPage() { return <div className="page-wrap page-loading" role="status" aria-live="polite">Preparing the collection…</div>; }
export default function App() {
  return <BrowserRouter><div className="transition-curtain" aria-hidden="true"/><RouteMotion/><Suspense fallback={<LoadingPage/>}><Routes><Route element={<Shell/>}>
    <Route index element={<div className="route-fade"><Home/></div>}/>
    <Route path="shop" element={<div className="route-fade"><Shop/></div>}/>
    <Route path="product/:slug" element={<div className="route-fade"><ProductPage/></div>}/>
    <Route path="collections" element={<div className="route-fade"><Collections/></div>}/>
    <Route path="collections/:slug" element={<div className="route-fade"><Collections/></div>}/>
    <Route path="about" element={<div className="route-fade"><About/></div>}/>
    <Route path="cart" element={<div className="route-fade"><Cart/></div>}/>
    <Route path="wishlist" element={<div className="route-fade"><Wishlist/></div>}/>
    <Route path="checkout" element={<div className="route-fade"><Checkout/></div>}/>
    <Route path="*" element={<div className="page-wrap empty-results"><h1>404 / <em>Lost form.</em></h1><Link to="/shop">RETURN TO SHOP</Link></div>}/>
  </Route></Routes></Suspense></BrowserRouter>;
}
