import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Search, ShoppingBag, X, Menu, Heart } from 'lucide-react';
import { gsap } from 'gsap';
import { useCart } from '../stores/cartStore';
import { products, collections } from '../data/products';
import { useWishlist } from '../stores/wishlistStore';

export function Shell(){
 const count=useCart(s=>s.lines.reduce((a,b)=>a+b.quantity,0)); const wishCount=useWishlist(s=>s.slugs.length); const [menu,setMenu]=useState(false); const [search,setSearch]=useState(false); const [query,setQuery]=useState(''); const loc=useLocation(); const header=useRef<HTMLElement>(null);
 useEffect(()=>{setMenu(false);setSearch(false);window.scrollTo({top:0,behavior:'auto'});if(header.current&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.fromTo(header.current,{y:-18,opacity:0},{y:0,opacity:1,duration:.55,ease:'power3.out'});},[loc.pathname]);
 useEffect(()=>{
  const path=loc.pathname.length>1?loc.pathname.replace(/\/+$/,''):loc.pathname;
  const productMatch=path.match(/^\/product\/([^/]+)$/);
  const product=productMatch?products.find(item=>item.slug===productMatch[1]):undefined;
  const collectionMatch=path.match(/^\/collections\/([^/]+)$/);
  const collection=collectionMatch?collections.find(item=>item.slug===collectionMatch[1]):undefined;
  const pageTitles:Record<string,string>={'/':'OFFCUT® — Wear outside the lines','/shop':'Shop the collection — OFFCUT','/collections':'Collections — OFFCUT','/about':'Manifesto — OFFCUT','/cart':'Your bag — OFFCUT','/wishlist':'Wishlist — OFFCUT','/checkout':'Checkout — OFFCUT'};
  const known=Boolean(product||collection||pageTitles[path]);
  const title=product?`${product.name} — OFFCUT`:collection?`${collection.name} — OFFCUT`:known?pageTitles[path]??'OFFCUT® — Wear outside the lines':'Page not found — OFFCUT';
  const description=product?`${product.description} Shop ${product.name} at OFFCUT.`:path==='/shop'?'Explore the OFFCUT collection of considered clothing and uncommon proportions.':'OFFCUT — contemporary clothing, unconventional silhouettes. A study in shape, texture and uncompromising form.';
  document.title=title;
  document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute('content',description);
  document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content',title);
  document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.setAttribute('content',description);
 },[loc.pathname]);
 useEffect(()=>{
  const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenu(false);setSearch(false);}};
  window.addEventListener('keydown',onKeyDown);
  return()=>window.removeEventListener('keydown',onKeyDown);
 },[]);
 const results=products.filter(p=>`${p.name} ${p.category} ${p.description} ${p.material} ${p.fit}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0,5);
 return <><div className="announcement" aria-label="Complimentary shipping on orders over 180 euros"><span>COMPLIMENTARY SHIPPING ON ORDERS OVER €180</span></div>
 <header className="site-header" ref={header}><button type="button" className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)} aria-label={menu?"Close navigation":"Open navigation"} aria-controls="primary-navigation" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button><Link to="/" className="wordmark">OFFCUT<span>®</span></Link><nav id="primary-navigation" className={menu?'main-nav open':'main-nav'}><NavLink to="/">Home</NavLink><NavLink to="/shop">Shop</NavLink><NavLink to="/collections">Collections</NavLink><NavLink to="/about">Manifesto</NavLink></nav><div className="header-actions"><button type="button" className="icon-btn" onClick={()=>setSearch(!search)} aria-label="Search" aria-controls="site-search-panel" aria-expanded={search}><Search size={19}/></button><Link to="/wishlist" className="icon-btn wishlist-nav" aria-label={`Wishlist with ${wishCount} saved pieces`}><Heart size={19}/>{wishCount>0&&<span className="wishlist-count-badge">{wishCount}</span>}</Link><Link to="/cart" className="bag-link" aria-label={`Cart with ${count} items`}><ShoppingBag size={19}/><span>{count}</span></Link></div></header>
 {search&&<div className="search-panel" id="site-search-panel"><div className="search-inner"><Search size={20}/><input autoFocus aria-label="Search the collection" placeholder="Search the collection" value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" className="icon-btn" onClick={()=>setSearch(false)} aria-label="Close search"><X/></button></div>{query&&<div className="search-results" aria-live="polite">{results.length?results.map(p=><Link key={p.id} to={`/product/${p.slug}`}><span>{p.name}</span><small>€{p.price}</small></Link>):<p>No pieces found. Try another term.</p>}</div>}</div>}
 <main><Outlet/></main><footer className="footer"><div className="footer-top"><div><Link to="/" className="wordmark footer-mark">OFFCUT<span>®</span></Link><p>Clothing for those who<br/>move outside the lines.</p></div><div className="footer-links"><div><small>EXPLORE</small><Link to="/shop">Shop all</Link><Link to="/collections">Collections</Link><Link to="/about">Manifesto</Link></div><div><small>FOLLOW</small><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13}/></a><a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest <ArrowUpRight size={13}/></a></div></div></div><div className="footer-bottom"><span>© OFFCUT 2026</span><span>INDEPENDENT CLOTHING — MADE TO BE WORN</span><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}}>BACK TO TOP ↑</a></div></footer></>;
}
